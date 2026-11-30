import { Router } from 'express';
import {
  discoverFlatmates,
  getDashboardSummary,
  getLocationCatalog,
} from '../controllers/match.controller.js';
import { protect, optionalAuth } from '../middleware/auth.js';

const router = Router();

router.get('/locations', getLocationCatalog);
router.get('/discover', optionalAuth, discoverFlatmates);
router.get('/dashboard', protect, getDashboardSummary);

export default router;
