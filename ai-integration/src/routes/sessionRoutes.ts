import { Router } from 'express';
import {
  createSession,
  getSession,
} from '../controllers/sessionController';
import {
  listMessages,
  sendMessage,
  exportTranscript,
} from '../controllers/messageController';
import { sessionAuth } from '../middleware/sessionAuth';
import {
  createSessionValidator,
  exportTranscriptValidator,
  listMessagesValidator,
  sendMessageValidator,
  sessionIdValidator,
  consentValidator,
} from '../middleware/validators';
import {
  messageLimiter,
  sessionCreationLimiter,
} from '../middleware/rateLimiter';

const router = Router();

router.post('/sessions', sessionCreationLimiter, createSessionValidator, createSession);
router.get('/sessions/:sessionId', sessionAuth, sessionIdValidator, getSession);
router.get(
  '/sessions/:sessionId/messages',
  sessionAuth,
  sessionIdValidator,
  listMessagesValidator,
  listMessages
);
router.post(
  '/sessions/:sessionId/messages',
  sessionAuth,
  sessionIdValidator,
  messageLimiter,
  sendMessageValidator,
  sendMessage
);
router.get(
  '/sessions/:sessionId/transcript',
  sessionAuth,
  sessionIdValidator,
  exportTranscriptValidator,
  exportTranscript
);

export default router;
