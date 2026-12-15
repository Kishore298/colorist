import crypto from 'crypto';
import { z } from 'zod';
import { Enquiry } from '../models/Enquiry.js';
import { sendEnquiryPushNotification } from '../services/firebaseService.js';
import { emitAdminNotification } from '../services/socketService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { env } from '../utils/env.js';

export const createEnquirySchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(120),
  email: z.string().trim().email('Valid email address is required').max(180),
  phone: z.string().trim().max(40).optional().default(''),
  projectType: z.string().trim().max(80).optional().default(''),
  message: z.string().trim().min(10, 'Please include project details (min 10 characters)').max(4000),
  // Honeypot field: real users leave this blank
  company: z.string().max(200).optional().default('')
});

function hashIp(ip = '') {
  if (!ip) return '';
  return crypto
    .createHmac('sha256', env.jwtSecret || 'suite-enquiry-salt')
    .update(ip)
    .digest('hex')
    .slice(0, 32);
}

export async function createEnquiry(req, res) {
  const { name, email, phone, projectType, message, company } = req.validated.body;

  // Honeypot triggered: silently accept without saving or notifying
  if (company && company.trim().length > 0) {
    return sendSuccess(res, { submitted: true }, 201);
  }

  const enquiry = await Enquiry.create({
    name,
    email,
    phone,
    projectType,
    message,
    status: 'unread',
    ipHash: hashIp(req.ip)
  });

  const unreadCount = await Enquiry.countDocuments({ status: 'unread' });

  // 1. Real-time in-app notification via Socket.IO
  emitAdminNotification('enquiry:new', {
    enquiry: {
      id: enquiry._id,
      name: enquiry.name,
      email: enquiry.email,
      projectType: enquiry.projectType,
      status: enquiry.status,
      createdAt: enquiry.createdAt
    },
    unreadCount
  });

  // 2. Push notification via Firebase Cloud Messaging (non-blocking error handling)
  sendEnquiryPushNotification(enquiry).catch((err) => {
    console.error('[Firebase Push Error]', err.message);
  });

  return sendSuccess(
    res,
    {
      submitted: true,
      enquiryId: enquiry._id
    },
    201
  );
}
