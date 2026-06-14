import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { MESSAGES } from '../utils/messages';

const UPLOAD_DIR = 'uploads';

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    const timestamp = Date.now();
    const random = Math.round(Math.random() * 1e6);
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${timestamp}-${random}${ext}`);
  },
});

const IMAGE_MIME_RE = /^image\/(jpeg|png|gif|webp)$/;

export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (IMAGE_MIME_RE.test(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(MESSAGES.upload.onlyImagesAllowed));
    }
  },
});
