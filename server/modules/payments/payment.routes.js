import express from 'express';
import {
  createRazorpayOrder,
  verifyRazorpayPayment,
  adminListPayments,
} from './payment.controller.js';
import { protect, authorize } from '../../shared/middleware/auth.middleware.js';

const router = express.Router();

router.use(protect);
router.post('/create-order', createRazorpayOrder);
router.post('/verify', verifyRazorpayPayment);
router.get('/admin/all', authorize('admin'), adminListPayments);

export default router;
