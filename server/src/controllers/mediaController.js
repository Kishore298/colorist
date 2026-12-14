import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { z } from 'zod';
import { MediaAsset } from '../models/MediaAsset.js';
import {
  IMAGE_EXTENSIONS,
  PDF_EXTENSIONS,
  VIDEO_EXTENSIONS,
  deleteAssetFiles,
  evaluateVideoWarnings,
  findAssetReferences,
  getMediaSubdir,
  getMimeFromExt,
  inferAssetType,
  processImageFile,
  readFileHead,
  safeResolveInside,
  verifyMagicBytes
} from '../services/mediaService.js';
import { sendError, sendSuccess } from '../utils/apiResponse.js';
import { env } from '../utils/env.js';

export const initVideoUploadSchema = z.object({
  filename: z.string().trim().min(1).max(240),
  totalSize: z.number().int().positive().max(4 * 1024 * 1024 * 1024),
  totalChunks: z.number().int().positive().max(1000),
  mime: z.string().trim().optional().default('video/mp4'),
  duration: z.number().nonnegative().nullable().optional().default(null),
  width: z.number().int().positive().nullable().optional().default(null),
  height: z.number().int().positive().nullable().optional().default(null),
  alt: z.string().trim().max(300).optional().default('')
});

export const completeVideoUploadSchema = z.object({
  uploadId: z.string().uuid('Invalid uploadId'),
  alt: z.string().trim().max(300).optional(),
  duration: z.number().nonnegative().nullable().optional(),
  width: z.number().int().positive().nullable().optional(),
  height: z.number().int().positive().nullable().optional()
});

export const importIncomingSchema = z.object({
  filename: z.string().trim().min(1).max(260),
  alt: z.string().trim().max(300).optional().default(''),
  duration: z.number().nonnegative().nullable().optional().default(null),
  width: z.number().int().positive().nullable().optional().default(null),
  height: z.number().int().positive().nullable().optional().default(null)
});

export const updateMediaSchema = z.object({
  alt: z.string().trim().max(300).optional(),
  duration: z.number().nonnegative().nullable().optional(),
  width: z.number().int().positive().nullable().optional(),
  height: z.number().int().positive().nullable().optional()
});

export async function listMedia(req, res) {
  const { type, search, page = '1', limit = '36' } = req.query;
  const query = {};
  if (type && ['image', 'video', 'pdf'].includes(type)) {
    query.type = type;
  }
  if (search && String(search).trim()) {
    const escaped = String(search)
      .trim()
      .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    query.$or = [
      { originalName: new RegExp(escaped, 'i') },
      { alt: new RegExp(escaped, 'i') },
      { filename: new RegExp(escaped, 'i') }
    ];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 36));
  const skip = (pageNum - 1) * limitNum;

  const [items, total] = await Promise.all([
    MediaAsset.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum).lean(),
    MediaAsset.countDocuments(query)
  ]);

  return sendSuccess(res, { items }, 200, {
    page: pageNum,
    limit: limitNum,
    total,
    pages: Math.ceil(total / limitNum)
  });
}

export async function uploadImage(req, res) {
  if (!req.file) {
    return sendError(res, 'No image file provided', 400);
  }

  const ext = path.extname(req.file.originalname || '').toLowerCase();
  if (!IMAGE_EXTENSIONS.has(ext)) {
    return sendError(res, 'Unsupported image extension. Allowed: jpg, jpeg, png, webp, avif', 400);
  }

  if (!verifyMagicBytes(req.file.buffer, ext)) {
    return sendError(res, 'File contents do not match an allowed image signature', 400);
  }

  const processed = await processImageFile({
    buffer: req.file.buffer,
    ext,
    originalName: req.file.originalname
  });

  const asset = await MediaAsset.create({
    ...processed,
    alt: String(req.body?.alt || '').trim().slice(0, 300),
    isPlaceholder: false
  });

  return sendSuccess(res, { asset }, 201);
}

export async function uploadPdf(req, res) {
  if (!req.file) {
    return sendError(res, 'No PDF file provided', 400);
  }

  const ext = path.extname(req.file.originalname || '').toLowerCase();
  if (!PDF_EXTENSIONS.has(ext) || !verifyMagicBytes(req.file.buffer, ext)) {
    return sendError(res, 'File must be a valid PDF document', 400);
  }

  const docsDir = getMediaSubdir('docs');
  const filename = `${crypto.randomUUID()}.pdf`;
  const relPath = `docs/${filename}`;
  const absPath = path.join(docsDir, filename);

  fs.writeFileSync(absPath, req.file.buffer);
  const sizeBytes = fs.statSync(absPath).size;

  const asset = await MediaAsset.create({
    type: 'pdf',
    filename,
    originalName: req.file.originalname,
    path: relPath,
    publicUrl: `${env.mediaPublicBase}/${relPath}`,
    sizeBytes,
    mime: 'application/pdf',
    alt: String(req.body?.alt || '').trim().slice(0, 300),
    isPlaceholder: false
  });

  return sendSuccess(res, { asset }, 201);
}

export async function initVideoUpload(req, res) {
  const data = req.validated.body;
  const ext = path.extname(data.filename).toLowerCase();
  if (!VIDEO_EXTENSIONS.has(ext)) {
    return sendError(res, 'Unsupported video extension. Allowed: .mp4, .webm', 400);
  }

  const uploadId = crypto.randomUUID();
  const sessionDir = getMediaSubdir(path.join('.chunks', uploadId));
  fs.writeFileSync(
    path.join(sessionDir, 'meta.json'),
    JSON.stringify({ ...data, ext, uploadId, createdAt: Date.now() })
  );

  return sendSuccess(res, { uploadId, chunkSize: 8 * 1024 * 1024 }, 201);
}

export async function getVideoUploadStatus(req, res) {
  const { uploadId } = req.params;
  if (!z.string().uuid().safeParse(uploadId).success) {
    return sendError(res, 'Invalid uploadId', 400);
  }

  const sessionDir = path.resolve(env.mediaDir, '.chunks', uploadId);
  if (!fs.existsSync(sessionDir)) {
    return sendError(res, 'Upload session not found', 404);
  }

  const files = fs.readdirSync(sessionDir);
  const receivedChunks = files
    .filter((f) => f.startsWith('part_'))
    .map((f) => Number(f.replace('part_', '')))
    .filter((n) => Number.isInteger(n))
    .sort((a, b) => a - b);

  return sendSuccess(res, { uploadId, receivedChunks });
}

export async function uploadVideoChunk(req, res) {
  const { uploadId, chunkIndex } = req.body || {};
  if (!z.string().uuid().safeParse(uploadId).success) {
    return sendError(res, 'Invalid uploadId', 400);
  }
  const idx = Number(chunkIndex);
  if (!Number.isInteger(idx) || idx < 0) {
    return sendError(res, 'Invalid chunkIndex', 400);
  }
  if (!req.file) {
    return sendError(res, 'Missing chunk data', 400);
  }

  const sessionDir = path.resolve(env.mediaDir, '.chunks', uploadId);
  const chunksRoot = path.resolve(env.mediaDir, '.chunks');
  if (!sessionDir.startsWith(chunksRoot + path.sep) || !fs.existsSync(sessionDir)) {
    return sendError(res, 'Upload session not found', 404);
  }

  const partPath = path.join(sessionDir, `part_${idx}`);
  fs.writeFileSync(partPath, req.file.buffer);

  return sendSuccess(res, { uploadId, chunkIndex: idx, received: true });
}

export async function completeVideoUpload(req, res) {
  const { uploadId, alt, duration, width, height } = req.validated.body;
  const sessionDir = path.resolve(env.mediaDir, '.chunks', uploadId);
  const chunksRoot = path.resolve(env.mediaDir, '.chunks');

  if (!sessionDir.startsWith(chunksRoot + path.sep) || !fs.existsSync(sessionDir)) {
    return sendError(res, 'Upload session not found', 404);
  }

  const metaPath = path.join(sessionDir, 'meta.json');
  const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));

  for (let i = 0; i < meta.totalChunks; i += 1) {
    if (!fs.existsSync(path.join(sessionDir, `part_${i}`))) {
      return sendError(res, `Missing chunk ${i} of ${meta.totalChunks}`, 400);
    }
  }

  const videosDir = getMediaSubdir('videos');
  const filename = `${crypto.randomUUID()}${meta.ext}`;
  const relPath = `videos/${filename}`;
  const absPath = path.join(videosDir, filename);

  const writeStream = fs.createWriteStream(absPath);
  for (let i = 0; i < meta.totalChunks; i += 1) {
    const chunkBuf = fs.readFileSync(path.join(sessionDir, `part_${i}`));
    writeStream.write(chunkBuf);
  }
  await new Promise((resolve, reject) => {
    writeStream.end(resolve);
    writeStream.on('error', reject);
  });

  // Verify magic bytes on assembled video
  const head = readFileHead(absPath, 32);
  if (!verifyMagicBytes(head, meta.ext)) {
    fs.unlinkSync(absPath);
    fs.rmSync(sessionDir, { recursive: true, force: true });
    return sendError(res, 'Assembled file does not match valid MP4/WebM signature', 400);
  }

  fs.rmSync(sessionDir, { recursive: true, force: true });

  const sizeBytes = fs.statSync(absPath).size;
  const finalDuration = duration ?? meta.duration ?? null;
  const asset = await MediaAsset.create({
    type: 'video',
    filename,
    originalName: meta.filename,
    path: relPath,
    publicUrl: `${env.mediaPublicBase}/${relPath}`,
    sizeBytes,
    mime: getMimeFromExt(meta.ext),
    width: width ?? meta.width ?? null,
    height: height ?? meta.height ?? null,
    duration: finalDuration,
    alt: alt ?? meta.alt ?? '',
    isPlaceholder: false
  });

  const warnings = evaluateVideoWarnings({ sizeBytes, duration: finalDuration });
  return sendSuccess(res, { asset, warnings }, 201);
}

export async function listIncomingFiles(_req, res) {
  const incomingDir = getMediaSubdir('incoming');
  const entries = fs.readdirSync(incomingDir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const ext = path.extname(entry.name).toLowerCase();
    const assetType = inferAssetType(ext);
    if (!assetType) continue;
    const stat = fs.statSync(path.join(incomingDir, entry.name));
    files.push({
      filename: entry.name,
      type: assetType,
      sizeBytes: stat.size,
      modifiedAt: stat.mtime.toISOString()
    });
  }

  files.sort((a, b) => new Date(b.modifiedAt) - new Date(a.modifiedAt));
  return sendSuccess(res, { files, incomingDir });
}

export async function importIncomingFile(req, res) {
  const { filename, alt, duration, width, height } = req.validated.body;
  const incomingDir = getMediaSubdir('incoming');

  let resolved;
  try {
    resolved = safeResolveInside(incomingDir, filename);
  } catch {
    return sendError(res, 'Invalid filename', 400);
  }

  if (!fs.existsSync(resolved.absPath)) {
    return sendError(res, 'File not found in incoming folder', 404);
  }

  const ext = path.extname(resolved.filename).toLowerCase();
  const assetType = inferAssetType(ext);
  if (!assetType) {
    return sendError(res, 'Unsupported file type in incoming folder', 400);
  }

  const head = readFileHead(resolved.absPath, 32);
  if (!verifyMagicBytes(head, ext)) {
    return sendError(res, 'File contents do not match its extension signature', 400);
  }

  let asset;
  let warnings = [];

  if (assetType === 'image') {
    const buffer = fs.readFileSync(resolved.absPath);
    const processed = await processImageFile({
      buffer,
      ext,
      originalName: resolved.filename
    });
    fs.unlinkSync(resolved.absPath);
    asset = await MediaAsset.create({
      ...processed,
      alt,
      isPlaceholder: false
    });
  } else {
    const targetFolder = assetType === 'video' ? 'videos' : 'docs';
    const destDir = getMediaSubdir(targetFolder);
    const destName = `${crypto.randomUUID()}${ext}`;
    const relPath = `${targetFolder}/${destName}`;
    const destAbs = path.join(destDir, destName);
    fs.renameSync(resolved.absPath, destAbs);
    const sizeBytes = fs.statSync(destAbs).size;

    asset = await MediaAsset.create({
      type: assetType,
      filename: destName,
      originalName: resolved.filename,
      path: relPath,
      publicUrl: `${env.mediaPublicBase}/${relPath}`,
      sizeBytes,
      mime: getMimeFromExt(ext),
      width: width ?? null,
      height: height ?? null,
      duration: duration ?? null,
      alt,
      isPlaceholder: false
    });

    if (assetType === 'video') {
      warnings = evaluateVideoWarnings({ sizeBytes, duration });
    }
  }

  return sendSuccess(res, { asset, warnings }, 201);
}

export async function updateMediaAsset(req, res) {
  const { id } = req.params;
  const asset = await MediaAsset.findByIdAndUpdate(
    id,
    { $set: req.validated.body },
    { new: true }
  );
  if (!asset) {
    return sendError(res, 'Media asset not found', 404);
  }
  return sendSuccess(res, { asset });
}

export async function deleteMediaAsset(req, res) {
  const { id } = req.params;
  const asset = await MediaAsset.findById(id);
  if (!asset) {
    return sendError(res, 'Media asset not found', 404);
  }

  const refs = await findAssetReferences(asset._id);
  if (refs.length > 0) {
    return sendError(
      res,
      `Cannot delete asset while it is in use (${refs.join(', ')})`,
      409,
      { references: refs }
    );
  }

  deleteAssetFiles(asset);
  await MediaAsset.deleteOne({ _id: asset._id });

  return sendSuccess(res, { deleted: true, id });
}
