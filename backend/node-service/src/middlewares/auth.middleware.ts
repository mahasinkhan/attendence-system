import { Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/token-generator.util';
import { AuthRequest } from '../types/common.types';
import { AppError } from './error-handler.middleware';
import { HTTP_STATUS } from '../constants/status.constant';
import { MESSAGES } from '../constants/messages.constant';

/**
 * Authentication Middleware
 * Verifies JWT token and attaches user to request
 */
export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError(MESSAGES.AUTH.UNAUTHORIZED, HTTP_STATUS.UNAUTHORIZED);
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    // Verify token
    const decoded = verifyAccessToken(token);

    // Attach user to request
    req.user = decoded;

    next();
  } catch (error: any) {
    if (error.message === 'Invalid or expired access token') {
      next(new AppError(MESSAGES.AUTH.TOKEN_EXPIRED, HTTP_STATUS.UNAUTHORIZED));
    } else {
      next(error);
    }
  }
};

/**
 * Optional Authentication Middleware
 * Attaches user if token is present, but doesn't fail if missing
 */
export const optionalAuthenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decoded = verifyAccessToken(token);
      req.user = decoded;
    }

    next();
  } catch (error) {
    // Silently fail for optional authentication
    next();
  }
};