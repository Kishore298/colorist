import { z } from 'zod';
import { AdminUser } from '../models/AdminUser.js';
import {
  AUTH_COOKIE_NAME,
  getAuthCookieOptions,
  issueCsrfToken,
  signAdminJwt
} from '../middleware/auth.js';
import { sendError, sendSuccess } from '../utils/apiResponse.js';
import { hashPassword, verifyPassword } from '../utils/password.js';

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;
const BCRYPT_ROUNDS = 12;

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(1, 'Password is required')
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(10, 'New password must be at least 10 characters')
      .max(128, 'Password too long')
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: 'New password must differ from current password',
    path: ['newPassword']
  });

function serializeAdmin(user) {
  return {
    id: user._id,
    email: user.email,
    mustChangePassword: user.mustChangePassword,
    lastLogin: user.lastLogin
  };
}

export async function getCsrf(req, res) {
  const csrfToken = issueCsrfToken(res);
  return sendSuccess(res, { csrfToken });
}

export async function login(req, res) {
  const { email, password } = req.validated.body;
  const normalizedEmail = email.toLowerCase();

  const user = await AdminUser.findOne({ email: normalizedEmail });
  if (!user) {
    return sendError(res, 'Invalid email or password', 401);
  }

  if (user.isLocked()) {
    const minutesLeft = Math.ceil((user.lockUntil.getTime() - Date.now()) / 60000);
    return sendError(
      res,
      `Account temporarily locked due to failed attempts. Try again in ${minutesLeft} minute(s).`,
      423
    );
  }

  const isMatch = await verifyPassword(password, user.passwordHash);
  if (!isMatch) {
    user.failedAttempts += 1;
    if (user.failedAttempts >= MAX_FAILED_ATTEMPTS) {
      user.lockUntil = new Date(Date.now() + LOCK_DURATION_MS);
    }
    await user.save();
    return sendError(res, 'Invalid email or password', 401);
  }

  user.failedAttempts = 0;
  user.lockUntil = null;
  user.lastLogin = new Date();
  await user.save();

  const token = signAdminJwt(user);
  res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());
  const csrfToken = issueCsrfToken(res);

  return sendSuccess(res, {
    user: serializeAdmin(user),
    csrfToken
  });
}

export async function logout(_req, res) {
  const { maxAge: _omit, ...clearOpts } = getAuthCookieOptions();
  res.clearCookie(AUTH_COOKIE_NAME, clearOpts);
  return sendSuccess(res, { loggedOut: true });
}

export async function me(req, res) {
  const csrfToken = issueCsrfToken(res);
  return sendSuccess(res, {
    user: serializeAdmin(req.adminUser),
    csrfToken
  });
}

export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.validated.body;

  const user = await AdminUser.findById(req.adminUser._id);
  if (!user) {
    return sendError(res, 'Admin user not found', 404);
  }

  const isMatch = await verifyPassword(currentPassword, user.passwordHash);
  if (!isMatch) {
    return sendError(res, 'Current password is incorrect', 401);
  }

  user.passwordHash = await hashPassword(newPassword, BCRYPT_ROUNDS);
  user.mustChangePassword = false;
  await user.save();

  const token = signAdminJwt(user);
  res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());
  const csrfToken = issueCsrfToken(res);

  return sendSuccess(res, {
    changed: true,
    user: serializeAdmin(user),
    csrfToken
  });
}
