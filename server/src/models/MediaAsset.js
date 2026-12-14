import mongoose from 'mongoose';

const variantSchema = new mongoose.Schema(
  {
    format: { type: String, enum: ['webp', 'avif', 'jpg', 'png'], required: true },
    width: { type: Number, required: true },
    url: { type: String, required: true }
  },
  { _id: false }
);

const mediaAssetSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['image', 'video', 'pdf'],
      required: true,
      index: true
    },
    filename: { type: String, required: true },
    originalName: { type: String, default: '' },
    path: { type: String, required: true }, // relative path inside MEDIA_DIR
    publicUrl: { type: String, required: true },
    sizeBytes: { type: Number, default: 0 },
    mime: { type: String, required: true },
    width: { type: Number, default: null },
    height: { type: Number, default: null },
    duration: { type: Number, default: null }, // seconds (for video)
    variants: { type: [variantSchema], default: [] },
    alt: { type: String, default: '' },
    isPlaceholder: { type: Boolean, default: false }
  },
  {
    timestamps: { createdAt: true, updatedAt: true }
  }
);

export const MediaAsset = mongoose.model('MediaAsset', mediaAssetSchema);
