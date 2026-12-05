import express from 'express';
import {
  checkServiceability,
  getPublicDeliverySlots,
  adminListDeliverySlots,
  adminCreateDeliverySlot,
  adminUpdateDeliverySlot,
  adminDeleteDeliverySlot,
  adminListDeliveryPersonnel,
  adminCreateDeliveryPersonnel,
  adminUpdateDeliveryPersonnel,
  adminDeleteDeliveryPersonnel,
} from '../controllers/deliveryController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/serviceability', checkServiceability);
router.get('/slots', getPublicDeliverySlots);

router.use(protect, authorize('admin'));
router.get('/admin/slots', adminListDeliverySlots);
router.post('/admin/slots', adminCreateDeliverySlot);
router.put('/admin/slots/:id', adminUpdateDeliverySlot);
router.delete('/admin/slots/:id', adminDeleteDeliverySlot);

router.get('/admin/personnel', adminListDeliveryPersonnel);
router.post('/admin/personnel', adminCreateDeliveryPersonnel);
router.put('/admin/personnel/:id', adminUpdateDeliveryPersonnel);
router.delete('/admin/personnel/:id', adminDeleteDeliveryPersonnel);

export default router;
