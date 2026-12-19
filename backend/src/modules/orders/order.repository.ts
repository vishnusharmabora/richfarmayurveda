import { FilterQuery } from 'mongoose';
import { Order, OrderDocument, OrderRecord } from './order.model';

export const orderRepository = {
  create(data: Partial<OrderRecord>) {
    return Order.create(data);
  },
  find(filter: FilterQuery<OrderRecord>, skip = 0, limit = 0) {
    const query = Order.find(filter).sort({ created_at: -1 });
    if (skip) query.skip(skip);
    if (limit) query.limit(limit);
    return query.exec();
  },
  count(filter: FilterQuery<OrderRecord>) {
    return Order.countDocuments(filter).exec();
  },
  findById(id: string) {
    return Order.findById(id).exec();
  },
  findByOrderId(orderId: string) {
    return Order.findOne({ order_id: orderId }).exec();
  },
  findByOrderIdWithSignature(orderId: string) {
    return Order.findOne({ order_id: orderId }).select('+razorpay_signature').exec();
  },
};
