import { EmailToken, RefreshToken, User, UserDocument } from './auth.model';

export const authRepository = {
  findByEmail(email: string, withPassword = false): Promise<UserDocument | null> {
    const query = User.findOne({ email: email.toLowerCase() });
    if (withPassword) query.select('+password_hash');
    return query.exec();
  },

  findById(id: string): Promise<UserDocument | null> {
    return User.findById(id).exec();
  },

  create(data: {
    name: string;
    phone: string;
    email: string;
    password_hash: string;
    is_admin?: boolean;
    email_verified?: boolean;
  }): Promise<UserDocument> {
    return User.create(data);
  },

  saveRefresh(data: { user_id: string; jti: string; expires_at: Date }) {
    return RefreshToken.create(data);
  },

  findRefresh(jti: string) {
    return RefreshToken.findOne({ jti }).exec();
  },

  revokeAllForUser(userId: string) {
    return RefreshToken.updateMany({ user_id: userId, revoked_at: null }, { revoked_at: new Date() }).exec();
  },

  invalidateEmailTokens(email: string, purpose: 'signup' | 'reset') {
    return EmailToken.updateMany(
      { email: email.toLowerCase(), purpose, used_at: null },
      { used_at: new Date() },
    ).exec();
  },

  createEmailToken(data: { email: string; purpose: 'signup' | 'reset'; token_hash: string; expires_at: Date }) {
    return EmailToken.create({ ...data, email: data.email.toLowerCase() });
  },

  latestEmailToken(email: string, purpose: 'signup' | 'reset') {
    return EmailToken.findOne({ email: email.toLowerCase(), purpose, used_at: null }).sort({ created_at: -1 }).exec();
  },

  latestEmailTokenByHash(tokenHash: string) {
    return EmailToken.findOne({ token_hash: tokenHash, used_at: null }).exec();
  },
};
