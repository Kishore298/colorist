import fs from 'fs';
import path from 'path';
import express from 'express';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import { createEnquiry, createEnquirySchema } from './controllers/enquiryController.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import {
  adminApiRateLimiter,
  enquiryRateLimiter,
  publicReadRateLimiter
} from './middleware/rateLimit.js';
import { validate } from './middleware/validate.js';
import adminRoutes from './routes/adminRoutes.js';
import authRoutes from './routes/authRoutes.js';
import mediaRoutes from './routes/mediaRoutes.js';
import { createMediaStreamRouter } from './routes/mediaStreamRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import publicRoutes from './routes/publicRoutes.js';
import seoRoutes from './routes/seoRoutes.js';
import { getDatabaseStatus } from './utils/db.js';
import { env } from './utils/env.js';
import { asyncHandler, sendSuccess } from './utils/apiResponse.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  const allowedOrigins = env.clientOrigin
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'same-site' }
    })
  );

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error('CORS origin denied'));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'X-CSRF-Token']
    })
  );

  app.use(
    compression({
      filter(req, res) {
        if (req.path.startsWith(env.mediaPublicBase)) return false;
        return compression.filter(req, res);
      }
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));
  app.use(cookieParser());

  // Ensure local upload directories exist
  fs.mkdirSync(env.mediaDir, { recursive: true });
  fs.mkdirSync(path.join(env.mediaDir, 'incoming'), { recursive: true });
  fs.mkdirSync(path.join(env.mediaDir, 'placeholders'), { recursive: true });

  // Serve chunked 206 video streaming + static media from local upload folder
  if (!env.disableNodeMediaServe) {
    app.use(env.mediaPublicBase, createMediaStreamRouter());
    app.use(
      env.mediaPublicBase,
      express.static(env.mediaDir, {
        maxAge: '1d',
        acceptRanges: true
      })
    );
  }

  app.get('/api/health', (_req, res) => {
    return sendSuccess(res, {
      status: 'ok',
      environment: env.nodeEnv,
      database: getDatabaseStatus(),
      timestamp: new Date().toISOString()
    });
  });

  // Public API & Dynamic SEO
  app.use('/api/public', publicReadRateLimiter, seoRoutes, publicRoutes);
  app.use('/', seoRoutes);
  app.post(
    '/api/enquiries',
    enquiryRateLimiter,
    validate(createEnquirySchema),
    asyncHandler(createEnquiry)
  );

  // Admin API
  app.use('/api/admin', adminApiRateLimiter);
  app.use('/api/admin/auth', authRoutes);
  app.use('/api/admin/notifications', notificationRoutes);
  app.use('/api/admin/media', mediaRoutes);
  app.use('/api/admin', adminRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
