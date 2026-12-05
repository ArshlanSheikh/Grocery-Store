import express from 'express';
import {
  listPublicCoupons,
  validateCouponCode,
  adminListCoupons,
  adminCreateCoupon,
  adminUpdateCoupon,
  adminDeleteCoupon,
} from '../controllers/couponController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/public', listPublicCoupons);
router.post('/validate', validateCouponCode);

router.use(protect, authorize('admin'));
router.get('/', adminListCoupons);
router.post('/', adminCreateCoupon);
router.put('/:id', adminUpdateCoupon);
router.delete('/:id', adminDeleteCoupon);

export default router;
