export const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const FULFILLMENT_STATUSES = [
  'Pending',
  'Confirmed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
] as const;

export const PAYMENT_STATUSES = ['pending', 'paid', 'failed'] as const;

export const FREE_DELIVERY_MIN = 499;
export const DELIVERY_FEE = 50;

export const REFRESH_COOKIE = 'rfa_refresh';

export const OTP_TTL_MS = 10 * 60 * 1000;
export const RESET_TTL_MS = 30 * 60 * 1000;
export const OTP_MAX_ATTEMPTS = 5;
export const RESEND_COOLDOWN_MS = 60 * 1000;

export const DEFAULT_SETTINGS: Record<string, string> = {
  store_name: 'Rich Farm Auyurveda',
  upi_id: 'richfarmauyurveda@upi',
  upi_qr_url: '',
  free_delivery_min: String(FREE_DELIVERY_MIN),
};
