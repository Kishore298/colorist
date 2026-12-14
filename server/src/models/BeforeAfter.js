import mongoose from 'mongoose';

const beforeAfterSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', default: null },
    beforeImage: { type: mongoose.Schema.Types.ObjectId, ref: 'MediaAsset', default: null },
    afterImage: { type: mongoose.Schema.Types.ObjectId, ref: 'MediaAsset', default: null },
    beforeLabel: { type: String, trim: true, default: 'Source' },
    afterLabel: { type: String, trim: true, default: 'Final Grade' },
    caption: { type: String, trim: true, default: '' },
    order: { type: Number, default: 0, index: true },
    status: {
      type: String,
      enum: ['draft', 'published'],
      default: 'draft',
      index: true
    }
  },
  { timestamps: true }
);

export const BeforeAfter = mongoose.model('BeforeAfter', beforeAfterSchema);
