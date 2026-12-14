import mongoose from 'mongoose';

const educationSchema = new mongoose.Schema(
  {
    degree: { type: String, required: true, trim: true },
    institution: { type: String, required: true, trim: true },
    location: { type: String, trim: true, default: '' },
    period: { type: String, trim: true, default: '' }
  },
  { _id: false }
);

const languageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    level: { type: String, trim: true, default: '' }
  },
  { _id: false }
);

const aboutContentSchema = new mongoose.Schema(
  {
    singletonKey: { type: String, default: 'about_content', unique: true },
    bio: { type: String, trim: true, default: '' },
    portrait: { type: mongoose.Schema.Types.ObjectId, ref: 'MediaAsset', default: null },
    competencies: { type: [String], default: [] },
    tools: { type: [String], default: [] },
    education: { type: [educationSchema], default: [] },
    languages: { type: [languageSchema], default: [] }
  },
  { timestamps: true }
);

export const AboutContent = mongoose.model('AboutContent', aboutContentSchema);
