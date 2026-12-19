
/*
# Add Razorpay payment fields to orders

## Changes
Razorpay is now the sole checkout method (replacing the manual UPI/QR flow), so orders
need to track gateway payment state separately from fulfillment status.

- `payment_status`: lifecycle of the payment itself (pending/paid/failed), distinct from
  `status` which tracks fulfillment (Pending/Confirmed/Shipped/...).
- `razorpay_order_id` / `razorpay_payment_id` / `razorpay_signature`: gateway references
  recorded by the `razorpay-create-order` and `razorpay-verify-payment` Edge Functions
  (using the service role key, never set directly by the client).
- `payment_method` default switched to 'razorpay'.
*/

ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS payment_status text NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending','paid','failed')),
  ADD COLUMN IF NOT EXISTS razorpay_order_id text,
  ADD COLUMN IF NOT EXISTS razorpay_payment_id text,
  ADD COLUMN IF NOT EXISTS razorpay_signature text;

ALTER TABLE orders ALTER COLUMN payment_method SET DEFAULT 'razorpay';

CREATE INDEX IF NOT EXISTS orders_razorpay_order_id_idx ON orders(razorpay_order_id);
