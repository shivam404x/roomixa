import { Router } from 'express';
import {
  updateProfile,
  updateGpsLocation,
  requestVerification,
  getFlatmateProfile,
  toggleSaveProfile,
  getSavedProfiles,
  toggleSaveProperty,
  getSavedProperties,
  blockUser,
  unblockUser,
  getBlockedUsers,
  deleteRoommatePost,
  deleteMyAccount,
} from '../controllers/user.controller.js';
import { protect, optionalAuth } from '../middleware/auth.js';

const router = Router();

router.put('/profile', protect, updateProfile);
router.delete('/me/roommate-post', protect, deleteRoommatePost);
router.delete('/me', protect, deleteMyAccount);
router.put('/location', protect, updateGpsLocation);
router.post('/verification-request', protect, requestVerification);
router.get('/saved', protect, getSavedProfiles);
router.post('/save/:id', protect, toggleSaveProfile);
router.get('/saved-properties', protect, getSavedProperties);
router.post('/save-property/:id', protect, toggleSaveProperty);
router.get('/blocked', protect, getBlockedUsers);
router.post('/block/:id', protect, blockUser);
router.delete('/block/:id', protect, unblockUser);
router.get('/:id', optionalAuth, getFlatmateProfile);

export default router;
