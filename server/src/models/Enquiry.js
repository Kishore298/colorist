import mongoose from 'mongoose';

const enquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, trim: true, default: '' },
    projectType: { type: String, trim: true, default: '' },
    message: { type: String, required: true, trim: true },
    notes: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['new', 'read', 'replied', 'archived'],
      default: 'new',
      index: true
    },
    ipHash: { type: String, default: '' }
  },
  {
    timestamps: { createdAt: true, updatedAt: true }
  }
);

export const Enquiry = mongoose.model('Enquiry', enquirySchema);
