import { Router } from 'express';
import {
  getAbout,
  getHomeData,
  getLookLab,
  getPipeline,
  getProjectBySlug,
  getProjects,
  getSettings,
  getTestimonials
} from '../controllers/publicController.js';
import { asyncHandler } from '../utils/apiResponse.js';

const router = Router();

router.get('/home', asyncHandler(getHomeData));
router.get('/projects', asyncHandler(getProjects));
router.get('/projects/:slug', asyncHandler(getProjectBySlug));
router.get('/look-lab', asyncHandler(getLookLab));
router.get('/about', asyncHandler(getAbout));
router.get('/pipeline', asyncHandler(getPipeline));
router.get('/testimonials', asyncHandler(getTestimonials));
router.get('/settings', asyncHandler(getSettings));

export default router;
