import { Router } from 'express';
import {
  listProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
  getMyProperties,
  renewProperty,
  enquirePropertyTransfer,
  updateTransferWorkflow,
} from '../controllers/property.controller.js';
import { protect, optionalAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', optionalAuth, listProperties);
router.get('/mine', protect, getMyProperties);
router.get('/:id', optionalAuth, getPropertyById);
router.post('/', protect, createProperty);
router.post('/:id/renew', protect, renewProperty);
router.post('/:id/enquire', protect, enquirePropertyTransfer);
router.patch('/:id/workflow', protect, updateTransferWorkflow);
router.put('/:id', protect, updateProperty);
router.delete('/:id', protect, deleteProperty);

export default router;
