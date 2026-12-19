
/*
# Let customers cancel their own pending, unpaid orders

Adds cancel_own_order(order_id), a SECURITY DEFINER function customers call via RPC
(rather than a broad UPDATE policy on orders) so cancellation stays tightly scoped:
- Only the order's own owner (auth.uid() = orders.user_id) can cancel it.
- Only orders still in 'Pending' status with payment_status <> 'paid' are cancellable —
  once payment has gone through or the order has moved on, self-service cancel is blocked.
Mirrors the existing increment_coupon_usage() pattern already used in this project.
*/

CREATE OR REPLACE FUNCTION public.cancel_own_order(p_order_id text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_order record;
BEGIN
  SELECT id, user_id, status, payment_status, status_history
  INTO v_order
  FROM public.orders
  WHERE order_id = p_order_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found';
  END IF;

  IF v_order.user_id IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'Not authorized to cancel this order';
  END IF;

  IF v_order.status <> 'Pending' OR v_order.payment_status = 'paid' THEN
    RAISE EXCEPTION 'Only pending, unpaid orders can be cancelled';
  END IF;

  UPDATE public.orders
  SET status = 'Cancelled',
      status_history = v_order.status_history || jsonb_build_object(
        'status', 'Cancelled',
        'timestamp', to_char(now() AT TIME ZONE 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
        'note', 'Cancelled by customer'
      ),
      updated_at = now()
  WHERE id = v_order.id;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.cancel_own_order(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.cancel_own_order(text) TO authenticated;
