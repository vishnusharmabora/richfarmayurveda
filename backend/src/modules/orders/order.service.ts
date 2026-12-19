import mongoose from 'mongoose';
import { AppError } from '../../utils/AppError';
import { calculateOrderTotals } from '../../utils/pricing';
import { pageMeta, Paging } from '../../utils/paging';
import { logger } from '../../config/logger';
import { Coupon } from '../coupons/coupon.model';
import { assertCouponUsable } from '../coupons/coupon.rules';
import { Product } from '../products/product.model';
import { settingsService } from '../settings/settings.service';
import { Order, OrderDocument, OrderRecord, serializeOrder } from './order.model';
import { orderRepository } from './order.repository';
import { FilterQuery } from 'mongoose';

interface CreateOrderInput {
  items: { product_id: string; qty: number }[];
  coupon_code?: string | null;
  customer_info: {
    name: string;
    phone: string;
    email?: string;
    address: string;
    pincode: string;
    city: string;
    state: string;
  };
}

export interface PaymentConfirmation {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

function orderCode(): string {
  return `RFA-${Math.floor(100000 + Math.random() * 900000)}`;
}

function isDuplicate(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && (error as { code?: number }).code === 11000;
}

function canSeeFull(order: OrderDocument, user?: { id: string; isAdmin: boolean }): boolean {
  if (!user) return false;
  if (user.isAdmin) return true;
  return order.user_id?.toString() === user.id;
}

export const orderService = {
  async create(userId: string, input: CreateOrderInput) {
    const quantities = new Map<string, number>();
    for (const item of input.items) {
      quantities.set(item.product_id, (quantities.get(item.product_id) || 0) + Number(item.qty));
    }

    const lines: { product_id: string; name_en: string; name_hi: string; price: number; qty: number; image: string }[] = [];
    let subtotal = 0;
    for (const [productId, qty] of quantities) {
      const product = await Product.findById(productId);
      if (!product || !product.is_active) {
        throw new AppError('A product in your cart is no longer available', 400);
      }
      if (product.stock < qty) {
        throw new AppError(`Not enough stock for ${product.name_en}`, 400);
      }
      subtotal += product.price * qty;
      lines.push({
        product_id: product._id.toString(),
        name_en: product.name_en,
        name_hi: product.name_hi,
        price: product.price,
        qty,
        image: product.images[0] || '',
      });
    }

    const coupon = input.coupon_code
      ? assertCouponUsable(await Coupon.findOne({ code: input.coupon_code.toUpperCase().trim() }), subtotal)
      : null;
    const totals = calculateOrderTotals(subtotal, coupon, await settingsService.freeDeliveryMinimum());
    if (totals.total < 0) {
      throw new AppError('This coupon cannot be applied to this order', 400);
    }

    const payload = {
      user_id: userId,
      customer_info: {
        name: input.customer_info.name.trim(),
        phone: input.customer_info.phone.trim(),
        email: (input.customer_info.email || '').trim(),
        address: input.customer_info.address.trim(),
        pincode: input.customer_info.pincode.trim(),
        city: input.customer_info.city.trim(),
        state: input.customer_info.state.trim(),
      },
      items: lines,
      subtotal,
      discount: totals.discount,
      coupon_code: coupon?.code || null,
      total: totals.total,
      payment_method: 'razorpay',
      payment_status: 'pending' as const,
      status: 'Pending' as const,
      status_history: [{ status: 'Pending', timestamp: new Date().toISOString(), note: 'Order placed, awaiting payment' }],
    };

    for (let attempt = 0; attempt < 5; attempt += 1) {
      try {
        const order = await orderRepository.create({ ...payload, order_id: orderCode() });
        return serializeOrder(order, true);
      } catch (error) {
        if (isDuplicate(error) && attempt < 4) continue;
        throw error;
      }
    }
    throw new AppError('Could not place the order. Please try again.', 500);
  },

  async listMine(userId: string) {
    const orders = await orderRepository.find({ user_id: userId });
    return orders.map((order) => serializeOrder(order, true));
  },

  async listAdmin(options: { search?: string; status?: string; paging: Paging }) {
    const filter: FilterQuery<OrderRecord> = {};
    if (options.status && options.status !== 'all') filter.status = options.status;
    if (options.search) {
      const pattern = options.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { order_id: { $regex: pattern, $options: 'i' } },
        { 'customer_info.name': { $regex: pattern, $options: 'i' } },
        { 'customer_info.phone': { $regex: pattern, $options: 'i' } },
      ];
    }
    const [orders, total] = await Promise.all([
      orderRepository.find(filter, options.paging.skip, options.paging.limit),
      orderRepository.count(filter),
    ]);
    return { items: orders.map((order) => serializeOrder(order, true)), meta: pageMeta(total, options.paging) };
  },

  async track(orderId: string, user?: { id: string; isAdmin: boolean }) {
    const order = await orderRepository.findByOrderId(orderId.trim().toUpperCase());
    if (!order) throw new AppError('No order found with this Order ID. Please check and try again.', 404);
    return serializeOrder(order, canSeeFull(order, user));
  },

  async updateStatus(id: string, status: string, note: string) {
    const order = await orderRepository.findById(id);
    if (!order) throw new AppError('Order not found', 404);
    order.status = status;
    order.status_history.push({ status, timestamp: new Date().toISOString(), note: note.trim() });
    await order.save();
    return serializeOrder(order, true);
  },

  async cancelOwn(userId: string, orderId: string) {
    const order = await orderRepository.findByOrderId(orderId.trim().toUpperCase());
    if (!order) throw new AppError('Order not found', 404);
    if (order.user_id?.toString() !== userId) {
      throw new AppError('Not authorized to cancel this order', 403);
    }
    if (order.status !== 'Pending' || order.payment_status === 'paid') {
      throw new AppError('Only pending, unpaid orders can be cancelled', 400);
    }
    order.status = 'Cancelled';
    order.status_history.push({
      status: 'Cancelled',
      timestamp: new Date().toISOString(),
      note: 'Cancelled by customer',
    });
    await order.save();
    return serializeOrder(order, true);
  },

  async getPayable(orderId: string) {
    const order = await orderRepository.findByOrderId(orderId.trim().toUpperCase());
    if (!order) throw new AppError('Order not found', 404);
    if (order.payment_status === 'paid') throw new AppError('Order is already paid', 409);
    if (order.status === 'Cancelled') throw new AppError('This order was cancelled', 409);
    return order;
  },

  async attachGatewayOrder(orderId: string, razorpayOrderId: string) {
    await Order.updateOne({ order_id: orderId }, { razorpay_order_id: razorpayOrderId });
  },

  async confirmPayment(orderId: string, payment: PaymentConfirmation) {
    const order = await orderRepository.findByOrderIdWithSignature(orderId.trim().toUpperCase());
    if (!order) throw new AppError('Order not found', 404);
    if (order.payment_status === 'paid' && order.status !== 'Pending') {
      return { success: true as const };
    }
    if (order.payment_status === 'paid') {
      throw new AppError(`Payment could not be verified. If money was deducted, contact support with Order ID ${order.order_id}.`, 409);
    }
    if (order.razorpay_order_id !== payment.razorpayOrderId) {
      throw new AppError('Order and payment do not match', 400);
    }
    if (order.status === 'Cancelled') throw new AppError('This order was cancelled', 409);

    const session = await mongoose.startSession();
    try {
      session.startTransaction();
      for (const item of order.items) {
        const updated = await Product.findOneAndUpdate(
          { _id: item.product_id, stock: { $gte: item.qty } },
          { $inc: { stock: -item.qty } },
          { session, new: true },
        );
        if (!updated) throw new AppError('STOCK_SHORT', 409);
      }
      if (order.coupon_code) {
        await Coupon.updateOne({ code: order.coupon_code }, { $inc: { used_count: 1 } }, { session });
      }
      order.payment_status = 'paid';
      order.status = 'Confirmed';
      order.razorpay_payment_id = payment.razorpayPaymentId;
      order.razorpay_signature = payment.razorpaySignature;
      order.status_history.push({
        status: 'Confirmed',
        timestamp: new Date().toISOString(),
        note: 'Payment received via Razorpay',
      });
      await order.save({ session });
      await session.commitTransaction();
      return { success: true as const };
    } catch (error) {
      if (session.inTransaction()) await session.abortTransaction();
      if (error instanceof AppError && error.message === 'STOCK_SHORT') {
        await Order.updateOne(
          { _id: order._id, payment_status: 'pending' },
          {
            payment_status: 'paid',
            razorpay_payment_id: payment.razorpayPaymentId,
            razorpay_signature: payment.razorpaySignature,
            $push: {
              status_history: {
                status: 'Pending',
                timestamp: new Date().toISOString(),
                note: 'Payment received but stock could not be reserved. Contact support.',
              },
            },
          },
        );
        if (order.coupon_code) {
          await Coupon.updateOne({ code: order.coupon_code }, { $inc: { used_count: 1 } });
        }
        logger.error('Paid order could not reserve stock', { orderId: order.order_id });
        throw new AppError(
          `Payment could not be verified. If money was deducted, contact support with Order ID ${order.order_id}.`,
          409,
        );
      }
      const message = error instanceof Error ? error.message : '';
      if (message.includes('Transaction numbers are only allowed')) {
        throw new AppError('The database must be a replica set so payment and stock can update together.', 503);
      }
      throw error;
    } finally {
      session.endSession();
    }
  },
};