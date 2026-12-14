import mongoose from 'mongoose';

const statSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true }
  },
  { _id: false }
);

const socialSchema = new mongoose.Schema(
  {
    platform: { type: String, required: true, trim: true },
    label: { type: String, trim: true, default: '' },
    url: { type: String, required: true, trim: true }
  },
  { _id: false }
);

const siteSettingsSchema = new mongoose.Schema(
  {
    singletonKey: { type: String, default: 'site_settings', unique: true },
    tagline: { type: String, trim: true, default: '' },
    heroVideo: { type: mongoose.Schema.Types.ObjectId, ref: 'MediaAsset', default: null },
    heroPoster: { type: mongoose.Schema.Types.ObjectId, ref: 'MediaAsset', default: null },
    introEnabled: { type: Boolean, default: true },
    stats: { type: [statSchema], default: [] },
    contact: {
      email: { type: String, trim: true, default: '' },
      phone: { type: String, trim: true, default: '' },
      whatsapp: { type: String, trim: true, default: '' },
      location: { type: String, trim: true, default: '' }
    },
    socials: { type: [socialSchema], default: [] },
    resumePdf: { type: mongoose.Schema.Types.ObjectId, ref: 'MediaAsset', default: null },
    availability: {
      status: {
        type: String,
        enum: ['available', 'limited', 'booked'],
        default: 'available'
      },
      text: { type: String, trim: true, default: 'Available for new projects' }
    },
    defaultSeo: {
      title: { type: String, trim: true, default: '' },
      description: { type: String, trim: true, default: '' },
      ogImage: { type: mongoose.Schema.Types.ObjectId, ref: 'MediaAsset', default: null }
    },
    maintenanceMode: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export const SiteSettings = mongoose.model('SiteSettings', siteSettingsSchema);
