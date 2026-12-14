import { Router } from 'express';
import {
  getUnreadSummary,
  registerPushToken,
  registerTokenSchema,
  unregisterPushToken
} from '../controllers/notificationController.js';
import { requireAuth, verifyCsrf } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/apiResponse.js';

const router = Router();

router.use(requireAuth);

router.get('/summary', asyncHandler(getUnreadSummary));
router.post(
  '/register-token',
  verifyCsrf,
  validate(registerTokenSchema),
  asyncHandler(registerPushToken)
);
router.delete(
  '/register-token',
  verifyCsrf,
  validate(registerTokenSchema),
  asyncHandler(unregisterPushToken)
);

export default router;
