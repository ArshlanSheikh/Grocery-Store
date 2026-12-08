import express from 'express';
import {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  applyCouponToCart,
  removeCouponFromCart,
  syncGuestCart,
  previewTotals,
} from './cart.controller.js';
import { protect } from '../../shared/middleware/auth.middleware.js';

const router = express.Router();

router.post('/preview', previewTotals);

router.use(protect);
router.get('/', getCart);
router.post('/items', addToCart);
router.put('/items/:itemId', updateCartItem);
router.delete('/items/:itemId', removeCartItem);
router.delete('/', clearCart);
router.post('/coupon', applyCouponToCart);
router.delete('/coupon', removeCouponFromCart);
router.post('/sync', syncGuestCart);

export default router;
