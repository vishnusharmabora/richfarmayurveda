import mongoose, { HydratedDocument, Model } from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, default: '' },
    phone: { type: String, required: true, trim: true, default: '' },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password_hash: { type: String, required: true, select: false },
    address: { type: String, default: '' },
    pincode: { type: String, default: '' },
    city: { type: String, default: '' },
    state: { type: String, default: '' },
    is_admin: { type: Boolean, default: false },
    email_verified: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } },
);

const refreshTokenSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    jti: { type: String, required: true, unique: true },
    expires_at: { type: Date, required: true },
    revoked_at: { type: Date, default: null },
    replaced_by: { type: String, default: null },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } },
);

refreshTokenSchema.index({ expires_at: 1 }, { expireAfterSeconds: 0 });

const emailTokenSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    purpose: { type: String, required: true, enum: ['signup', 'reset'] },
    token_hash: { type: String, required: true },
    expires_at: { type: Date, required: true },
    attempts: { type: Number, default: 0 },
    used_at: { type: Date, default: null },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } },
);

emailTokenSchema.index({ email: 1, purpose: 1 });

export interface UserRecord {
  name: string;
  phone: string;
  email: string;
  password_hash: string;
  address: string;
  pincode: string;
  city: string;
  state: string;
  is_admin: boolean;
  email_verified: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface RefreshTokenRecord {
  user_id: mongoose.Types.ObjectId;
  jti: string;
  expires_at: Date;
  revoked_at: Date | null;
  replaced_by: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface EmailTokenRecord {
  email: string;
  purpose: 'signup' | 'reset';
  token_hash: string;
  expires_at: Date;
  attempts: number;
  used_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export type UserDocument = HydratedDocument<UserRecord>;
export type RefreshTokenDocument = HydratedDocument<RefreshTokenRecord>;
export type EmailTokenDocument = HydratedDocument<EmailTokenRecord>;

export const User: Model<UserRecord> = mongoose.models.User || mongoose.model<UserRecord>('User', userSchema);
export const RefreshToken: Model<RefreshTokenRecord> =
  mongoose.models.RefreshToken || mongoose.model<RefreshTokenRecord>('RefreshToken', refreshTokenSchema);
export const EmailToken: Model<EmailTokenRecord> =
  mongoose.models.EmailToken || mongoose.model<EmailTokenRecord>('EmailToken', emailTokenSchema);
