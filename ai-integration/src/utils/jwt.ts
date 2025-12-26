import jwt from 'jsonwebtoken';
import type { StringValue } from 'ms';
import config from '../config';

export interface SessionTokenPayload {
  sessionId: string;
  userId?: string;
}

export const generateSessionToken = (payload: SessionTokenPayload): string => {
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.sessionExpiry as StringValue,
  });
};

export const verifySessionToken = (
  token: string
): SessionTokenPayload | null => {
  try {
    return jwt.verify(token, config.jwt.secret) as SessionTokenPayload;
  } catch (error) {
    return null;
  }
};
