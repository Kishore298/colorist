import mongoose from 'mongoose';

export const PROJECT_CATEGORIES = [
  'Feature',
  'Restoration',
  'Web Series',
  'Music Video',
  'Commercial',
  'Short'
];

const externalOtherLinkSchema = new mongoose.Schema(
  {
    label: { type: String, trim: true, required: true },
    url: { type: String, trim: true, required: true }
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: {
      type: String,
      enum: PROJECT_CATEGORIES,
      required: true,
      index: true
    },
    language: { type: String, trim: true, default: '', index: true },
    year: { type: Number, default: null },
    role: { type: String, trim: true, default: 'DI Colorist' },
    director: { type: String, trim: true, default: '' },
    cinematographer: { type: String, trim: true, default: '' },
    studio: { type: String, trim: true, default: '' },
    formatDeliverables: { type: String, trim: true, default: '' },
    synopsis: { type: String, trim: true, default: '' },
    gradingNotes: { type: String, trim: true, default: '' },
    poster: { type: mongoose.Schema.Types.ObjectId, ref: 'MediaAsset', default: null },
    heroStill: { type: mongoose.Schema.Types.ObjectId, ref: 'MediaAsset', default: null },
    gallery: [{ type: mongoose.Schema.Types.ObjectId, ref: 'MediaAsset' }],
    videoAsset: { type: mongoose.Schema.Types.ObjectId, ref: 'MediaAsset', default: null },
    previewClip: { type: mongoose.Schema.Types.ObjectId, ref: 'MediaAsset', default: null },
    restoration: {
      beforeImage: { type: mongoose.Schema.Types.ObjectId, ref: 'MediaAsset', default: null },
      afterImage: { type: mongoose.Schema.Types.ObjectId, ref: 'MediaAsset', default: null },
      beforeLabel: { type: String, trim: true, default: 'Archival Scan' },
      afterLabel: { type: String, trim: true, default: 'Restored Master' },
      summary: { type: String, trim: true, default: '' },
      notes: { type: [String], default: [] }
    },
    externalLinks: {
      imdb: { type: String, trim: true, default: '' },
      youtube: { type: String, trim: true, default: '' },
      other: { type: [externalOtherLinkSchema], default: [] }
    },
    featured: { type: Boolean, default: false, index: true },
    order: { type: Number, default: 0, index: true },
    status: {
      type: String,
      enum: ['draft', 'published'],
      default: 'draft',
      index: true
    },
    seo: {
      title: { type: String, trim: true, default: '' },
      description: { type: String, trim: true, default: '' },
      ogImage: { type: mongoose.Schema.Types.ObjectId, ref: 'MediaAsset', default: null }
    },
    deletedAt: { type: Date, default: null }
  },
  { timestamps: true }
);

export const Project = mongoose.model('Project', projectSchema);
