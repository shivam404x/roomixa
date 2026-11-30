import { Router } from 'express';
import {
  listSavedSearches,
  createSavedSearch,
  toggleSavedSearchAlert,
  deleteSavedSearch,
  listNotifications,
  markNotificationsRead,
} from '../controllers/alert.controller.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);
router.get('/saved-searches', listSavedSearches);
router.post('/saved-searches', createSavedSearch);
router.patch('/saved-searches/:id', toggleSavedSearchAlert);
router.delete('/saved-searches/:id', deleteSavedSearch);
router.get('/notifications', listNotifications);
router.patch('/notifications/read', markNotificationsRead);

export default router;
