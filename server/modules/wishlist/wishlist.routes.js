import express from 'express';
import { getWishlist, toggleWishlist } from './wishlist.controller.js';
import { protect } from '../../shared/middleware/auth.middleware.js';

const router = express.Router();

router.use(protect);
router.get('/', getWishlist);
router.post('/toggle/:productId', toggleWishlist);

export default router;
