import { Router } from 'express';
import {
  getRobotsTxt,
  getSitemapXml,
  renderCrawlerMeta
} from '../controllers/seoController.js';
import { asyncHandler } from '../utils/apiResponse.js';

const router = Router();

router.get('/sitemap.xml', asyncHandler(getSitemapXml));
router.get('/robots.txt', getRobotsTxt);
router.get('/meta-render', asyncHandler(renderCrawlerMeta));

export default router;
