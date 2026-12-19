import { AppError } from '../../utils/AppError';
import { assertCouponUsable } from './coupon.rules';
import { CouponRecord, serializeCoupon } from './coupon.model';
import { couponRepository } from './coupon.repository';

export interface CouponInput {
  code: string;
  type: 'percentage' | 'flat';
  value: number;
  min_order?: number;
  expiry_date?: string | null;
  usage_limit?: number | null;
  is_active?: boolean;
}

function normalize(input: CouponInput | Partial<CouponInput>): Partial<CouponRecord> {
  const next: Partial<CouponRecord> = {};
  if (input.code !== undefined) next.code = input.code.toUpperCase().trim();
  if (input.type !== undefined) next.type = input.type;
  if (input.value !== undefined) next.value = Number(input.value);
  if (input.min_order !== undefined) next.min_order = Number(input.min_order) || 0;
  if (input.expiry_date !== undefined) next.expiry_date = input.expiry_date || null;
  if (input.usage_limit !== undefined) next.usage_limit = input.usage_limit ? Number(input.usage_limit) : null;
  if (input.is_active !== undefined) next.is_active = input.is_active;
  return next;
}

function assertValue(type: string, value: number) {
  if (type === 'percentage' && value > 100) {
    throw new AppError('Percentage discount cannot exceed 100', 422);
  }
}

export const couponService = {
  async validate(code: string, subtotal: number) {
    const coupon = assertCouponUsable(await couponRepository.findByCode(code), subtotal);
    return serializeCoupon(coupon);
  },

  async list() {
    const coupons = await couponRepository.findAll();
    return coupons.map(serializeCoupon);
  },

  async create(input: CouponInput) {
    assertValue(input.type, Number(input.value));
    const existing = await couponRepository.findByCode(input.code);
    if (existing) throw new AppError('A coupon with this code already exists', 409);
    const coupon = await couponRepository.create({
      ...normalize(input),
      min_order: Number(input.min_order) || 0,
      used_count: 0,
      is_active: input.is_active ?? true,
    });
    return serializeCoupon(coupon);
  },

  async update(id: string, input: Partial<CouponInput>) {
    const coupon = await couponRepository.findById(id);
    if (!coupon) throw new AppError('Coupon not found', 404);
    const nextType = input.type || coupon.type;
    const nextValue = input.value !== undefined ? Number(input.value) : coupon.value;
    assertValue(nextType, nextValue);
    if (input.code) {
      const clash = await couponRepository.findByCode(input.code);
      if (clash && clash._id.toString() !== id) throw new AppError('A coupon with this code already exists', 409);
    }
    Object.assign(coupon, normalize(input));
    await coupon.save();
    return serializeCoupon(coupon);
  },

  async remove(id: string) {
    const coupon = await couponRepository.deleteById(id);
    if (!coupon) throw new AppError('Coupon not found', 404);
    return { deleted: true };
  },
};
