import crypto from 'crypto';
import { Router } from 'express';
import multer from 'multer';
import { requireAdmin, requireAuth } from '../../middlewares/auth';
import { AppError } from '../../utils/AppError';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { uploadPublicObject } from '../../utils/storage';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 8 },
  fileFilter(_req, file, callback) {
    if (!file.mimetype.startsWith('image/')) {
      callback(new AppError('Only image files can be uploaded', 400));
      return;
    }
    callback(null, true);
  },
});

const router = Router();

router.post(
  '/product-images',
  requireAuth,
  requireAdmin,
  upload.array('images', 8),
  asyncHandler(async (req, res) => {
    const files = (req.files as Express.Multer.File[] | undefined) || [];
    if (files.length === 0) throw new AppError('Choose at least one image', 400);
    const urls: string[] = [];
    for (const file of files) {
      const extension = (file.originalname.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
      const key = `product-images/${crypto.randomUUID()}.${extension}`;
      urls.push(await uploadPublicObject(key, file.buffer, file.mimetype));
    }
    sendSuccess(res, { urls }, 'Images uploaded', 201);
  }),
);

export default router;
