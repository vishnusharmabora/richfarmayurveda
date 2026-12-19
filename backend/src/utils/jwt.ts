import jwt, { SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';

export interface AccessTokenPayload {
  sub: string;
  email: string;
  isAdmin: boolean;
  type: 'access';
}

export interface RefreshTokenPayload {
  sub: string;
  jti: string;
  type: 'refresh';
}

export function signAccessToken(user: { id: string; email: string; isAdmin: boolean }): string {
  const options: SignOptions = { expiresIn: env.jwtAccessExpires as SignOptions['expiresIn'] };
  return jwt.sign(
    { sub: user.id, email: user.email, isAdmin: user.isAdmin, type: 'access' } satisfies AccessTokenPayload,
    env.jwtAccessSecret,
    options,
  );
}

export function signRefreshToken(userId: string, jti: string): string {
  const options: SignOptions = { expiresIn: env.jwtRefreshExpires as SignOptions['expiresIn'] };
  return jwt.sign(
    { sub: userId, jti, type: 'refresh' } satisfies RefreshTokenPayload,
    env.jwtRefreshSecret,
    options,
  );
}

export function verifyRefreshToken(token: string): RefreshTokenPayload {
  const payload = jwt.verify(token, env.jwtRefreshSecret) as RefreshTokenPayload;
  if (payload.type !== 'refresh' || !payload.sub || !payload.jti) {
    throw new Error('Invalid refresh token');
  }
  return payload;
}
