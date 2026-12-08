import express from 'express';
import {
  placeOrder,
  getMyOrders,
  getOrderDetails,
  trackOrderByNumber,
  cancelMyOrder,
  adminListOrders,
  adminUpdateOrderStatus,
} from './order.controller.js';
import { protect, authorize } from '../../shared/middleware/auth.middleware.js';
import { createOrderValidator } from './order.validator.js';
import { validateRequest } from '../../shared/middleware/validate.middleware.js';

const router = express.Router();

router.get('/track/:orderNumber', trackOrderByNumber);

router.use(protect);
router.post('/', createOrderValidator, validateRequest, placeOrder);
router.get('/my-orders', getMyOrders);
router.get('/admin/all', authorize('admin'), adminListOrders);
router.patch('/admin/:id/status', authorize('admin'), adminUpdateOrderStatus);
router.get('/:id', getOrderDetails);
router.post('/:id/cancel', cancelMyOrder);

export default router;
