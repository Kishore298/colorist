import jwt from 'jsonwebtoken';
import { Server } from 'socket.io';
import { AUTH_COOKIE_NAME } from '../middleware/auth.js';
import { AdminUser } from '../models/AdminUser.js';
import { env } from '../utils/env.js';

let ioInstance = null;

function parseCookies(cookieHeader = '') {
  const result = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = decodeURIComponent(part.slice(0, idx).trim());
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    result[key] = val;
  }
  return result;
}

export function initSocketServer(httpServer) {
  const allowedOrigins = env.clientOrigin
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  ioInstance = new Server(httpServer, {
    path: '/api/socket.io',
    cors: {
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error('CORS origin denied'));
      },
      credentials: true
    }
  });

  const adminNs = ioInstance.of('/admin');

  adminNs.use(async (socket, next) => {
    try {
      const cookies = parseCookies(socket.handshake.headers?.cookie || '');
      const token = cookies[AUTH_COOKIE_NAME];
      if (!token) {
        return next(new Error('Authentication required'));
      }
      const decoded = jwt.verify(token, env.jwtSecret);
      const user = await AdminUser.findById(decoded.sub).select('_id email');
      if (!user) {
        return next(new Error('Authentication required'));
      }
      socket.data.adminUser = { id: user._id.toString(), email: user.email };
      return next();
    } catch {
      return next(new Error('Invalid session'));
    }
  });

  adminNs.on('connection', (socket) => {
    socket.join('admins');
    socket.emit('suite:connected', {
      user: socket.data.adminUser?.email,
      connectedAt: new Date().toISOString()
    });
  });

  return ioInstance;
}

export function getSocketServer() {
  return ioInstance;
}

export function emitAdminNotification(eventName, payload) {
  if (!ioInstance) return false;
  ioInstance.of('/admin').to('admins').emit(eventName, payload);
  return true;
}
