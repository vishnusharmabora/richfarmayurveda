import { api, ApiError } from './api';

interface PayForOrderParams {
  orderId: string;
  name: string;
  email: string;
  phone: string;
  onSuccess: () => void;
  onError: (message: string) => void;
  onDismiss?: () => void;
}

interface RazorpayOrder {
  razorpayOrderId: string;
  amount: number;
  currency: string;
  keyId: string;
}

let razorpayScriptPromise: Promise<void> | null = null;

function loadRazorpayScript(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  if (razorpayScriptPromise) return razorpayScriptPromise;

  razorpayScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve();
    script.onerror = () => {
      razorpayScriptPromise = null;
      reject(new Error('Failed to load Razorpay checkout script'));
    };
    document.body.appendChild(script);
  });

  return razorpayScriptPromise;
}

export async function payForOrder({ orderId, name, email, phone, onSuccess, onError, onDismiss }: PayForOrderParams) {
  try {
    await loadRazorpayScript();
  } catch {
    onError('Could not load the payment gateway. Please check your connection and try again.');
    return;
  }

  let rpData: RazorpayOrder;
  try {
    rpData = await api<RazorpayOrder>('/payments/razorpay/order', {
      method: 'POST',
      body: JSON.stringify({ orderId }),
    });
  } catch (error) {
    onError(error instanceof ApiError ? error.message : 'Could not start payment. Please try again.');
    return;
  }

  if (!rpData?.razorpayOrderId) {
    onError('Could not start payment. Please try again.');
    return;
  }

  const razorpay = new window.Razorpay({
    key: rpData.keyId,
    amount: rpData.amount,
    currency: rpData.currency,
    name: 'Rich Farm Ayurveda',
    description: `Order ${orderId}`,
    order_id: rpData.razorpayOrderId,
    prefill: { name, email, contact: phone },
    readonly: { contact: true, email: !!email },
    theme: { color: '#15803d' },
    handler: async (response) => {
      try {
        const verifyData = await api<{ success: boolean }>('/payments/razorpay/verify', {
          method: 'POST',
          body: JSON.stringify({
            orderId,
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
          }),
        });
        if (!verifyData?.success) {
          onError(`Payment could not be verified. If money was deducted, contact support with Order ID ${orderId}.`);
          return;
        }
        onSuccess();
      } catch (error) {
        onError(error instanceof ApiError ? error.message : `Payment could not be verified. If money was deducted, contact support with Order ID ${orderId}.`);
      }
    },
    modal: {
      ondismiss: () => onDismiss?.(),
    },
  });

  razorpay.on('payment.failed', () => {
    onError('Payment failed. Please try again.');
  });

  razorpay.open();
}
