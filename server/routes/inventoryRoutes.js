import express from 'express';
import {
  getInventoryOverview,
  adjustStock,
  getInventoryHistory,
} from '../controllers/inventoryController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, authorize('admin'));
router.get('/', getInventoryOverview);
router.post('/adjust', adjustStock);
router.get('/history', getInventoryHistory);

export default router;
