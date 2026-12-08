import express from 'express';
import {
  updateProfile,
  addAddress,
  updateAddress,
  deleteAddress,
  adminListCustomers,
  adminGetCustomerDetails,
  adminToggleCustomerStatus,
} from './user.controller.js';
import { protect, authorize } from '../../shared/middleware/auth.middleware.js';

const router = express.Router();

router.put('/profile', protect, updateProfile);
router.post('/addresses', protect, addAddress);
router.put('/addresses/:addressId', protect, updateAddress);
router.delete('/addresses/:addressId', protect, deleteAddress);

router.get('/admin/customers', protect, authorize('admin'), adminListCustomers);
router.get('/admin/customers/:id', protect, authorize('admin'), adminGetCustomerDetails);
router.patch('/admin/customers/:id/toggle-status', protect, authorize('admin'), adminToggleCustomerStatus);

export default router;
