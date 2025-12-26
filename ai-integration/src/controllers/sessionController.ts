import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/sessionAuth';
import sessionRepository from '../repositories/sessionRepository';
import messageRepository from '../repositories/messageRepository';
import { generateSessionToken } from '../utils/jwt';

export const createSession = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { userId } = req.body;

    const session = await sessionRepository.create({
      userId,
      metadata: {
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
      },
    });

    const token = generateSessionToken({
      sessionId: session.publicId,
      userId,
    });

    res.status(201).json({
      sessionId: session.publicId,
      sessionToken: token,
      expiresAt: session.expiresAt,
    });
  } catch (error) {
    next(error);
  }
};

export const getSession = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const session = req.session;
    if (!session) {
      return res.status(404).json({
        error: 'Session not found',
        message: 'The session no longer exists',
      });
    }

    const messageCount = await messageRepository.countBySessionId(
      session._id.toString()
    );

    res.json({
      id: session.publicId,
      status: session.status,
      createdAt: session.createdAt,
      lastActivityAt: session.lastActivityAt,
      messageCount,
      hasCRMCase: !!session.pipedriveDealId,
      caseType: session.caseType,
    });
  } catch (error) {
    next(error);
  }
};
