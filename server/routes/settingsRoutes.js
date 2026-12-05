import express from 'express';
import { getStoreSettings, updateStoreSettings } from '../controllers/settingsController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.get('/', getStoreSettings);
router.put('/', protect, authorize('admin'), upload.single('logoFile'), updateStoreSettings);

export default router;
