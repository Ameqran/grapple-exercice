import { Request, Response, NextFunction } from 'express';
import { verifySessionToken } from '../utils/jwt';
import sessionRepository from '../repositories/sessionRepository';
import logger from '../utils/logger';
import type { ISession } from '../models/Session';

export interface AuthenticatedRequest extends Request {
  session?: ISession;
  sessionId?: string;
  userId?: string;
}

export const sessionAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    const cookieToken = req.cookies?.sessionToken;

    const token = authHeader?.startsWith('Bearer ')
      ? authHeader.substring(7)
      : cookieToken;

    if (!token) {
      return res.status(401).json({
        error: 'Authentication required',
        message: 'No session token provided',
      });
    }

    const payload = verifySessionToken(token);
    if (!payload) {
      return res.status(401).json({
        error: 'Invalid token',
        message: 'Session token is invalid or expired',
      });
    }

    const urlSessionId = req.params.sessionId;
    if (urlSessionId && urlSessionId !== payload.sessionId) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'Token does not match session',
      });
    }

    const session = await sessionRepository.findByPublicId(payload.sessionId);
    if (!session) {
      return res.status(404).json({
        error: 'Session not found',
        message: 'The session no longer exists',
      });
    }

    if (session.status === 'closed') {
      return res.status(403).json({
        error: 'Session closed',
        message: 'This session has been closed',
      });
    }

    req.session = session;
    req.sessionId = payload.sessionId;
    req.userId = payload.userId;

    next();
  } catch (error) {
    logger.error('Session auth error:', error);
    res.status(500).json({
      error: 'Authentication error',
      message: 'An error occurred during authentication',
    });
  }
};
