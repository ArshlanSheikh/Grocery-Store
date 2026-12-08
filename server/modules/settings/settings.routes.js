import express from 'express';
import { getStoreSettings, updateStoreSettings } from './settings.controller.js';
import { protect, authorize } from '../../shared/middleware/auth.middleware.js';
import { upload } from '../../shared/middleware/upload.middleware.js';

const router = express.Router();

router.get('/', getStoreSettings);
router.put('/', protect, authorize('admin'), upload.single('logoFile'), updateStoreSettings);

export default router;
