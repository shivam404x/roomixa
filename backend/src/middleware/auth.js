import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { AppError, asyncHandler } from './errorHandler.js';

export function signToken(user) {
  return jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export const protect = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;

  if (!token) {
    throw new AppError('Authentication required. Please sign in.', 401);
  }

  let decoded;
  try {
    decoded = jwt.verify(token, env.jwtSecret);
  } catch {
    throw new AppError('Invalid or expired session. Please sign in again.', 401);
  }

  const user = await User.findById(decoded.id).select(
    '+email +phone +latitude +longitude +locationAccuracy +lastLocationUpdatedAt +savedProfiles +savedProperties +blockedUsers +verificationNote'
  );
  if (!user) {
    throw new AppError('Account no longer exists.', 401);
  }

  if (user.accountStatus === 'suspended') {
    throw new AppError('Your account has been suspended by moderation.', 403);
  }

  req.user = user;
  next();
});

export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;

  if (!token) {
    req.user = null;
    return next();
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(decoded.id).select(
      '+email +phone +latitude +longitude +locationAccuracy +lastLocationUpdatedAt +savedProfiles +savedProperties +blockedUsers'
    );
    if (user && user.accountStatus === 'active') {
      req.user = user;
    } else {
      req.user = null;
    }
  } catch {
    req.user = null;
  }

  next();
});

export function requireAdmin(req, _res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return next(new AppError('Admin privileges are required for this action.', 403));
  }
  next();
}
