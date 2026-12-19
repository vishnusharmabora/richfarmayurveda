-- ─────────────────────────────────────────────
-- 1. Revoke EXECUTE from PUBLIC (anon + authenticated inherit from it)
--    These functions are internal helpers used only by RLS evaluation,
--    never intended to be callable via /rest/v1/rpc.
-- ─────────────────────────────────────────────
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.increment_coupon_usage(text) FROM PUBLIC;

-- ─────────────────────────────────────────────
-- 2. Tighten orders INSERT policies so WITH CHECK is not always-true.
--
--    Business rules:
--      - Guest (anon) orders must have user_id = NULL (no account linked).
--      - Authenticated orders must be linked to the caller's own uid,
--        or NULL when placing a guest-style order while logged in.
-- ─────────────────────────────────────────────
DROP POLICY IF EXISTS "orders_anon_insert" ON public.orders;
DROP POLICY IF EXISTS "insert_orders_public" ON public.orders;

-- Anon: only guest orders (user_id must be NULL)
CREATE POLICY "orders_anon_insert" ON public.orders
  FOR INSERT TO anon
  WITH CHECK (user_id IS NULL);

-- Authenticated: own orders (user_id matches caller) or guest-style (NULL)
CREATE POLICY "orders_auth_insert" ON public.orders
  FOR INSERT TO authenticated
  WITH CHECK (user_id IS NULL OR auth.uid() = user_id);
