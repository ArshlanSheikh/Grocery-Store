import express from 'express';
import {
  listProducts,
  getProductBySlugOrId,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController.js';
import { protect, optionalAuth, authorize } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';
import { productValidator } from '../validators/productValidators.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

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
