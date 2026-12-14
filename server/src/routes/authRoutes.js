import { Router } from 'express';
import {
  changePassword,
  changePasswordSchema,
  getCsrf,
  login,
  loginSchema,
  logout,
  me
} from '../controllers/authController.js';
import { requireAuth, verifyCsrf } from '../middleware/auth.js';
import { loginRateLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/apiResponse.js';

const router = Router();

router.get('/csrf', asyncHandler(getCsrf));
router.post(
  '/login',
  loginRateLimiter,
  verifyCsrf,
  validate(loginSchema),
  asyncHandler(login)
);
router.post('/logout', verifyCsrf, requireAuth, asyncHandler(logout));
router.get('/me', requireAuth, asyncHandler(me));
router.post(
  '/change-password',
  verifyCsrf,
  requireAuth,
  validate(changePasswordSchema),
  asyncHandler(changePassword)
);

export default router;
