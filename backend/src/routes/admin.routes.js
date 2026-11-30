import { Router } from 'express';
import {
  getAdminStats,
  getModerationReports,
  moderateReport,
  getAdminUsers,
  moderateUser,
  getAdminProperties,
  moderateProperty,
  getAdminSocieties,
  moderateSociety,
  getVerificationRequests,
  reviewVerificationRequest,
  getAdminLogs,
} from '../controllers/admin.controller.js';
import { protect, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.use(protect, requireAdmin);
router.get('/stats', getAdminStats);
router.get('/reports', getModerationReports);
router.patch('/reports/:id', moderateReport);
router.get('/users', getAdminUsers);
router.patch('/users/:id', moderateUser);
router.get('/properties', getAdminProperties);
router.patch('/properties/:id', moderateProperty);
router.get('/societies', getAdminSocieties);
router.patch('/societies/:id', moderateSociety);
router.get('/verifications', getVerificationRequests);
router.patch('/verifications/:id', reviewVerificationRequest);
router.get('/logs', getAdminLogs);

export default router;
