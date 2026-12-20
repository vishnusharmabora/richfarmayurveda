export interface Profile {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  pincode: string;
  city: string;
  state: string;
  is_admin: boolean;
  created_at: string;
}

export interface Product {
  id: string;
  name_en: string;
  name_hi: string;
  description_en: string;
  description_hi: string;
  category: string;
  price: number;
  mrp: number;
  stock: number;
  images: string[];
  benefits: string[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  product: Product;
  qty: number;
}

export interface OrderItem {
  product_id: string;
  name_en: string;
  name_hi: string;
  price: number;
  qty: number;
  image: string;
}

export interface StatusHistoryEntry {
  status: string;
  timestamp: string;
  note: string;
}

export interface CustomerInfo {
  name: string;
  phone: string;
  email: string;
  address: string;
  pincode: string;
  city: string;
  state: string;
}

export interface Order {
  id: string;
  order_id: string;
  user_id: string | null;
  customer_info: CustomerInfo;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  coupon_code: string | null;
  total: number;
  payment_method: string;
  payment_status: 'pending' | 'paid' | 'failed';
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  status: string;
  status_history: StatusHistoryEntry[];
  created_at: string;
  updated_at: string;
}

export interface Coupon {
  id: string;
  code: string;
  type: 'percentage' | 'flat';
  value: number;
  min_order: number;
  expiry_date: string | null;
  usage_limit: number | null;
  used_count: number;
  is_active: boolean;
  created_at: string;
}

export interface Setting {
  id: string;
  key: string;
  value: string;
  updated_at: string;
}

export const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
] as const;

export type OrderStatus = typeof ORDER_STATUSES[number];

export const CATEGORIES = [
  { value: 'all', label: 'All Products' },
  { value: 'digestive', label: 'Digestive Health' },
  { value: 'wellness', label: 'Wellness' },
  { value: 'immunity', label: 'Immunity' },
  { value: 'hair', label: 'Hair Care' },
  { value: 'skin', label: 'Skin Care' },
  { value: 'general', label: 'General' },
];

export function categoryLabel(value: string): string {
  return CATEGORIES.find((c) => c.value === value)?.label ?? value;
}
