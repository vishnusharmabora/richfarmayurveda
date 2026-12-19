import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

async function hmacSha256Hex(secret: string, message: string) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signatureBuf = await crypto.subtle.sign('HMAC', key, encoder.encode(message));
  return Array.from(new Uint8Array(signatureBuf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = await req.json();

    if (!orderId || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return json({ error: 'Missing payment verification fields' }, 400);
    }

    const keySecret = Deno.env.get('RAZORPAY_KEY_SECRET');
    if (!keySecret) {
      return json({ error: 'Razorpay is not configured on the server' }, 500);
    }

    const expectedSignature = await hmacSha256Hex(keySecret, `${razorpayOrderId}|${razorpayPaymentId}`);

    if (expectedSignature !== razorpaySignature) {
      return json({ error: 'Payment verification failed' }, 400);
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const { data: order, error: fetchError } = await supabase
      .from('orders')
      .select('id, status_history, razorpay_order_id')
      .eq('order_id', orderId)
      .maybeSingle();

    if (fetchError || !order) {
      return json({ error: 'Order not found' }, 404);
    }

    // Confirms this signature belongs to the Razorpay order we actually created for
    // this orderId — prevents replaying a valid signature from a different order.
    if (order.razorpay_order_id !== razorpayOrderId) {
      return json({ error: 'Order and payment do not match' }, 400);
    }

    const statusHistory = [
      ...(Array.isArray(order.status_history) ? order.status_history : []),
      { status: 'Confirmed', timestamp: new Date().toISOString(), note: 'Payment received via Razorpay' },
    ];

    const { error: updateError } = await supabase
      .from('orders')
      .update({
        payment_status: 'paid',
        status: 'Confirmed',
        razorpay_payment_id: razorpayPaymentId,
        razorpay_signature: razorpaySignature,
        status_history: statusHistory,
        updated_at: new Date().toISOString(),
      })
      .eq('id', order.id);

    if (updateError) {
      return json({ error: 'Failed to update order after payment' }, 500);
    }

    return json({ success: true });
  } catch {
    return json({ error: 'Unexpected error verifying payment' }, 500);
  }
});
