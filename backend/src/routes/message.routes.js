import { Router } from 'express';
import {
  getConversations,
  startOrGetConversation,
  getMessages,
  sendMessage,
} from '../controllers/message.controller.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);
router.get('/conversations', getConversations);
router.post('/conversations', startOrGetConversation);
router.get('/conversations/:id/messages', getMessages);
router.post('/conversations/:id/messages', sendMessage);

export default router;
