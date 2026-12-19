import { Request, Response } from 'express';
import { REFRESH_COOKIE } from '../../constants';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { authService } from './auth.service';
import { clearRefreshCookie, setRefreshCookie } from './auth.types';

function refreshCookie(req: Request): string | undefined {
  return req.cookies?.[REFRESH_COOKIE];
}

export const register = asyncHandler(async (req, res) => {
  const data = await authService.register(req.body);
  sendSuccess(res, data, 'Verification code sent', 201);
});

export const verifyOtp = asyncHandler(async (req, res) => {
  const data = await authService.verifySignupOtp(req.body.email, req.body.otp);
  setRefreshCookie(res, data.refreshToken);
  sendSuccess(res, { user: data.user, profile: data.profile, accessToken: data.accessToken }, 'Email verified');
});

export const resendOtp = asyncHandler(async (req, res) => {
  const data = await authService.resendSignupOtp(req.body.email);
  sendSuccess(res, data, 'Verification code sent');
});

export const login = asyncHandler(async (req, res) => {
  const data = await authService.login(req.body.email, req.body.password);
  setRefreshCookie(res, data.refreshToken);
  sendSuccess(res, { user: data.user, profile: data.profile, accessToken: data.accessToken }, 'Signed in');
});

export const refresh = asyncHandler(async (req, res) => {
  const data = await authService.refresh(refreshCookie(req));
  setRefreshCookie(res, data.refreshToken);
  sendSuccess(res, { user: data.user, profile: data.profile, accessToken: data.accessToken }, 'Session refreshed');
});

export const logout = asyncHandler(async (req, res) => {
  await authService.logout(refreshCookie(req));
  clearRefreshCookie(res);
  sendSuccess(res, { loggedOut: true }, 'Signed out');
});

export const me = asyncHandler(async (req, res) => {
  const data = await authService.me(req.user!.id);
  sendSuccess(res, data);
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const data = await authService.forgotPassword(req.body.email, req.body.target || 'customer');
  sendSuccess(res, data, 'If an account exists for this email, a reset link has been sent.');
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  const data = await authService.resetPassword(req.body.token, req.body.newPassword);
  sendSuccess(res, data, 'Password updated');
});
