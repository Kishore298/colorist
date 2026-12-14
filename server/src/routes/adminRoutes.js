import { Router } from 'express';
import {
  aboutContentSchema,
  createLookLab,
  createPipelineStep,
  createAdminProject,
  createShowreel,
  createTestimonial,
  deleteLookLab,
  deletePipelineStep,
  deleteShowreel,
  deleteTestimonial,
  getAdminAbout,
  getAdminOverview,
  getAdminProject,
  getAdminSettings,
  listAdminLookLab,
  listAdminPipeline,
  listAdminProjects,
  listAdminShowreels,
  listAdminTestimonials,
  lookLabSchema,
  pipelineStepSchema,
  projectSchema,
  reorderLookLab,
  reorderPipelineSteps,
  reorderProjects,
  reorderSchema,
  reorderShowreels,
  reorderTestimonials,
  restoreProject,
  showreelSchema,
  siteSettingsSchema,
  softDeleteProject,
  testimonialSchema,
  toggleProjectFeatured,
  updateAdminAbout,
  updateAdminProject,
  updateAdminSettings,
  updateLookLab,
  updatePipelineStep,
  updateShowreel,
  updateTestimonial
} from '../controllers/adminContentController.js';
import {
  deleteAdminEnquiry,
  exportEnquiriesCsv,
  listAdminEnquiries,
  updateAdminEnquiry,
  updateEnquirySchema
} from '../controllers/adminEnquiriesController.js';
import { requireAuth, verifyCsrf } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/apiResponse.js';

const router = Router();

router.use(requireAuth);
router.use(verifyCsrf);

// Overview
router.get('/overview', asyncHandler(getAdminOverview));

// Projects
router.get('/projects', asyncHandler(listAdminProjects));
router.post('/projects', validate(projectSchema), asyncHandler(createAdminProject));
router.patch('/projects/reorder', validate(reorderSchema), asyncHandler(reorderProjects));
router.get('/projects/:id', asyncHandler(getAdminProject));
router.put('/projects/:id', validate(projectSchema), asyncHandler(updateAdminProject));
router.patch('/projects/:id/toggle-featured', asyncHandler(toggleProjectFeatured));
router.delete('/projects/:id', asyncHandler(softDeleteProject));
router.post('/projects/:id/restore', asyncHandler(restoreProject));

// Look Lab
router.get('/look-lab', asyncHandler(listAdminLookLab));
router.post('/look-lab', validate(lookLabSchema), asyncHandler(createLookLab));
router.patch('/look-lab/reorder', validate(reorderSchema), asyncHandler(reorderLookLab));
router.put('/look-lab/:id', validate(lookLabSchema), asyncHandler(updateLookLab));
router.delete('/look-lab/:id', asyncHandler(deleteLookLab));

// Showreels
router.get('/showreels', asyncHandler(listAdminShowreels));
router.post('/showreels', validate(showreelSchema), asyncHandler(createShowreel));
router.patch('/showreels/reorder', validate(reorderSchema), asyncHandler(reorderShowreels));
router.put('/showreels/:id', validate(showreelSchema), asyncHandler(updateShowreel));
router.delete('/showreels/:id', asyncHandler(deleteShowreel));

// Pipeline
router.get('/pipeline', asyncHandler(listAdminPipeline));
router.post('/pipeline', validate(pipelineStepSchema), asyncHandler(createPipelineStep));
router.patch('/pipeline/reorder', validate(reorderSchema), asyncHandler(reorderPipelineSteps));
router.put('/pipeline/:id', validate(pipelineStepSchema), asyncHandler(updatePipelineStep));
router.delete('/pipeline/:id', asyncHandler(deletePipelineStep));

// Testimonials
router.get('/testimonials', asyncHandler(listAdminTestimonials));
router.post('/testimonials', validate(testimonialSchema), asyncHandler(createTestimonial));
router.patch(
  '/testimonials/reorder',
  validate(reorderSchema),
  asyncHandler(reorderTestimonials)
);
router.put('/testimonials/:id', validate(testimonialSchema), asyncHandler(updateTestimonial));
router.delete('/testimonials/:id', asyncHandler(deleteTestimonial));

// Singletons
router.get('/settings', asyncHandler(getAdminSettings));
router.put('/settings', validate(siteSettingsSchema), asyncHandler(updateAdminSettings));
router.get('/about', asyncHandler(getAdminAbout));
router.put('/about', validate(aboutContentSchema), asyncHandler(updateAdminAbout));

// Enquiries
router.get('/enquiries', asyncHandler(listAdminEnquiries));
router.get('/enquiries/export/csv', asyncHandler(exportEnquiriesCsv));
router.patch(
  '/enquiries/:id',
  validate(updateEnquirySchema),
  asyncHandler(updateAdminEnquiry)
);
router.delete('/enquiries/:id', asyncHandler(deleteAdminEnquiry));

export default router;
