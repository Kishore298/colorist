import jwt from 'jsonwebtoken';
import { AUTH_COOKIE_NAME } from '../middleware/auth.js';
import {
  AboutContent,
  BeforeAfter,
  PipelineStep,
  Project,
  Showreel,
  SiteSettings,
  Testimonial
} from '../models/index.js';
import { sendError, sendSuccess } from '../utils/apiResponse.js';
import { env } from '../utils/env.js';

const MEDIA_PUBLIC_FIELDS =
  'type publicUrl width height duration variants alt mime sizeBytes isPlaceholder';

function setPublicCache(res) {
  res.set('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
}

async function getPopulatedSettings() {
  return SiteSettings.findOne({ singletonKey: 'site_settings' })
    .populate('heroVideo', MEDIA_PUBLIC_FIELDS)
    .populate('heroPoster', MEDIA_PUBLIC_FIELDS)
    .populate('resumePdf', MEDIA_PUBLIC_FIELDS)
    .populate('defaultSeo.ogImage', MEDIA_PUBLIC_FIELDS)
    .lean();
}

export async function getHomeData(_req, res) {
  setPublicCache(res);

  const [
    settings,
    movieProjects,
    adProjects,
    restorationSpotlights,
    lookLab,
    pipeline,
    testimonials,
    showreels
  ] = await Promise.all([
    getPopulatedSettings(),
    Project.find({
      status: 'published',
      deletedAt: null,
      category: 'Feature',
      featured: true
    })
      .sort({ order: 1, createdAt: -1 })
      .limit(6)
      .populate('poster', MEDIA_PUBLIC_FIELDS)
      .populate('heroStill', MEDIA_PUBLIC_FIELDS)
      .populate('videoAsset', MEDIA_PUBLIC_FIELDS)
      .lean(),
    Project.find({
      status: 'published',
      deletedAt: null,
      category: 'Commercial'
    })
      .sort({ order: 1, createdAt: -1 })
      .populate('poster', MEDIA_PUBLIC_FIELDS)
      .populate('heroStill', MEDIA_PUBLIC_FIELDS)
      .populate('videoAsset', MEDIA_PUBLIC_FIELDS)
      .lean(),
    Project.find({ status: 'published', deletedAt: null, category: 'Restoration' })
      .sort({ featured: -1, order: 1, createdAt: -1 })
      .populate('poster', MEDIA_PUBLIC_FIELDS)
      .populate('heroStill', MEDIA_PUBLIC_FIELDS)
      .populate('restoration.beforeImage', MEDIA_PUBLIC_FIELDS)
      .populate('restoration.afterImage', MEDIA_PUBLIC_FIELDS)
      .lean(),
    BeforeAfter.find({ status: 'published' })
      .sort({ order: 1, createdAt: -1 })
      .populate('project', 'title slug category')
      .populate('beforeImage', MEDIA_PUBLIC_FIELDS)
      .populate('afterImage', MEDIA_PUBLIC_FIELDS)
      .lean(),
    PipelineStep.find().sort({ order: 1, createdAt: 1 }).lean(),
    Testimonial.find({ status: 'published' }).sort({ order: 1, createdAt: -1 }).lean(),
    Showreel.find()
      .sort({ isPrimary: -1, order: 1, createdAt: -1 })
      .populate('videoAsset', MEDIA_PUBLIC_FIELDS)
      .populate('poster', MEDIA_PUBLIC_FIELDS)
      .lean()
  ]);

  return sendSuccess(res, {
    settings,
    featuredProjects: movieProjects,
    movieProjects,
    adProjects,
    restorationSpotlight: restorationSpotlights[0] || null,
    restorationSpotlights,
    lookLab,
    pipeline,
    testimonials,
    showreels,
    primaryShowreel: showreels[0] || null
  });
}

export async function getProjects(req, res) {
  setPublicCache(res);

  const { category, language, featured } = req.query;
  const query = { status: 'published', deletedAt: null };

  if (category && category !== 'All') {
    query.category = category;
  }

  if (language && language !== 'All') {
    if (language === 'Other') {
      query.language = { $nin: ['Tamil', 'Telugu', 'Malayalam'] };
    } else {
      query.language = new RegExp(`^${language.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
    }
  }

  if (featured === 'true') {
    query.featured = true;
  }

  const projects = await Project.find(query)
    .sort({ order: 1, createdAt: -1 })
    .populate('poster', MEDIA_PUBLIC_FIELDS)
    .populate('heroStill', MEDIA_PUBLIC_FIELDS)
    .populate('videoAsset', MEDIA_PUBLIC_FIELDS)
    .lean();

  return sendSuccess(res, { projects });
}

export async function getProjectBySlug(req, res) {
  const isPreviewReq = req.query.preview === '1';
  let allowDraft = false;

  if (isPreviewReq && req.cookies?.[AUTH_COOKIE_NAME]) {
    try {
      jwt.verify(req.cookies[AUTH_COOKIE_NAME], env.jwtSecret);
      allowDraft = true;
    } catch {
      allowDraft = false;
    }
  }

  if (!allowDraft) {
    setPublicCache(res);
  } else {
    res.set('Cache-Control', 'no-store');
  }

  const slug = String(req.params.slug || '').toLowerCase().trim();
  const filter = {
    slug,
    deletedAt: null,
    ...(allowDraft ? {} : { status: 'published' })
  };

  const project = await Project.findOne(filter)
    .populate('poster', MEDIA_PUBLIC_FIELDS)
    .populate('heroStill', MEDIA_PUBLIC_FIELDS)
    .populate('gallery', MEDIA_PUBLIC_FIELDS)
    .populate('videoAsset', MEDIA_PUBLIC_FIELDS)
    .populate('previewClip', MEDIA_PUBLIC_FIELDS)
    .populate('restoration.beforeImage', MEDIA_PUBLIC_FIELDS)
    .populate('restoration.afterImage', MEDIA_PUBLIC_FIELDS)
    .populate('seo.ogImage', MEDIA_PUBLIC_FIELDS)
    .lean();

  if (!project) {
    return sendError(res, 'Project not found', 404);
  }

  const ordered = await Project.find({ status: 'published', deletedAt: null })
    .sort({ order: 1, createdAt: -1 })
    .select('title slug category language')
    .lean();

  const currentIdx = ordered.findIndex((p) => p.slug === project.slug);
  const prevProject =
    ordered.length > 1
      ? ordered[(currentIdx - 1 + ordered.length) % ordered.length]
      : null;
  const nextProject =
    ordered.length > 1 ? ordered[(currentIdx + 1) % ordered.length] : null;

  return sendSuccess(res, {
    project,
    prevProject,
    nextProject
  });
}

export async function getLookLab(_req, res) {
  setPublicCache(res);
  const items = await BeforeAfter.find({ status: 'published' })
    .sort({ order: 1, createdAt: -1 })
    .populate('project', 'title slug category')
    .populate('beforeImage', MEDIA_PUBLIC_FIELDS)
    .populate('afterImage', MEDIA_PUBLIC_FIELDS)
    .lean();

  return sendSuccess(res, { items });
}

export async function getAbout(_req, res) {
  setPublicCache(res);
  const [about, settings] = await Promise.all([
    AboutContent.findOne({ singletonKey: 'about_content' })
      .populate('portrait', MEDIA_PUBLIC_FIELDS)
      .lean(),
    getPopulatedSettings()
  ]);

  return sendSuccess(res, { about, settings });
}

export async function getPipeline(_req, res) {
  setPublicCache(res);
  const steps = await PipelineStep.find().sort({ order: 1, createdAt: 1 }).lean();
  return sendSuccess(res, { steps });
}

export async function getTestimonials(_req, res) {
  setPublicCache(res);
  const testimonials = await Testimonial.find({ status: 'published' })
    .sort({ order: 1, createdAt: -1 })
    .lean();
  return sendSuccess(res, { testimonials });
}

export async function getSettings(_req, res) {
  setPublicCache(res);
  const settings = await getPopulatedSettings();
  return sendSuccess(res, { settings });
}
