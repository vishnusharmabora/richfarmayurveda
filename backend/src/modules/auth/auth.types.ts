import { Response } from 'express';
import { env } from '../../config/env';
import { REFRESH_COOKIE } from '../../constants';
import { durationMs } from '../../utils/duration';
import { UserDocument } from './auth.model';

export interface PublicUser {
  id: string;
  email: string;
}

export interface PublicProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  pincode: string;
  city: string;
  state: string;
  is_admin: boolean;
  created_at: Date;
}

export function toPublicUser(user: { _id: { toString(): string }; email: string }): PublicUser {
  return { id: user._id.toString(), email: user.email };
}

export function toProfile(user: UserDocument): PublicProfile {
  return {
    id: user._id.toString(),
    name: user.name,
    phone: user.phone,
    email: user.email,
    address: user.address || '',
    pincode: user.pincode || '',
    city: user.city || '',
    state: user.state || '',
    is_admin: user.is_admin,
    created_at: user.created_at,
  };
}

export function setRefreshCookie(res: Response, token: string): void {
  res.cookie(REFRESH_COOKIE, token, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: '/api/auth',
    maxAge: durationMs(env.jwtRefreshExpires),
  });
}

export function clearRefreshCookie(res: Response): void {
  res.clearCookie(REFRESH_COOKIE, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: '/api/auth',
  });
}
