import mongoose, { HydratedDocument, Model } from 'mongoose';
import { ORDER_STATUSES, PAYMENT_STATUSES } from '../../constants';

const orderItemSchema = new mongoose.Schema(
  {
    product_id: { type: String, required: true },
    name_en: { type: String, required: true },
    name_hi: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    qty: { type: Number, required: true, min: 1 },
    image: { type: String, default: '' },
  },
  { _id: false },
);

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, default: '' },
    address: { type: String, required: true },
    pincode: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
  },
  { _id: false },
);

const historySchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    timestamp: { type: String, required: true },
    note: { type: String, default: '' },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    order_id: { type: String, required: true, unique: true },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    customer_info: { type: customerSchema, required: true },
    items: { type: [orderItemSchema], required: true },
    subtotal: { type: Number, required: true, min: 0 },
    discount: { type: Number, required: true, default: 0, min: 0 },
    coupon_code: { type: String, default: null },
    total: { type: Number, required: true, min: 0 },
    payment_method: { type: String, required: true, default: 'razorpay' },
    payment_status: { type: String, required: true, enum: PAYMENT_STATUSES, default: 'pending' },
    razorpay_order_id: { type: String, default: null, index: true },
    razorpay_payment_id: { type: String, default: null },
    razorpay_signature: { type: String, default: null, select: false },
    status: { type: String, required: true, enum: ORDER_STATUSES, default: 'Pending', index: true },
    status_history: { type: [historySchema], default: [] },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } },
);

orderSchema.index({ created_at: -1 });

export interface OrderItemRecord {
  product_id: string;
  name_en: string;
  name_hi: string;
  price: number;
  qty: number;
  image: string;
}

export interface OrderRecord {
  order_id: string;
  user_id: mongoose.Types.ObjectId | string | null;
  customer_info: {
    name: string;
    phone: string;
    email: string;
    address: string;
    pincode: string;
    city: string;
    state: string;
  };
  items: OrderItemRecord[];
  subtotal: number;
  discount: number;
  coupon_code: string | null;
  total: number;
  payment_method: string;
  payment_status: 'pending' | 'paid' | 'failed';
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  razorpay_signature?: string | null;
  status: string;
  status_history: { status: string; timestamp: string; note: string }[];
  created_at: Date;
  updated_at: Date;
}

export type OrderDocument = HydratedDocument<OrderRecord>;

export const Order: Model<OrderRecord> = mongoose.models.Order || mongoose.model<OrderRecord>('Order', orderSchema);

export function serializeOrder(order: OrderDocument, full: boolean) {
  const customer = order.customer_info;
  return {
    id: order._id.toString(),
    order_id: order.order_id,
    user_id: full ? order.user_id?.toString() || null : null,
    customer_info: full
      ? customer
      : {
          name: customer.name,
          phone: '',
          email: '',
          address: '',
          pincode: '',
          city: '',
          state: '',
        },
    items: order.items,
    subtotal: order.subtotal,
    discount: order.discount,
    coupon_code: order.coupon_code,
    total: order.total,
    payment_method: order.payment_method,
    payment_status: order.payment_status,
    razorpay_order_id: full ? order.razorpay_order_id : null,
    razorpay_payment_id: full ? order.razorpay_payment_id : null,
    status: order.status,
    status_history: order.status_history,
    created_at: order.created_at,
    updated_at: order.updated_at,
  };
}
