import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/env';
import { logger } from '../config/logger';
import { AuthenticationError } from '../utils/errors';
import { TokenPayload } from '../modules/auth/types/auth.types';

/**
 * Middleware to verify JWT token and authenticate user requests
 * @param {Request} req - Express request object with authorization header
 * @param {Response} res - Express response object
 * @param {NextFunction} next - Express next middleware function
 * @returns {void}
 */
export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      throw new AuthenticationError('No token provided');
    }

    const decoded = jwt.verify(token, config.JWT_SECRET) as TokenPayload;
    req.userId = decoded.userId;
    req.userType = decoded.type;
    req.token = token;

    next();
  } catch (error) {
    logger.error('Authentication error:', error);
    res.status(401).json({
      success: false,
      statusCode: 401,
      message: 'Invalid or expired token',
      timestamp: new Date().toISOString(),
    });
  }
}

/**
 * Optional middleware to verify JWT token if present, allows requests to continue without auth
 * @param {Request} req - Express request object with optional authorization header
 * @param {Response} res - Express response object
 * @param {NextFunction} next - Express next middleware function
 * @returns {void}
 */
export function optionalAuth(req: Request, res: Response, next: NextFunction): void {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (token) {
      const decoded = jwt.verify(token, config.JWT_SECRET) as TokenPayload;
      req.userId = decoded.userId;
      req.userType = decoded.type;
      req.token = token;
    }

    next();
  } catch (error) {
    // Continue without auth if token is invalid
    next();
  }
}
