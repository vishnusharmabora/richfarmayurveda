import mongoose, { HydratedDocument, Model } from 'mongoose';

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    type: { type: String, required: true, enum: ['percentage', 'flat'] },
    value: { type: Number, required: true, min: 0.01 },
    min_order: { type: Number, required: true, default: 0, min: 0 },
    expiry_date: { type: String, default: null },
    usage_limit: { type: Number, default: null, min: 1 },
    used_count: { type: Number, required: true, default: 0, min: 0 },
    is_active: { type: Boolean, default: true },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } },
);

export interface CouponRecord {
  code: string;
  type: 'percentage' | 'flat';
  value: number;
  min_order: number;
  expiry_date: string | null;
  usage_limit: number | null;
  used_count: number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export type CouponDocument = HydratedDocument<CouponRecord>;

export const Coupon: Model<CouponRecord> =
  mongoose.models.Coupon || mongoose.model<CouponRecord>('Coupon', couponSchema);

export function serializeCoupon(coupon: CouponDocument) {
  return {
    id: coupon._id.toString(),
    code: coupon.code,
    type: coupon.type,
    value: coupon.value,
    min_order: coupon.min_order,
    expiry_date: coupon.expiry_date,
    usage_limit: coupon.usage_limit,
    used_count: coupon.used_count,
    is_active: coupon.is_active,
    created_at: coupon.created_at,
  };
}
