import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serverRoot = path.resolve(__dirname, '../..');

dotenv.config({ path: path.join(serverRoot, '.env') });

const parseBoolean = (val, fallback = false) => {
  if (val === undefined || val === '') return fallback;
  return val === 'true' || val === '1';
};

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  port: Number(process.env.PORT) || 5000,
  mongodbUri: process.env.MONGODB_URI || '',
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieSecure: parseBoolean(
    process.env.COOKIE_SECURE,
    process.env.NODE_ENV === 'production'
  ),
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  siteUrl: process.env.SITE_URL || '',
  clientDistDir: process.env.CLIENT_DIST_DIR
    ? path.resolve(serverRoot, process.env.CLIENT_DIST_DIR)
    : '',
  mediaDir: path.resolve(serverRoot, process.env.MEDIA_DIR || './uploads'),
  mediaPublicBase: (process.env.MEDIA_PUBLIC_BASE || '/media').replace(/\/+$/, ''),
  disableNodeMediaServe: parseBoolean(process.env.DISABLE_NODE_MEDIA_SERVE, false),
  adminEmail: process.env.ADMIN_EMAIL || '',
  adminPassword: process.env.ADMIN_PASSWORD || '',
  firebase: {
    serviceAccountJson: process.env.FIREBASE_SERVICE_ACCOUNT_JSON || '',
    projectId: process.env.FIREBASE_PROJECT_ID || '',
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL || '',
    privateKey: (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n')
  }
};

export function assertRequiredEnv(keys = ['mongodbUri', 'jwtSecret']) {
  const missing = [];
  if (keys.includes('mongodbUri') && !env.mongodbUri) missing.push('MONGODB_URI');
  if (keys.includes('jwtSecret') && (!env.jwtSecret || env.jwtSecret.length < 16)) {
    missing.push('JWT_SECRET (min 16 chars)');
  }
  if (missing.length > 0) {
    throw new Error(`Missing or invalid required environment variables: ${missing.join(', ')}`);
  }
}
