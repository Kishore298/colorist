import { Router } from 'express';
import multer from 'multer';
import {
  completeVideoUpload,
  completeVideoUploadSchema,
  deleteMediaAsset,
  getVideoUploadStatus,
  importIncomingFile,
  importIncomingSchema,
  initVideoUpload,
  initVideoUploadSchema,
  listIncomingFiles,
  listMedia,
  updateMediaAsset,
  updateMediaSchema,
  uploadImage,
  uploadPdf,
  uploadVideoChunk
} from '../controllers/mediaController.js';
import { requireAuth, verifyCsrf } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/apiResponse.js';

const router = Router();

const upload25Mb = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 }
});

const uploadChunk12Mb = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 12 * 1024 * 1024 }
});

router.use(requireAuth);

router.get('/', asyncHandler(listMedia));
router.post('/image', verifyCsrf, upload25Mb.single('file'), asyncHandler(uploadImage));
router.post('/pdf', verifyCsrf, upload25Mb.single('file'), asyncHandler(uploadPdf));

router.post(
  '/video/init',
  verifyCsrf,
  validate(initVideoUploadSchema),
  asyncHandler(initVideoUpload)
);
router.get('/video/status/:uploadId', asyncHandler(getVideoUploadStatus));
router.post(
  '/video/chunk',
  verifyCsrf,
  uploadChunk12Mb.single('chunk'),
  asyncHandler(uploadVideoChunk)
);
router.post(
  '/video/complete',
  verifyCsrf,
  validate(completeVideoUploadSchema),
  asyncHandler(completeVideoUpload)
);

router.get('/incoming', asyncHandler(listIncomingFiles));
router.post(
  '/incoming/import',
  verifyCsrf,
  validate(importIncomingSchema),
  asyncHandler(importIncomingFile)
);

router.patch(
  '/:id',
  verifyCsrf,
  validate(updateMediaSchema),
  asyncHandler(updateMediaAsset)
);
router.delete('/:id', verifyCsrf, asyncHandler(deleteMediaAsset));

export default router;
