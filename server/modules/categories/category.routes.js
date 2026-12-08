import express from 'express';
import {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from './category.controller.js';
import { protect, optionalAuth, authorize } from '../../shared/middleware/auth.middleware.js';
import { upload } from '../../shared/middleware/upload.middleware.js';

const router = express.Router();

router.get('/', optionalAuth, listCategories);
router.post('/', protect, authorize('admin'), upload.single('imageFile'), createCategory);
router.put('/:id', protect, authorize('admin'), upload.single('imageFile'), updateCategory);
router.delete('/:id', protect, authorize('admin'), deleteCategory);

export default router;
