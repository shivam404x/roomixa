import { Router } from 'express';
import { uploadMiddleware } from '../config/cloudinary.js';
import { uploadSingleImage, uploadMultipleImages } from '../controllers/upload.controller.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);
router.post('/single', uploadMiddleware.single('image'), uploadSingleImage);
router.post('/multiple', uploadMiddleware.array('images', 8), uploadMultipleImages);

export default router;
