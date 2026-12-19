import crypto from 'crypto';
import { env } from '../../config/env';
import { OTP_MAX_ATTEMPTS, OTP_TTL_MS, RESET_TTL_MS, RESEND_COOLDOWN_MS } from '../../constants';
import { AppError } from '../../utils/AppError';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../../utils/jwt';
import { sendMail } from '../../utils/mailer';
import { hashPassword, verifyPassword } from '../../utils/password';
import { hashToken, randomToken, sixDigitCode } from '../../utils/tokens';
import { durationMs } from '../../utils/duration';
import { UserDocument } from './auth.model';
import { authRepository } from './auth.repository';
import { PublicProfile, PublicUser, toProfile, toPublicUser } from './auth.types';

interface SessionResult {
  user: PublicUser;
  profile: PublicProfile;
  accessToken: string;
  refreshToken: string;
}

async function issueSession(user: UserDocument): Promise<SessionResult> {
  const jti = crypto.randomUUID();
  const refreshToken = signRefreshToken(user._id.toString(), jti);
  await authRepository.saveRefresh({
    user_id: user._id.toString(),
    jti,
    expires_at: new Date(Date.now() + durationMs(env.jwtRefreshExpires)),
  });
  return {
    user: toPublicUser(user),
    profile: toProfile(user),
    accessToken: signAccessToken({ id: user._id.toString(), email: user.email, isAdmin: user.is_admin }),
    refreshToken,
  };
}

async function sendSignupOtp(email: string): Promise<void> {
  const latest = await authRepository.latestEmailToken(email, 'signup');
  if (latest && Date.now() - new Date(latest.created_at).getTime() < RESEND_COOLDOWN_MS) {
    throw new AppError('Please wait a minute before requesting another code', 429);
  }
  const code = sixDigitCode();
  await authRepository.invalidateEmailTokens(email, 'signup');
  await authRepository.createEmailToken({
    email,
    purpose: 'signup',
    token_hash: hashToken(code),
    expires_at: new Date(Date.now() + OTP_TTL_MS),
  });
  await sendMail({
    to: email,
    subject: 'Your Rich Farm Ayurveda verification code',
    text: `Your verification code is ${code}. It expires in 10 minutes. If you did not create an account, you can ignore this email.`,
  });
}

export const authService = {
  async register(input: { name: string; phone: string; email: string; password: string }) {
    const email = input.email.toLowerCase();
    const existing = await authRepository.findByEmail(email);
    if (existing?.email_verified) {
      throw new AppError('An account with this email already exists. Please sign in.', 409);
    }

    const password_hash = await hashPassword(input.password);
    if (existing) {
      existing.name = input.name;
      existing.phone = input.phone;
      existing.password_hash = password_hash;
      await existing.save();
    } else {
      await authRepository.create({
        name: input.name,
        phone: input.phone,
        email,
        password_hash,
        email_verified: false,
        is_admin: false,
      });
    }

    await sendSignupOtp(email);
    return { needsOtp: true };
  },

  async verifySignupOtp(email: string, otp: string): Promise<SessionResult> {
    const user = await authRepository.findByEmail(email);
    if (!user) throw new AppError('No pending registration for this email', 400);
    if (user.email_verified) throw new AppError('This email is already verified. Please sign in.', 409);

    const token = await authRepository.latestEmailToken(email, 'signup');
    if (!token || token.expires_at.getTime() < Date.now()) {
      throw new AppError('The verification code has expired. Request a new one.', 400);
    }
    if (token.attempts >= OTP_MAX_ATTEMPTS) {
      throw new AppError('Too many incorrect attempts. Request a new code.', 429);
    }
    if (token.token_hash !== hashToken(otp)) {
      token.attempts += 1;
      await token.save();
      throw new AppError('The verification code is incorrect', 400);
    }

    token.used_at = new Date();
    await token.save();
    user.email_verified = true;
    await user.save();
    return issueSession(user);
  },

  async resendSignupOtp(email: string) {
    const user = await authRepository.findByEmail(email);
    if (!user || user.email_verified) {
      throw new AppError('No pending registration for this email', 400);
    }
    await sendSignupOtp(email);
    return { sent: true };
  },

  async login(email: string, password: string): Promise<SessionResult> {
    const user = await authRepository.findByEmail(email, true);
    const passwordHash = user?.password_hash;
    if (!user || !passwordHash || !(await verifyPassword(password, passwordHash))) {
      throw new AppError('Invalid email or password', 401);
    }
    if (!user.email_verified) {
      throw new AppError('Verify your email with the code we sent before signing in.', 403);
    }
    return issueSession(user);
  },

  async refresh(refreshToken: string | undefined): Promise<SessionResult> {
    if (!refreshToken) throw new AppError('Authentication required', 401);
    let payload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      throw new AppError('Authentication required', 401);
    }

    const stored = await authRepository.findRefresh(payload.jti);
    if (!stored || stored.revoked_at || stored.expires_at.getTime() < Date.now()) {
      if (stored?.revoked_at) {
        await authRepository.revokeAllForUser(payload.sub);
      }
      throw new AppError('Authentication required', 401);
    }

    const user = await authRepository.findById(payload.sub);
    if (!user || !user.email_verified) throw new AppError('Authentication required', 401);

    stored.revoked_at = new Date();
    const next = await issueSession(user);
    const nextPayload = verifyRefreshToken(next.refreshToken);
    stored.replaced_by = nextPayload.jti;
    await stored.save();
    return next;
  },

  async logout(refreshToken: string | undefined) {
    if (!refreshToken) return;
    try {
      const payload = verifyRefreshToken(refreshToken);
      const stored = await authRepository.findRefresh(payload.jti);
      if (stored && !stored.revoked_at) {
        stored.revoked_at = new Date();
        await stored.save();
      }
    } catch {
      return;
    }
  },

  async me(userId: string) {
    const user = await authRepository.findById(userId);
    if (!user) throw new AppError('Account not found', 404);
    return { user: toPublicUser(user), profile: toProfile(user) };
  },

  async forgotPassword(email: string, target: 'customer' | 'admin' = 'customer') {
    const user = await authRepository.findByEmail(email);
    if (!user || !user.email_verified) {
      return { sent: true };
    }
    if (target === 'admin' && !user.is_admin) {
      return { sent: true };
    }

    const token = randomToken(32);
    await authRepository.invalidateEmailTokens(email, 'reset');
    await authRepository.createEmailToken({
      email,
      purpose: 'reset',
      token_hash: hashToken(token),
      expires_at: new Date(Date.now() + RESET_TTL_MS),
    });

    const path = target === 'admin' ? '/admin' : '/login';
    const link = `${env.clientOrigins[0]}${path}?resetToken=${token}`;
    await sendMail({
      to: email,
      subject: 'Reset your Rich Farm Ayurveda password',
      text: `Use this link to choose a new password. It expires in 30 minutes.\n\n${link}\n\nIf you did not request this, you can ignore the email.`,
    });
    return { sent: true };
  },

  async resetPassword(token: string, newPassword: string) {
    const tokenHash = hashToken(token);
    const record = await authRepository.latestEmailTokenByHash(tokenHash);
    if (!record || record.purpose !== 'reset' || record.used_at || record.expires_at.getTime() < Date.now()) {
      throw new AppError('This reset link is invalid or has expired', 400);
    }
    const user = await authRepository.findByEmail(record.email, true);
    if (!user) throw new AppError('This reset link is invalid or has expired', 400);

    user.password_hash = await hashPassword(newPassword);
    user.email_verified = true;
    await user.save();
    record.used_at = new Date();
    await record.save();
    await authRepository.revokeAllForUser(user._id.toString());
    return { reset: true };
  },
};
