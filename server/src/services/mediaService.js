import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import {
  AboutContent,
  BeforeAfter,
  Project,
  Showreel,
  SiteSettings
} from '../models/index.js';
import { env } from '../utils/env.js';

export const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif']);
export const VIDEO_EXTENSIONS = new Set(['.mp4', '.webm']);
export const PDF_EXTENSIONS = new Set(['.pdf']);

const MIME_BY_EXT = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.pdf': 'application/pdf'
};

let sharpCached;

export async function getSharp() {
  if (sharpCached !== undefined) return sharpCached;
  try {
    const mod = await import('sharp');
    sharpCached = mod.default || mod;
  } catch {
    sharpCached = null;
  }
  return sharpCached;
}

export function getMediaSubdir(subdir) {
  const resolved = path.resolve(env.mediaDir, subdir);
  const root = path.resolve(env.mediaDir);
  if (!resolved.startsWith(root)) {
    throw new Error('Invalid media path');
  }
  fs.mkdirSync(resolved, { recursive: true });
  return resolved;
}

export function safeResolveInside(baseDir, untrustedName) {
  const baseName = path.basename(String(untrustedName || ''));
  if (!baseName || baseName === '.' || baseName === '..') {
    throw new Error('Invalid filename');
  }
  const resolved = path.resolve(baseDir, baseName);
  const root = path.resolve(baseDir);
  if (!resolved.startsWith(root + path.sep)) {
    throw new Error('Path traversal blocked');
  }
  return { absPath: resolved, filename: baseName };
}

export function verifyMagicBytes(buffer, ext) {
  if (!buffer || buffer.length < 12) return false;
  const lower = ext.toLowerCase();

  if (lower === '.jpg' || lower === '.jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (lower === '.png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (lower === '.webp') {
    return (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  if (lower === '.avif' || lower === '.mp4') {
    // ISO Base Media File Format: 'ftyp' at byte offset 4
    return buffer.subarray(4, 8).toString('ascii') === 'ftyp';
  }
  if (lower === '.webm') {
    // EBML header 0x1A 0x45 0xDF 0xA3
    return (
      buffer[0] === 0x1a &&
      buffer[1] === 0x45 &&
      buffer[2] === 0xdf &&
      buffer[3] === 0xa3
    );
  }
  if (lower === '.pdf') {
    return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
  }
  return false;
}

export function readFileHead(filePath, length = 32) {
  const fd = fs.openSync(filePath, 'r');
  try {
    const buf = Buffer.alloc(length);
    const bytesRead = fs.readSync(fd, buf, 0, length, 0);
    return buf.subarray(0, bytesRead);
  } finally {
    fs.closeSync(fd);
  }
}

export function inferAssetType(ext) {
  const lower = ext.toLowerCase();
  if (IMAGE_EXTENSIONS.has(lower)) return 'image';
  if (VIDEO_EXTENSIONS.has(lower)) return 'video';
  if (PDF_EXTENSIONS.has(lower)) return 'pdf';
  return null;
}

export function getMimeFromExt(ext) {
  return MIME_BY_EXT[ext.toLowerCase()] || 'application/octet-stream';
}

export async function processImageFile({ buffer, ext, originalName }) {
  const id = crypto.randomUUID();
  const imagesDir = getMediaSubdir('images');
  const variantsDir = getMediaSubdir(path.join('images', 'variants'));
  const filename = `${id}${ext.toLowerCase()}`;
  const relPath = `images/${filename}`;
  const absPath = path.join(imagesDir, filename);

  fs.writeFileSync(absPath, buffer);
  const sizeBytes = fs.statSync(absPath).size;
  const publicUrl = `${env.mediaPublicBase}/${relPath}`;

  let width = null;
  let height = null;
  const variants = [];

  const sharp = await getSharp();
  if (sharp) {
    try {
      const metadata = await sharp(buffer).metadata();
      width = metadata.width || null;
      height = metadata.height || null;

      const widths = [480, 960, 1600].filter((w) => !width || w <= width || w === 480);
      const uniqueWidths = [...new Set(widths)];

      for (const targetW of uniqueWidths) {
        const webpName = `${id}-${targetW}.webp`;
        const webpRel = `images/variants/${webpName}`;
        await sharp(buffer)
          .resize({ width: targetW, withoutEnlargement: true })
          .webp({ quality: 84 })
          .toFile(path.join(variantsDir, webpName));

        variants.push({
          format: 'webp',
          width: targetW,
          url: `${env.mediaPublicBase}/${webpRel}`
        });

        try {
          const avifName = `${id}-${targetW}.avif`;
          const avifRel = `images/variants/${avifName}`;
          await sharp(buffer)
            .resize({ width: targetW, withoutEnlargement: true })
            .avif({ quality: 68 })
            .toFile(path.join(variantsDir, avifName));

          variants.push({
            format: 'avif',
            width: targetW,
            url: `${env.mediaPublicBase}/${avifRel}`
          });
        } catch {
          // AVIF encoding may be unavailable on some platforms; WebP still succeeds
        }
      }
    } catch (err) {
      console.warn('[Media] Sharp processing skipped:', err.message);
    }
  }

  return {
    type: 'image',
    filename,
    originalName,
    path: relPath,
    publicUrl,
    sizeBytes,
    mime: getMimeFromExt(ext),
    width,
    height,
    variants
  };
}

export function evaluateVideoWarnings({ sizeBytes, duration }) {
  const warnings = [];
  if (sizeBytes > 5 * 1024 * 1024) {
    warnings.push(
      `File size is ${(sizeBytes / (1024 * 1024)).toFixed(1)} MB (keep hero loops under 5 MB).`
    );
  }
  if (duration && duration > 0) {
    const bitrateMbps = (sizeBytes * 8) / duration / 1_000_000;
    if (bitrateMbps > 12) {
      warnings.push(
        `Estimated bitrate is ${bitrateMbps.toFixed(1)} Mbps — consider re-encoding with CRF 20–24 for smoother streaming.`
      );
    }
  }
  return warnings;
}

export function getDirectorySizeBytes(dirPath) {
  if (!fs.existsSync(dirPath)) return 0;
  let total = 0;
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === '.chunks') continue;
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      total += getDirectorySizeBytes(full);
    } else if (entry.isFile()) {
      total += fs.statSync(full).size;
    }
  }
  return total;
}

export async function findAssetReferences(assetId) {
  const refs = [];

  const [projects, lookLabs, showreels, settings, about] = await Promise.all([
    Project.find({
      $or: [
        { poster: assetId },
        { heroStill: assetId },
        { gallery: assetId },
        { videoAsset: assetId },
        { previewClip: assetId },
        { 'restoration.beforeImage': assetId },
        { 'restoration.afterImage': assetId },
        { 'seo.ogImage': assetId }
      ]
    })
      .select('title slug')
      .lean(),
    BeforeAfter.find({
      $or: [{ beforeImage: assetId }, { afterImage: assetId }]
    })
      .select('title')
      .lean(),
    Showreel.find({
      $or: [{ videoAsset: assetId }, { poster: assetId }]
    })
      .select('title')
      .lean(),
    SiteSettings.findOne({
      $or: [
        { heroVideo: assetId },
        { heroPoster: assetId },
        { resumePdf: assetId },
        { 'defaultSeo.ogImage': assetId }
      ]
    })
      .select('singletonKey')
      .lean(),
    AboutContent.findOne({ portrait: assetId }).select('singletonKey').lean()
  ]);

  projects.forEach((p) => refs.push(`Project: ${p.title}`));
  lookLabs.forEach((l) => refs.push(`Look Lab: ${l.title}`));
  showreels.forEach((s) => refs.push(`Showreel: ${s.title}`));
  if (settings) refs.push('Site Settings');
  if (about) refs.push('About Content');

  return refs;
}

export function deleteAssetFiles(asset) {
  const mainAbs = path.resolve(env.mediaDir, asset.path);
  const root = path.resolve(env.mediaDir);
  if (mainAbs.startsWith(root + path.sep) && fs.existsSync(mainAbs)) {
    fs.unlinkSync(mainAbs);
  }

  for (const variant of asset.variants || []) {
    const rel = variant.url.replace(env.mediaPublicBase + '/', '');
    const vAbs = path.resolve(env.mediaDir, rel);
    if (vAbs.startsWith(root + path.sep) && fs.existsSync(vAbs)) {
      fs.unlinkSync(vAbs);
    }
  }
}
