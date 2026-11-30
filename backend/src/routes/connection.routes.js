import { Router } from 'express';
import {
  getConnections,
  sendConnectionRequest,
  respondToRequest,
  removeConnection,
} from '../controllers/connection.controller.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);
router.get('/', getConnections);
router.post('/', sendConnectionRequest);
router.patch('/:id', respondToRequest);
router.delete('/:id', removeConnection);

export default router;
