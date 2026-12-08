import express from 'express';
import {
  listProducts,
  getProductBySlugOrId,
  createProduct,
  updateProduct,
  deleteProduct,
} from './product.controller.js';
import { protect, optionalAuth, authorize } from '../../shared/middleware/auth.middleware.js';
import { upload } from '../../shared/middleware/upload.middleware.js';
import { productValidator } from './product.validator.js';
import { validateRequest } from '../../shared/middleware/validate.middleware.js';

const router = express.Router();

router.get('/', optionalAuth, listProducts);
router.get('/:idOrSlug', getProductBySlugOrId);
router.post(
  '/',
  protect,
  authorize('admin'),
  upload.array('imageFiles', 6),
  productValidator,
  validateRequest,
  createProduct
);
router.put('/:id', protect, authorize('admin'), upload.array('imageFiles', 6), updateProduct);
router.delete('/:id', protect, authorize('admin'), deleteProduct);

export default router;
