import express from 'express';
import {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController.js';
import { protect, optionalAuth, authorize } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.get('/', optionalAuth, listCategories);
router.post('/', protect, authorize('admin'), upload.single('imageFile'), createCategory);
router.put('/:id', protect, authorize('admin'), upload.single('imageFile'), updateCategory);
router.delete('/:id', protect, authorize('admin'), deleteCategory);

export default router;
