import { z } from 'zod';
import { Enquiry } from '../models/Enquiry.js';
import { sendError, sendSuccess } from '../utils/apiResponse.js';

export const updateEnquirySchema = z.object({
  status: z.enum(['new', 'read', 'replied', 'archived']).optional(),
  notes: z.string().trim().max(4000).optional()
});

function csvEscape(val) {
  let str = String(val ?? '');
  if (/^[=+\-@]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

export async function listAdminEnquiries(req, res) {
  const { status, search, page = '1', limit = '30' } = req.query;
  const query = {};
  if (status && ['new', 'read', 'replied', 'archived'].includes(status)) {
    query.status = status;
  }
  if (search && String(search).trim()) {
    const rx = new RegExp(
      String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
      'i'
    );
    query.$or = [
      { name: rx },
      { email: rx },
      { projectType: rx },
      { message: rx }
    ];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 30));
  const skip = (pageNum - 1) * limitNum;

  const [enquiries, total, unreadCount] = await Promise.all([
    Enquiry.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum).lean(),
    Enquiry.countDocuments(query),
    Enquiry.countDocuments({ status: 'new' })
  ]);

  return sendSuccess(res, { enquiries, unreadCount }, 200, {
    page: pageNum,
    limit: limitNum,
    total,
    pages: Math.ceil(total / limitNum)
  });
}

export async function updateAdminEnquiry(req, res) {
  const enquiry = await Enquiry.findByIdAndUpdate(
    req.params.id,
    { $set: req.validated.body },
    { new: true }
  );
  if (!enquiry) return sendError(res, 'Enquiry not found', 404);
  return sendSuccess(res, { enquiry });
}

export async function deleteAdminEnquiry(req, res) {
  const enquiry = await Enquiry.findByIdAndDelete(req.params.id);
  if (!enquiry) return sendError(res, 'Enquiry not found', 404);
  return sendSuccess(res, { deleted: true });
}

export async function exportEnquiriesCsv(_req, res) {
  const enquiries = await Enquiry.find().sort({ createdAt: -1 }).lean();
  const headers = ['Date', 'Status', 'Name', 'Email', 'Phone', 'Project Type', 'Message', 'Notes'];
  const rows = [headers.map(csvEscape).join(',')];

  for (const e of enquiries) {
    rows.push(
      [
        e.createdAt ? new Date(e.createdAt).toISOString() : '',
        e.status,
        e.name,
        e.email,
        e.phone,
        e.projectType,
        e.message,
        e.notes
      ]
        .map(csvEscape)
        .join(',')
    );
  }

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="suite-enquiries.csv"');
  return res.status(200).send(rows.join('\r\n'));
}
