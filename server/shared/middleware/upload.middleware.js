import multer from 'multer';
import path from 'path';
import { cloudinary, configureCloudinary } from '../../config/cloudinary.js';
import { AppError } from '../utils/appError.js';

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|webp|avif/;
  const ext = allowed.test(path.extname(file.originalname).toLowerCase());
  const mime = allowed.test(file.mimetype);
  if (ext && mime) {
    cb(null, true);
  } else {
    cb(new AppError('Only JPG, PNG, WEBP, or AVIF image files are allowed', 400), false);
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

export const uploadFileToStorage = async (file, folder = 'low-price-store') => {
  if (!file?.buffer) {
    throw new AppError('No image file provided for upload', 400);
  }

  if (!configureCloudinary()) {
    throw new AppError(
      'Cloudinary credentials are missing. Configure CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.',
      500
    );
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
      },
      (error, result) => {
        if (error) {
          return reject(new AppError(`Cloudinary upload failed: ${error.message}`, 502));
        }
        return resolve(result.secure_url);
      }
    );

    stream.end(file.buffer);
  });
};
