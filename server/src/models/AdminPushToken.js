import mongoose from 'mongoose';

const adminPushTokenSchema = new mongoose.Schema(
  {
    adminUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AdminUser',
      required: true,
      index: true
    },
    token: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    userAgent: {
      type: String,
      default: ''
    },
    lastSeenAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

export const AdminPushToken = mongoose.model('AdminPushToken', adminPushTokenSchema);
