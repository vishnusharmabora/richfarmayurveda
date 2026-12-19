/*
# Fix: missing profiles.is_admin column

Every migration after step1_core_tables references profiles.is_admin (a boolean),
but step1 only created profiles.role (text). This means CREATE FUNCTION is_admin()
failed at creation time, and every migration from step2 onward never applied:
no admin policies, no is_admin() function, no seeded admin user, no seeded products.

This migration adds the missing column, then re-applies (idempotently) everything
that depended on it, in original order. Safe to run even if some of it partially
applied, since all statements use IF NOT EXISTS / CREATE OR REPLACE / DROP ... IF EXISTS
/ ON CONFLICT DO NOTHING.
*/

-- ─────────────────────────────────────────────
-- 0. The actual missing piece
-- ─────────────────────────────────────────────
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS is_admin boolean NOT NULL DEFAULT false;

-- ─────────────────────────────────────────────
-- 1. step2_admin_policies_seed.sql
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT COALESCE(
    (SELECT is_admin FROM profiles WHERE id = auth.uid()),
    false
  );
$$;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name='products' AND column_name='benefits'
  ) THEN
    ALTER TABLE products ADD COLUMN benefits text[] NOT NULL DEFAULT '{}';
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name='products' AND column_name='updated_at'
  ) THEN
    ALTER TABLE products ADD COLUMN updated_at timestamptz DEFAULT now();
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name='orders' AND column_name='updated_at'
  ) THEN
    ALTER TABLE orders ADD COLUMN updated_at timestamptz DEFAULT now();
  END IF;
END $$;

DROP POLICY IF EXISTS "profiles_admin_select" ON profiles;
CREATE POLICY "profiles_admin_select" ON profiles FOR SELECT
  TO authenticated USING (is_admin());

DROP POLICY IF EXISTS "profiles_admin_update" ON profiles;
CREATE POLICY "profiles_admin_update" ON profiles FOR UPDATE
  TO authenticated USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "products_admin_insert" ON products;
CREATE POLICY "products_admin_insert" ON products FOR INSERT
  TO authenticated WITH CHECK (is_admin());

DROP POLICY IF EXISTS "products_admin_update" ON products;
CREATE POLICY "products_admin_update" ON products FOR UPDATE
  TO authenticated USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "products_admin_delete" ON products;
CREATE POLICY "products_admin_delete" ON products FOR DELETE
  TO authenticated USING (is_admin());

DROP POLICY IF EXISTS "orders_admin_select" ON orders;
CREATE POLICY "orders_admin_select" ON orders FOR SELECT
  TO authenticated USING (is_admin());

DROP POLICY IF EXISTS "orders_admin_update" ON orders;
CREATE POLICY "orders_admin_update" ON orders FOR UPDATE
  TO authenticated USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "coupons_admin_insert" ON coupons;
CREATE POLICY "coupons_admin_insert" ON coupons FOR INSERT
  TO authenticated WITH CHECK (is_admin());

DROP POLICY IF EXISTS "coupons_admin_update" ON coupons;
CREATE POLICY "coupons_admin_update" ON coupons FOR UPDATE
  TO authenticated USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "coupons_admin_delete" ON coupons;
CREATE POLICY "coupons_admin_delete" ON coupons FOR DELETE
  TO authenticated USING (is_admin());

DROP POLICY IF EXISTS "settings_admin_update" ON settings;
CREATE POLICY "settings_admin_update" ON settings FOR UPDATE
  TO authenticated USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "settings_admin_insert" ON settings;
CREATE POLICY "settings_admin_insert" ON settings FOR INSERT
  TO authenticated WITH CHECK (is_admin());

INSERT INTO settings (key, value) VALUES
  ('store_name', 'Rich Farm Auyurveda'),
  ('upi_id', 'richfarmauyurveda@upi'),
  ('upi_qr_url', ''),
  ('free_delivery_min', '499')
ON CONFLICT (key) DO NOTHING;

-- NOTE: sample product seed intentionally omitted here — you said you don't
-- want the placeholder demo products. Add real products via the admin panel
-- once your admin login works.

INSERT INTO coupons (code, type, value, min_order, expiry_date, usage_limit, used_count, is_active)
VALUES ('AYUR15', 'percentage', 15, 299, '2027-12-31', 1000, 0, true)
ON CONFLICT (code) DO NOTHING;

-- ─────────────────────────────────────────────
-- 2. security_hardening.sql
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

DROP POLICY IF EXISTS "insert_orders_public" ON public.orders;
DROP POLICY IF EXISTS "orders_anon_insert" ON public.orders;
CREATE POLICY "orders_anon_insert" ON public.orders
  FOR INSERT TO anon, authenticated
  WITH CHECK (true);

-- ─────────────────────────────────────────────
-- 3. security_hardening_v2.sql
-- ─────────────────────────────────────────────
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.increment_coupon_usage(text) FROM PUBLIC;

DROP POLICY IF EXISTS "orders_anon_insert" ON public.orders;
DROP POLICY IF EXISTS "insert_orders_public" ON public.orders;

CREATE POLICY "orders_anon_insert" ON public.orders
  FOR INSERT TO anon
  WITH CHECK (user_id IS NULL);

DROP POLICY IF EXISTS "orders_auth_insert" ON public.orders;
CREATE POLICY "orders_auth_insert" ON public.orders
  FOR INSERT TO authenticated
  WITH CHECK (user_id IS NULL OR auth.uid() = user_id);

-- ─────────────────────────────────────────────
-- 4. fix_is_admin_execute_grant.sql
-- ─────────────────────────────────────────────
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;
