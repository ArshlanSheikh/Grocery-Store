import express from 'express';
import { getProductReviews, upsertProductReview } from './review.controller.js';
import { protect } from '../../shared/middleware/auth.middleware.js';

const router = express.Router();

router.get('/product/:productId', getProductReviews);
router.post('/product/:productId', protect, upsertProductReview);

export default router;
