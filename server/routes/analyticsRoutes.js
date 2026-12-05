import express from 'express';
import { getDashboardOverview, getSalesReports } from '../controllers/analyticsController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, authorize('admin'));
router.get('/overview', getDashboardOverview);
router.get('/reports', getSalesReports);

export default router;
