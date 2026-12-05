import express from 'express';
import {
  createRazorpayOrder,
  verifyRazorpayPayment,
  adminListPayments,
} from '../controllers/paymentController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.post('/create-order', createRazorpayOrder);
router.post('/verify', verifyRazorpayPayment);
router.get('/admin/all', authorize('admin'), adminListPayments);

export default router;
