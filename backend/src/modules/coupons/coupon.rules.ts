import { CouponDocument } from './coupon.model';
import { AppError } from '../../utils/AppError';

export function assertCouponUsable(coupon: CouponDocument | null, subtotal: number): CouponDocument {
  if (!coupon || !coupon.is_active) {
    throw new AppError('Invalid or expired coupon code', 400);
  }
  if (coupon.expiry_date && new Date(coupon.expiry_date) < new Date()) {
    throw new AppError('This coupon has expired', 400);
  }
  if (coupon.usage_limit !== null && coupon.usage_limit !== undefined && coupon.used_count >= coupon.usage_limit) {
    throw new AppError('This coupon has reached its usage limit', 400);
  }
  if (subtotal < coupon.min_order) {
    throw new AppError(`Minimum order value ₹${coupon.min_order} required`, 400);
  }
  return coupon;
}
