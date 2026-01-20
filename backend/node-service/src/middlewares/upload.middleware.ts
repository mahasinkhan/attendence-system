import multer from 'multer';
import path from 'path';
import { Request } from 'express';
import { config } from '../config/env.config';
import { AppError } from './error-handler.middleware';
import { HTTP_STATUS } from '../constants/status.constant';

// Storage configuration
const storage = multer.diskStorage({
  destination: (req: Request, file: Express.Multer.File, cb) => {
    cb(null, 'uploads/temp');
  },
  filename: (req: Request, file: Express.Multer.File, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  },
});

// File filter for images
const imageFileFilter = (
  req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  const allowedTypes = config.ALLOWED_IMAGE_TYPES.split(',');

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new AppError('Invalid file type. Only JPEG, JPG, and PNG are allowed', HTTP_STATUS.BAD_REQUEST));
  }
};

// Multer configuration
const upload = multer({
  storage: storage,
  limits: {
    fileSize: config.MAX_FILE_SIZE_MB * 1024 * 1024, // Convert MB to bytes
  },
  fileFilter: imageFileFilter,
});

/**
 * Upload single image
 */
export const uploadSingleImage = upload.single('image');

/**
 * Upload face image
 */
export const uploadFaceImage = upload.single('faceImage');

/**
 * Upload multiple images
 */
export const uploadMultipleImages = upload.array('images', 10);

/**
 * Memory storage for temporary processing
 */
const memoryStorage = multer.memoryStorage();

export const uploadToMemory = multer({
  storage: memoryStorage,
  limits: {
    fileSize: config.MAX_FILE_SIZE_MB * 1024 * 1024,
  },
  fileFilter: imageFileFilter,
});

/**
 * Upload face image to memory
 */
export const uploadFaceToMemory = uploadToMemory.single('faceImage');