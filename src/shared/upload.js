import { mkdirSync } from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import { config } from '../config/env.js';
import { HttpError } from './http-error.js';

mkdirSync(config.uploadDir, { recursive: true });

const allowed = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const allowedExt = new Set(['.jpg', '.jpeg', '.png', '.webp']);

export function isAllowedImageUpload(file) {
  const mime = (file?.mimetype || '').toLowerCase();
  if (allowed.has(mime)) return true;
  const ext = path.extname(file?.originalname || '').toLowerCase();
  return (!mime || mime === 'application/octet-stream') && allowedExt.has(ext);
}

export const uploadImage = multer({
  storage: multer.diskStorage({
    destination: config.uploadDir,
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
      cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (isAllowedImageUpload(file)) cb(null, true);
    else cb(new HttpError(422, 'File harus gambar JPG, PNG, atau WEBP'));
  },
});
