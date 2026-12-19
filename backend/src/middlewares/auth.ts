import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';
import { AuthUser } from '../types/express';

interface AccessClaims {
  sub: string;
  email: string;
  isAdmin: boolean;
  type: string;
}

export function readAccessUser(header?: string): AuthUser | null {
  if (!header?.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  if (!token) return null;
  const payload = jwt.verify(token, env.jwtAccessSecret) as AccessClaims;
  if (payload.type !== 'access' || !payload.sub) {
    throw new AppError('Invalid access token', 401);
  }
  return { id: payload.sub, email: payload.email, isAdmin: Boolean(payload.isAdmin) };
}

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  try {
    const user = readAccessUser(req.headers.authorization);
    if (!user) {
      next(new AppError('Authentication required', 401));
      return;
    }
    req.user = user;
    next();
  } catch {
    next(new AppError('Authentication required', 401));
  }
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  try {
    const user = readAccessUser(req.headers.authorization);
    if (user) req.user = user;
  } catch {
    req.user = undefined;
  }
  next();
}

export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
  if (!req.user) {
    next(new AppError('Authentication required', 401));
    return;
  }
  if (!req.user.isAdmin) {
    next(new AppError('Admin access required', 403));
    return;
  }
  next();
}
