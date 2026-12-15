import { z } from 'zod';
import {
  AboutContent,
  BeforeAfter,
  Enquiry,
  MediaAsset,
  PROJECT_CATEGORIES,
  PipelineStep,
  Project,
  Showreel,
  SiteSettings,
  Testimonial
} from '../models/index.js';
import { getDirectorySizeBytes } from '../services/mediaService.js';
import { sendError, sendSuccess } from '../utils/apiResponse.js';
import { env } from '../utils/env.js';
import { slugify } from '../utils/slugify.js';

const objectIdOrNull = z.string().trim().min(1).nullable().optional().transform((v) => v || null);

export const projectSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  slug: z.string().trim().max(220).optional(),
  category: z.enum(PROJECT_CATEGORIES),
  language: z.string().trim().max(80).optional().default(''),
  year: z.union([z.number().int().min(1900).max(2100), z.null()]).optional().default(null),
  role: z.string().trim().max(120).optional().default('DI Colorist'),
  director: z.string().trim().max(160).optional().default(''),
  cinematographer: z.string().trim().max(160).optional().default(''),
  studio: z.string().trim().max(160).optional().default(''),
  formatDeliverables: z.string().trim().max(240).optional().default(''),
  synopsis: z.string().trim().max(4000).optional().default(''),
  gradingNotes: z.string().trim().max(4000).optional().default(''),
  poster: objectIdOrNull,
  heroStill: objectIdOrNull,
  gallery: z.array(z.string().trim().min(1)).optional().default([]),
  videoAsset: objectIdOrNull,
  previewClip: objectIdOrNull,
  restoration: z
    .object({
      beforeImage: objectIdOrNull,
      afterImage: objectIdOrNull,
      beforeLabel: z.string().trim().max(80).optional().default('Archival Scan'),
      afterLabel: z.string().trim().max(80).optional().default('Restored Master'),
      summary: z.string().trim().max(2000).optional().default(''),
      notes: z.array(z.string().trim().min(1).max(300)).optional().default([])
    })
    .optional()
    .default({}),
  externalLinks: z
    .object({
      imdb: z.string().trim().max(400).optional().default(''),
      youtube: z.string().trim().max(400).optional().default(''),
      other: z
        .array(
          z.object({
            label: z.string().trim().min(1).max(80),
            url: z.string().trim().url().max(400)
          })
        )
        .optional()
        .default([])
    })
    .optional()
    .default({}),
  featured: z.boolean().optional().default(false),
  order: z.number().int().optional().default(0),
  status: z.enum(['draft', 'published']).optional().default('draft'),
  seo: z
    .object({
      title: z.string().trim().max(200).optional().default(''),
      description: z.string().trim().max(400).optional().default(''),
      ogImage: objectIdOrNull
    })
    .optional()
    .default({})
});

export const lookLabSchema = z.object({
  title: z.string().trim().min(1).max(200),
  project: objectIdOrNull,
  beforeImage: objectIdOrNull,
  afterImage: objectIdOrNull,
  beforeLabel: z.string().trim().max(80).optional().default('Source'),
  afterLabel: z.string().trim().max(80).optional().default('Final Grade'),
  caption: z.string().trim().max(500).optional().default(''),
  order: z.number().int().optional().default(0),
  status: z.enum(['draft', 'published']).optional().default('draft')
});

export const showreelSchema = z.object({
  title: z.string().trim().min(1).max(200),
  videoAsset: objectIdOrNull,
  poster: objectIdOrNull,
  duration: z.number().nonnegative().nullable().optional().default(null),
  isPrimary: z.boolean().optional().default(false),
  order: z.number().int().optional().default(0)
});

export const pipelineStepSchema = z.object({
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().max(1000).optional().default(''),
  order: z.number().int().optional().default(0)
});

export const testimonialSchema = z.object({
  name: z.string().trim().min(1).max(120),
  role: z.string().trim().max(120).optional().default(''),
  project: z.string().trim().max(160).optional().default(''),
  quote: z.string().trim().min(5).max(1500),
  order: z.number().int().optional().default(0),
  status: z.enum(['draft', 'published']).optional().default('draft')
});

export const siteSettingsSchema = z.object({
  tagline: z.string().trim().max(300).optional().default(''),
  heroVideo: objectIdOrNull,
  heroPoster: objectIdOrNull,
  introEnabled: z.boolean().optional().default(true),
  stats: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(80),
        value: z.string().trim().min(1).max(40)
      })
    )
    .optional()
    .default([]),
  contact: z
    .object({
      email: z.string().trim().max(180).optional().default(''),
      phone: z.string().trim().max(60).optional().default(''),
      whatsapp: z.string().trim().max(60).optional().default(''),
      location: z.string().trim().max(120).optional().default('')
    })
    .optional()
    .default({}),
  socials: z
    .array(
      z.object({
        platform: z.string().trim().min(1).max(60),
        label: z.string().trim().max(80).optional().default(''),
        url: z.string().trim().url().max(400)
      })
    )
    .optional()
    .default([]),
  resumePdf: objectIdOrNull,
  availability: z
    .object({
      status: z.enum(['available', 'limited', 'booked']).optional().default('available'),
      text: z.string().trim().max(160).optional().default('Available for new projects')
    })
    .optional()
    .default({}),
  defaultSeo: z
    .object({
      title: z.string().trim().max(200).optional().default(''),
      description: z.string().trim().max(400).optional().default(''),
      ogImage: objectIdOrNull
    })
    .optional()
    .default({}),
  maintenanceMode: z.boolean().optional().default(false)
});

export const aboutContentSchema = z.object({
  bio: z.string().trim().max(4000).optional().default(''),
  portrait: objectIdOrNull,
  competencies: z.array(z.string().trim().min(1).max(240)).optional().default([]),
  tools: z.array(z.string().trim().min(1).max(160)).optional().default([]),
  education: z
    .array(
      z.object({
        degree: z.string().trim().min(1).max(200),
        institution: z.string().trim().min(1).max(200),
        location: z.string().trim().max(120).optional().default(''),
        period: z.string().trim().max(80).optional().default('')
      })
    )
    .optional()
    .default([]),
  languages: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(80),
        level: z.string().trim().max(80).optional().default('')
      })
    )
    .optional()
    .default([])
});

export const reorderSchema = z.object({
  orderedIds: z.array(z.string().trim().min(1)).min(1)
});

async function applyOrder(Model, orderedIds) {
  const ops = orderedIds.map((id, index) => ({
    updateOne: {
      filter: { _id: id },
      update: { $set: { order: index } }
    }
  }));
  await Model.bulkWrite(ops);
}

// Overview
export async function getAdminOverview(_req, res) {
  const [
    totalProjects,
    publishedProjects,
    unreadEnquiries,
    totalEnquiries,
    mediaCount,
    lookLabCount,
    showreelCount,
    testimonialCount,
    recentProjects,
    recentEnquiries
  ] = await Promise.all([
    Project.countDocuments({ deletedAt: null }),
    Project.countDocuments({ deletedAt: null, status: 'published' }),
    Enquiry.countDocuments({ status: 'unread' }),
    Enquiry.countDocuments(),
    MediaAsset.countDocuments(),
    BeforeAfter.countDocuments(),
    Showreel.countDocuments(),
    Testimonial.countDocuments(),
    Project.find({ deletedAt: null })
      .sort({ updatedAt: -1 })
      .limit(5)
      .select('title slug category status featured updatedAt')
      .lean(),
    Enquiry.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name projectType status createdAt')
      .lean()
  ]);

  const storageBytes = getDirectorySizeBytes(env.mediaDir);

  return sendSuccess(res, {
    counts: {
      totalProjects,
      publishedProjects,
      draftProjects: totalProjects - publishedProjects,
      unreadEnquiries,
      totalEnquiries,
      mediaCount,
      lookLabCount,
      showreelCount,
      testimonialCount
    },
    storage: {
      usedBytes: storageBytes,
      mediaDir: env.mediaDir
    },
    recentProjects,
    recentEnquiries
  });
}

// Projects
export async function listAdminProjects(req, res) {
  const { search, category, status, includeDeleted } = req.query;
  const query = includeDeleted === 'true' ? {} : { deletedAt: null };
  if (category && category !== 'All') query.category = category;
  if (status && ['draft', 'published'].includes(status)) query.status = status;
  if (search && String(search).trim()) {
    const rx = new RegExp(
      String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
      'i'
    );
    query.$or = [{ title: rx }, { language: rx }, { director: rx }, { cinematographer: rx }];
  }

  const projects = await Project.find(query)
    .sort({ order: 1, createdAt: -1 })
    .populate('poster')
    .populate('heroStill')
    .populate('gallery')
    .populate('videoAsset')
    .populate('previewClip')
    .populate('restoration.beforeImage')
    .populate('restoration.afterImage')
    .populate('seo.ogImage')
    .lean();

  return sendSuccess(res, { projects });
}

export async function getAdminProject(req, res) {
  const project = await Project.findById(req.params.id)
    .populate('poster')
    .populate('heroStill')
    .populate('gallery')
    .populate('videoAsset')
    .populate('previewClip')
    .populate('restoration.beforeImage')
    .populate('restoration.afterImage')
    .populate('seo.ogImage')
    .lean();

  if (!project) return sendError(res, 'Project not found', 404);
  return sendSuccess(res, { project });
}

export async function createAdminProject(req, res) {
  const data = req.validated.body;
  const baseSlug = slugify(data.slug || data.title);
  if (!baseSlug) return sendError(res, 'Valid slug or title is required', 400);

  let slug = baseSlug;
  let counter = 1;
  while (await Project.exists({ slug })) {
    slug = `${baseSlug}-${counter}`;
    counter += 1;
  }

  const count = await Project.countDocuments({ deletedAt: null });
  const project = await Project.create({
    ...data,
    slug,
    order: data.order ?? count
  });

  return sendSuccess(res, { project }, 201);
}

export async function updateAdminProject(req, res) {
  const data = req.validated.body;
  const slug = slugify(data.slug || data.title);
  if (!slug) return sendError(res, 'Valid slug is required', 400);

  const conflict = await Project.findOne({ slug, _id: { $ne: req.params.id } });
  if (conflict) {
    return sendError(res, `Slug "${slug}" is already used by another project`, 409);
  }

  const project = await Project.findByIdAndUpdate(
    req.params.id,
    { $set: { ...data, slug } },
    { new: true }
  );

  if (!project) return sendError(res, 'Project not found', 404);
  return sendSuccess(res, { project });
}

export async function toggleProjectFeatured(req, res) {
  const project = await Project.findById(req.params.id);
  if (!project) return sendError(res, 'Project not found', 404);
  project.featured = !project.featured;
  await project.save();
  return sendSuccess(res, { project });
}

export async function softDeleteProject(req, res) {
  const project = await Project.findByIdAndUpdate(
    req.params.id,
    { $set: { deletedAt: new Date() } },
    { new: true }
  );
  if (!project) return sendError(res, 'Project not found', 404);
  return sendSuccess(res, { deleted: true, project });
}

export async function restoreProject(req, res) {
  const project = await Project.findByIdAndUpdate(
    req.params.id,
    { $set: { deletedAt: null } },
    { new: true }
  );
  if (!project) return sendError(res, 'Project not found', 404);
  return sendSuccess(res, { restored: true, project });
}

export async function reorderProjects(req, res) {
  await applyOrder(Project, req.validated.body.orderedIds);
  return sendSuccess(res, { reordered: true });
}

// Look Lab
export async function listAdminLookLab(_req, res) {
  const items = await BeforeAfter.find()
    .sort({ order: 1, createdAt: -1 })
    .populate('project', 'title slug')
    .populate('beforeImage')
    .populate('afterImage')
    .lean();
  return sendSuccess(res, { items });
}

export async function createLookLab(req, res) {
  const count = await BeforeAfter.countDocuments();
  const item = await BeforeAfter.create({
    ...req.validated.body,
    order: req.validated.body.order ?? count
  });
  return sendSuccess(res, { item }, 201);
}

export async function updateLookLab(req, res) {
  const item = await BeforeAfter.findByIdAndUpdate(
    req.params.id,
    { $set: req.validated.body },
    { new: true }
  );
  if (!item) return sendError(res, 'Look Lab item not found', 404);
  return sendSuccess(res, { item });
}

export async function deleteLookLab(req, res) {
  const item = await BeforeAfter.findByIdAndDelete(req.params.id);
  if (!item) return sendError(res, 'Look Lab item not found', 404);
  return sendSuccess(res, { deleted: true });
}

export async function reorderLookLab(req, res) {
  await applyOrder(BeforeAfter, req.validated.body.orderedIds);
  return sendSuccess(res, { reordered: true });
}

// Showreels
export async function listAdminShowreels(_req, res) {
  const items = await Showreel.find()
    .sort({ isPrimary: -1, order: 1, createdAt: -1 })
    .populate('videoAsset')
    .populate('poster')
    .lean();
  return sendSuccess(res, { items });
}

export async function createShowreel(req, res) {
  const data = req.validated.body;
  if (data.isPrimary) {
    await Showreel.updateMany({}, { $set: { isPrimary: false } });
  }
  const item = await Showreel.create(data);
  return sendSuccess(res, { item }, 201);
}

export async function updateShowreel(req, res) {
  const data = req.validated.body;
  if (data.isPrimary) {
    await Showreel.updateMany({ _id: { $ne: req.params.id } }, { $set: { isPrimary: false } });
  }
  const item = await Showreel.findByIdAndUpdate(
    req.params.id,
    { $set: data },
    { new: true }
  );
  if (!item) return sendError(res, 'Showreel not found', 404);
  return sendSuccess(res, { item });
}

export async function deleteShowreel(req, res) {
  const item = await Showreel.findByIdAndDelete(req.params.id);
  if (!item) return sendError(res, 'Showreel not found', 404);
  return sendSuccess(res, { deleted: true });
}

export async function reorderShowreels(req, res) {
  await applyOrder(Showreel, req.validated.body.orderedIds);
  return sendSuccess(res, { reordered: true });
}

// Pipeline
export async function listAdminPipeline(_req, res) {
  const steps = await PipelineStep.find().sort({ order: 1, createdAt: 1 }).lean();
  return sendSuccess(res, { steps });
}

export async function createPipelineStep(req, res) {
  const count = await PipelineStep.countDocuments();
  const step = await PipelineStep.create({
    ...req.validated.body,
    order: req.validated.body.order ?? count
  });
  return sendSuccess(res, { step }, 201);
}

export async function updatePipelineStep(req, res) {
  const step = await PipelineStep.findByIdAndUpdate(
    req.params.id,
    { $set: req.validated.body },
    { new: true }
  );
  if (!step) return sendError(res, 'Pipeline step not found', 404);
  return sendSuccess(res, { step });
}

export async function deletePipelineStep(req, res) {
  const step = await PipelineStep.findByIdAndDelete(req.params.id);
  if (!step) return sendError(res, 'Pipeline step not found', 404);
  return sendSuccess(res, { deleted: true });
}

export async function reorderPipelineSteps(req, res) {
  await applyOrder(PipelineStep, req.validated.body.orderedIds);
  return sendSuccess(res, { reordered: true });
}

// Testimonials
export async function listAdminTestimonials(_req, res) {
  const items = await Testimonial.find().sort({ order: 1, createdAt: -1 }).lean();
  return sendSuccess(res, { items });
}

export async function createTestimonial(req, res) {
  const count = await Testimonial.countDocuments();
  const item = await Testimonial.create({
    ...req.validated.body,
    order: req.validated.body.order ?? count
  });
  return sendSuccess(res, { item }, 201);
}

export async function updateTestimonial(req, res) {
  const item = await Testimonial.findByIdAndUpdate(
    req.params.id,
    { $set: req.validated.body },
    { new: true }
  );
  if (!item) return sendError(res, 'Testimonial not found', 404);
  return sendSuccess(res, { item });
}

export async function deleteTestimonial(req, res) {
  const item = await Testimonial.findByIdAndDelete(req.params.id);
  if (!item) return sendError(res, 'Testimonial not found', 404);
  return sendSuccess(res, { deleted: true });
}

export async function reorderTestimonials(req, res) {
  await applyOrder(Testimonial, req.validated.body.orderedIds);
  return sendSuccess(res, { reordered: true });
}

// Singletons: SiteSettings & AboutContent
export async function getAdminSettings(_req, res) {
  const settings = await SiteSettings.findOne({ singletonKey: 'site_settings' })
    .populate('heroVideo')
    .populate('heroPoster')
    .populate('resumePdf')
    .populate('defaultSeo.ogImage')
    .lean();
  return sendSuccess(res, { settings });
}

export async function updateAdminSettings(req, res) {
  const settings = await SiteSettings.findOneAndUpdate(
    { singletonKey: 'site_settings' },
    { $set: req.validated.body },
    { upsert: true, new: true }
  )
    .populate('heroVideo')
    .populate('heroPoster')
    .populate('resumePdf')
    .populate('defaultSeo.ogImage');

  return sendSuccess(res, { settings });
}

export async function getAdminAbout(_req, res) {
  const about = await AboutContent.findOne({ singletonKey: 'about_content' })
    .populate('portrait')
    .lean();
  return sendSuccess(res, { about });
}

export async function updateAdminAbout(req, res) {
  const about = await AboutContent.findOneAndUpdate(
    { singletonKey: 'about_content' },
    { $set: req.validated.body },
    { upsert: true, new: true }
  ).populate('portrait');

  return sendSuccess(res, { about });
}
