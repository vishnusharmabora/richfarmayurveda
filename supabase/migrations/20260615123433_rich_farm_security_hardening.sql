
/*
# Security Hardening

## Changes

### 1. Fix mutable search_path on SECURITY DEFINER functions
Both `is_admin()` and `increment_coupon_usage()` were missing `SET search_path = ''`,
making them vulnerable to search_path injection. Fixed by pinning the search path and
using fully-qualified schema references (pg_catalog, public).

### 2. Revoke direct RPC access to SECURITY DEFINER functions
`is_admin()` and `increment_coupon_usage()` are internal helpers called only by RLS
policies and server-side logic. Clients (anon/authenticated) should never be able to
invoke them directly via /rest/v1/rpc. Revoking EXECUTE does not break RLS — Postgres
evaluates policy predicates as the superuser, not as the calling role.

### 3. Consolidate duplicate INSERT policies on orders
Two `WITH CHECK (true)` INSERT policies existed: `insert_orders_public` and
`orders_anon_insert`. Keeping one clearly-named policy; dropping the other duplicate.
The remaining policy is intentionally permissive because guest (unauthenticated) users
must be able to place orders — this is a deliberate business requirement for guest checkout.
*/

-- ─────────────────────────────────────────────
-- 1. Fix is_admin() — pin search_path, revoke public RPC access
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT COALESCE(
    (SELECT is_admin FROM public.profiles WHERE id = auth.uid()),
    false
  );
$$;

REVOKE EXECUTE ON FUNCTION public.is_admin() FROM anon, authenticated;

-- ─────────────────────────────────────────────
-- 2. Fix increment_coupon_usage() — pin search_path, revoke public RPC access
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.increment_coupon_usage(coupon_code text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  UPDATE public.coupons SET used_count = used_count + 1 WHERE code = coupon_code;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.increment_coupon_usage(text) FROM anon, authenticated;

-- ─────────────────────────────────────────────
-- 3. Remove duplicate INSERT policy on orders
-- ─────────────────────────────────────────────
-- Drop the older duplicate; keep orders_anon_insert which is named more clearly
DROP POLICY IF EXISTS "insert_orders_public" ON public.orders;

-- Ensure the canonical INSERT policy exists with a clear comment in mind:
-- Guest checkout requires anon users to be able to insert orders.
-- WITH CHECK (true) is intentional here.
DROP POLICY IF EXISTS "orders_anon_insert" ON public.orders;
CREATE POLICY "orders_anon_insert" ON public.orders
  FOR INSERT TO anon, authenticated
  WITH CHECK (true);
