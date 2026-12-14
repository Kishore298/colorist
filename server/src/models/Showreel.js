import mongoose from 'mongoose';

const showreelSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    videoAsset: { type: mongoose.Schema.Types.ObjectId, ref: 'MediaAsset', default: null },
    poster: { type: mongoose.Schema.Types.ObjectId, ref: 'MediaAsset', default: null },
    duration: { type: Number, default: null },
    isPrimary: { type: Boolean, default: false, index: true },
    order: { type: Number, default: 0, index: true }
  },
  { timestamps: true }
);

export const Showreel = mongoose.model('Showreel', showreelSchema);
