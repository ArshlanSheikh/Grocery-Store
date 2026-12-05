import express from 'express';
import {
  placeOrder,
  getMyOrders,
  getOrderDetails,
  trackOrderByNumber,
  cancelMyOrder,
  adminListOrders,
  adminUpdateOrderStatus,
} from '../controllers/orderController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { createOrderValidator } from '../validators/orderValidators.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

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
