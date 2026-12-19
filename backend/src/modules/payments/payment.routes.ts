import { Router } from 'express';
import { validate } from '../../middlewares/validate';
import { AppError } from '../../utils/AppError';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { orderService } from '../orders/order.service';
import { createPaymentRules, verifyPaymentRules } from './payment.validator';
import { createRazorpayOrder, signaturesMatch } from './razorpay';
import { env } from '../../config/env';

const router = Router();

router.post(
  '/razorpay/order',
  validate(createPaymentRules),
  asyncHandler(async (req, res) => {
    const order = await orderService.getPayable(String(req.body.orderId));
    const amountPaise = Math.round(Number(order.total) * 100);
    const razorpayOrder = await createRazorpayOrder(order.order_id, amountPaise);
    await orderService.attachGatewayOrder(order.order_id, razorpayOrder.id!);
    sendSuccess(res, {
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      keyId: env.razorpayKeyId,
    });
  }),
);

router.post(
  '/razorpay/verify',
  validate(verifyPaymentRules),
  asyncHandler(async (req, res) => {
    if (!signaturesMatch(req.body.razorpayOrderId, req.body.razorpayPaymentId, req.body.razorpaySignature)) {
      throw new AppError('Payment verification failed', 400);
    }
    const result = await orderService.confirmPayment(req.body.orderId, {
      razorpayOrderId: req.body.razorpayOrderId,
      razorpayPaymentId: req.body.razorpayPaymentId,
      razorpaySignature: req.body.razorpaySignature,
    });
    sendSuccess(res, result, 'Payment verified');
  }),
);

export default router;
