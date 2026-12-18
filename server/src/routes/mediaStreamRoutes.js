import fs from 'fs';
import path from 'path';
import { Router } from 'express';
import { env } from '../utils/env.js';

const VIDEO_CHUNK_BYTES = 1024 * 1024; // 1 MB per HTTP 206 chunk (YouTube-style streaming)

const VIDEO_MIME = {
  '.mp4': 'video/mp4',
  '.webm': 'video/webm'
};

export function createMediaStreamRouter() {
  const router = Router();

  router.get('*', (req, res, next) => {
    const relPath = decodeURIComponent(req.path || '').replace(/^\/+/, '');
    const ext = path.extname(relPath).toLowerCase();
    const contentType = VIDEO_MIME[ext];

    // Let express.static handle non-video assets (images, webp, pdf)
    if (!contentType) {
      return next();
    }

    const mediaRoot = path.resolve(env.mediaDir);
    const absPath = path.resolve(mediaRoot, relPath);
    if (!absPath.startsWith(mediaRoot + path.sep) || !fs.existsSync(absPath)) {
      return res.status(404).end();
    }

    const stat = fs.statSync(absPath);
    if (!stat.isFile()) {
      return res.status(404).end();
    }

    const fileSize = stat.size;
    const rangeHeader = req.headers.range;

    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');

    if (rangeHeader) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
      if (!match) {
        res.setHeader('Content-Range', `bytes */${fileSize}`);
        return res.status(416).end();
      }

      const start = match[1] ? Number(match[1]) : 0;
      const requestedEnd = match[2] ? Number(match[2]) : fileSize - 1;

      if (!Number.isFinite(start) || start < 0 || start >= fileSize) {
        res.setHeader('Content-Range', `bytes */${fileSize}`);
        return res.status(416).end();
      }

      // Cap each response to VIDEO_CHUNK_BYTES so the browser buffers fast, chunk by chunk
      const end = Math.min(
        requestedEnd,
        start + VIDEO_CHUNK_BYTES - 1,
        fileSize - 1
      );
      const chunkLength = end - start + 1;

      res.status(206);
      res.setHeader('Content-Range', `bytes ${start}-${end}/${fileSize}`);
      res.setHeader('Content-Length', String(chunkLength));

      const stream = fs.createReadStream(absPath, {
        start,
        end,
        highWaterMark: 256 * 1024
      });
      req.on('close', () => stream.destroy());
      stream.on('error', () => {
        if (!res.headersSent) res.status(500).end();
      });
      return stream.pipe(res);
    }

    // No Range header: stream cleanly with Accept-Ranges advertised
    res.status(200);
    res.setHeader('Content-Length', String(fileSize));
    const stream = fs.createReadStream(absPath, { highWaterMark: 256 * 1024 });
    req.on('close', () => stream.destroy());
    stream.on('error', () => {
      if (!res.headersSent) res.status(500).end();
    });
    return stream.pipe(res);
  });

  return router;
}
