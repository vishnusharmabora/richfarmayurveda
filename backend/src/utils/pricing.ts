import { DELIVERY_FEE, FREE_DELIVERY_MIN } from '../constants';

export interface CouponPricingInput {
  type: 'percentage' | 'flat';
  value: number;
}

export interface OrderTotals {
  discount: number;
  deliveryFee: number;
  total: number;
}

export function calculateOrderTotals(
  subtotal: number,
  coupon: CouponPricingInput | null,
  freeDeliveryMin = FREE_DELIVERY_MIN,
): OrderTotals {
  const discount = coupon
    ? coupon.type === 'percentage'
      ? Math.round((subtotal * coupon.value) / 100)
      : coupon.value
    : 0;
  const deliveryFee = subtotal - discount >= freeDeliveryMin ? 0 : DELIVERY_FEE;
  const total = subtotal - discount + deliveryFee;
  return { discount, deliveryFee, total };
}
