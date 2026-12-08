import express from 'express';
import { getDashboardOverview, getSalesReports } from './analytics.controller.js';
import { protect, authorize } from '../../shared/middleware/auth.middleware.js';

const router = express.Router();

router.use(protect, authorize('admin'));
router.get('/overview', getDashboardOverview);
router.get('/reports', getSalesReports);

export default router;
