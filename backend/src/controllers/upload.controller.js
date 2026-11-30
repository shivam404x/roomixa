import { storeImageBuffer } from '../config/cloudinary.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';

export const uploadSingleImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError('No image file provided.', 400);
  }
  const uploaded = await storeImageBuffer(req.file, 'roomixa/avatars');
  res.status(201).json({
    success: true,
    image: uploaded,
  });
});

export const uploadMultipleImages = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    throw new AppError('Please select at least one image.', 400);
  }

  const uploaded = await Promise.all(
    req.files.map((file) => storeImageBuffer(file, 'roomixa/properties'))
  );

  res.status(201).json({
    success: true,
    images: uploaded,
  });
});
