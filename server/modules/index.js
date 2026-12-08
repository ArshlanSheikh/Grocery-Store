import express from 'express';

import authRoutes from './auth/auth.routes.js';
import userRoutes from './users/user.routes.js';
import categoryRoutes from './categories/category.routes.js';
import productRoutes from './products/product.routes.js';
import cartRoutes from './cart/cart.routes.js';
import wishlistRoutes from './wishlist/wishlist.routes.js';
import orderRoutes from './orders/order.routes.js';
import paymentRoutes from './payments/payment.routes.js';
import couponRoutes from './coupons/coupon.routes.js';
import reviewRoutes from './reviews/review.routes.js';
import inventoryRoutes from './inventory/inventory.routes.js';
import deliveryRoutes from './delivery/delivery.routes.js';
import analyticsRoutes from './analytics/analytics.routes.js';
import settingsRoutes from './settings/settings.routes.js';

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Low Price Store API is running',
    data: { timestamp: new Date().toISOString() },
    error: null,
  });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/categories', categoryRoutes);
router.use('/products', productRoutes);
router.use('/cart', cartRoutes);
router.use('/wishlist', wishlistRoutes);
router.use('/orders', orderRoutes);
router.use('/payments', paymentRoutes);
router.use('/coupons', couponRoutes);
router.use('/reviews', reviewRoutes);
router.use('/inventory', inventoryRoutes);
router.use('/delivery', deliveryRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/settings', settingsRoutes);

export default router;
