import { Router } from 'express';
import {
  listSocieties,
  getNearbySocieties,
  submitSociety,
  getSocietyIntelligence,
} from '../controllers/society.controller.js';
import { protect, optionalAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', optionalAuth, listSocieties);
router.get('/nearby', optionalAuth, getNearbySocieties);
router.get('/:idOrKey', optionalAuth, getSocietyIntelligence);
router.post('/', protect, submitSociety);

export default router;
