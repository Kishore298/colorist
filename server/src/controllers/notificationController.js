import { z } from 'zod';
import { AdminPushToken } from '../models/AdminPushToken.js';
import { Enquiry } from '../models/Enquiry.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const registerTokenSchema = z.object({
  token: z.string().trim().min(20, 'Valid FCM token is required').max(4096)
});

export async function registerPushToken(req, res) {
  const { token } = req.validated.body;
  const userAgent = req.get('user-agent') || '';

  await AdminPushToken.findOneAndUpdate(
    { token },
    {
      adminUser: req.adminUser._id,
      token,
      userAgent: userAgent.slice(0, 300),
      lastSeenAt: new Date()
    },
    { upsert: true, new: true }
  );

  return sendSuccess(res, { registered: true });
}

export async function unregisterPushToken(req, res) {
  const { token } = req.validated.body;
  await AdminPushToken.deleteOne({ token, adminUser: req.adminUser._id });
  return sendSuccess(res, { removed: true });
}

export async function getUnreadSummary(req, res) {
  const unreadEnquiries = await Enquiry.countDocuments({ status: 'unread' });
  const recentEnquiries = await Enquiry.find({ status: 'unread' })
    .sort({ createdAt: -1 })
    .limit(5)
    .select('name projectType status createdAt')
    .lean();

  return sendSuccess(res, {
    unreadEnquiries,
    recentEnquiries
  });
}
