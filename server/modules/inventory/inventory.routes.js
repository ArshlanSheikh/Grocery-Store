import express from 'express';
import {
  getInventoryOverview,
  adjustStock,
  getInventoryHistory,
} from './inventory.controller.js';
import { protect, authorize } from '../../shared/middleware/auth.middleware.js';

const router = express.Router();

router.use(protect, authorize('admin'));
router.get('/', getInventoryOverview);
router.post('/adjust', adjustStock);
router.get('/history', getInventoryHistory);

export default router;
