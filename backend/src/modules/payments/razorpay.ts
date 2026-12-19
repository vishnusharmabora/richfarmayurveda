import crypto from 'crypto';
import { env } from '../../config/env';
import { AppError } from '../../utils/AppError';

export function razorpayConfigured(): boolean {
  return Boolean(env.razorpayKeyId && env.razorpayKeySecret);
}

export function assertRazorpayConfigured(): void {
  if (!razorpayConfigured()) {
    throw new AppError('Razorpay is not configured on the server', 500);
  }
}

export function signaturesMatch(razorpayOrderId: string, razorpayPaymentId: string, signature: string): boolean {
  const expected = crypto
    .createHmac('sha256', env.razorpayKeySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');
  const left = Buffer.from(expected);
  const right = Buffer.from(signature);
  if (left.length !== right.length) return false;
  return crypto.timingSafeEqual(left, right);
}

export async function createRazorpayOrder(receipt: string, amountPaise: number) {
  assertRazorpayConfigured();
  const response = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Basic ${Buffer.from(`${env.razorpayKeyId}:${env.razorpayKeySecret}`).toString('base64')}`,
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: 'INR',
      receipt,
      notes: { order_id: receipt },
    }),
  });
  const body = (await response.json()) as { id?: string; amount?: number; currency?: string; error?: { description?: string } };
  if (!response.ok || !body.id) {
    throw new AppError(body.error?.description || 'Failed to create Razorpay order', 502);
  }
  return body;
}
