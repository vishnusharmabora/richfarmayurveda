
/*
# Rich Farm – Step 2: Admin function + policies + add missing columns + seed data

- Creates is_admin() helper using existing profiles.is_admin boolean column
- Adds admin-scoped RLS policies on products, orders, coupons, settings
- Adds missing columns: products.benefits, products.updated_at, orders.updated_at
- Seeds sample products and coupon
*/

ALTER TABLE profiles ADD COLUMN IF NOT EXISTS is_admin boolean NOT NULL DEFAULT false;

-- Admin helper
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

-- Add missing columns (idempotent)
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

-- Profiles admin policies
DROP POLICY IF EXISTS "profiles_admin_select" ON profiles;
CREATE POLICY "profiles_admin_select" ON profiles FOR SELECT
  TO authenticated USING (is_admin());

DROP POLICY IF EXISTS "profiles_admin_update" ON profiles;
CREATE POLICY "profiles_admin_update" ON profiles FOR UPDATE
  TO authenticated USING (is_admin()) WITH CHECK (is_admin());

-- Products admin CRUD
DROP POLICY IF EXISTS "products_admin_insert" ON products;
CREATE POLICY "products_admin_insert" ON products FOR INSERT
  TO authenticated WITH CHECK (is_admin());

DROP POLICY IF EXISTS "products_admin_update" ON products;
CREATE POLICY "products_admin_update" ON products FOR UPDATE
  TO authenticated USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "products_admin_delete" ON products;
CREATE POLICY "products_admin_delete" ON products FOR DELETE
  TO authenticated USING (is_admin());

-- Orders admin
DROP POLICY IF EXISTS "orders_admin_select" ON orders;
CREATE POLICY "orders_admin_select" ON orders FOR SELECT
  TO authenticated USING (is_admin());

DROP POLICY IF EXISTS "orders_admin_update" ON orders;
CREATE POLICY "orders_admin_update" ON orders FOR UPDATE
  TO authenticated USING (is_admin()) WITH CHECK (is_admin());

-- Coupons admin CRUD
DROP POLICY IF EXISTS "coupons_admin_insert" ON coupons;
CREATE POLICY "coupons_admin_insert" ON coupons FOR INSERT
  TO authenticated WITH CHECK (is_admin());

DROP POLICY IF EXISTS "coupons_admin_update" ON coupons;
CREATE POLICY "coupons_admin_update" ON coupons FOR UPDATE
  TO authenticated USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "coupons_admin_delete" ON coupons;
CREATE POLICY "coupons_admin_delete" ON coupons FOR DELETE
  TO authenticated USING (is_admin());

-- Settings admin
DROP POLICY IF EXISTS "settings_admin_update" ON settings;
CREATE POLICY "settings_admin_update" ON settings FOR UPDATE
  TO authenticated USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "settings_admin_insert" ON settings;
CREATE POLICY "settings_admin_insert" ON settings FOR INSERT
  TO authenticated WITH CHECK (is_admin());

-- Seed settings (handle id-based primary key)
INSERT INTO settings (key, value) VALUES
  ('store_name', 'Rich Farm Auyurveda'),
  ('upi_id', 'richfarmauyurveda@upi'),
  ('upi_qr_url', ''),
  ('free_delivery_min', '499')
ON CONFLICT (key) DO NOTHING;

-- Seed sample products
INSERT INTO products (name_en, name_hi, description_en, description_hi, category, price, mrp, stock, images, benefits, is_active)
VALUES
  (
    'Triphala Churna',
    'त्रिफला चूर्ण',
    'A classic Ayurvedic blend of three fruits – Amla, Bibhitaki, and Haritaki – to support digestion and detoxification.',
    'तीन फलों – आंवला, बहेड़ा और हरड़ – का क्लासिक आयुर्वेदिक मिश्रण जो पाचन और विषहरण को सहायता करता है।',
    'digestive',
    299, 399, 50,
    ARRAY['https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=600'],
    ARRAY['Improves digestion','Detoxifies body','Rich in Vitamin C','Boosts immunity'],
    true
  ),
  (
    'Ashwagandha Capsules',
    'अश्वगंधा कैप्सूल',
    'Pure Ashwagandha root extract capsules to reduce stress, improve energy and support overall vitality.',
    'तनाव कम करने, ऊर्जा बढ़ाने और समग्र जीवन शक्ति को सहायता करने के लिए शुद्ध अश्वगंधा मूल अर्क कैप्सूल।',
    'wellness',
    449, 599, 80,
    ARRAY['https://images.pexels.com/photos/3683074/pexels-photo-3683074.jpeg?auto=compress&cs=tinysrgb&w=600'],
    ARRAY['Reduces stress & anxiety','Boosts stamina','Improves sleep quality','Enhances muscle strength'],
    true
  ),
  (
    'Neem Tulsi Face Wash',
    'नीम तुलसी फेस वाश',
    'Herbal face wash with Neem and Tulsi extracts for deep cleansing, preventing acne and giving glowing skin.',
    'गहरी सफाई, मुंहासे रोकने और चमकती त्वचा के लिए नीम और तुलसी अर्क के साथ हर्बल फेस वाश।',
    'skin',
    199, 249, 120,
    ARRAY['https://images.pexels.com/photos/4041392/pexels-photo-4041392.jpeg?auto=compress&cs=tinysrgb&w=600'],
    ARRAY['Deep cleansing','Fights acne & pimples','Natural glow','Anti-bacterial'],
    true
  ),
  (
    'Brahmi Hair Oil',
    'ब्राह्मी हेयर ऑयल',
    'Traditional Brahmi-infused hair oil to nourish scalp, strengthen hair roots and prevent premature greying.',
    'खोपड़ी को पोषण देने, बालों की जड़ों को मजबूत करने और समय से पहले सफेद होने से रोकने के लिए पारंपरिक ब्राह्मी युक्त हेयर ऑयल।',
    'hair',
    349, 449, 60,
    ARRAY['https://images.pexels.com/photos/3997373/pexels-photo-3997373.jpeg?auto=compress&cs=tinysrgb&w=600'],
    ARRAY['Nourishes scalp','Prevents hair fall','Reduces greying','Adds shine & volume'],
    true
  ),
  (
    'Chyawanprash',
    'च्यवनप्राश',
    'Time-tested Ayurvedic immunity booster with 40+ herbs. Ideal for all ages to build strength and vitality.',
    '40+ जड़ी-बूटियों के साथ समय-परीक्षित आयुर्वेदिक प्रतिरक्षा बूस्टर। ताकत और जीवन शक्ति बनाने के लिए सभी उम्र के लिए आदर्श।',
    'immunity',
    599, 799, 40,
    ARRAY['https://images.pexels.com/photos/1340116/pexels-photo-1340116.jpeg?auto=compress&cs=tinysrgb&w=600'],
    ARRAY['Boosts immunity','Rich in antioxidants','Improves lung health','Enhances memory'],
    true
  ),
  (
    'Turmeric Latte Mix',
    'हल्दी लट्टे मिक्स',
    'Golden milk mix with organic turmeric, black pepper and warming spices. Anti-inflammatory and delicious.',
    'ऑर्गेनिक हल्दी, काली मिर्च और गर्म मसालों के साथ गोल्डन मिल्क मिक्स। सूजन-रोधी और स्वादिष्ट।',
    'wellness',
    249, 299, 90,
    ARRAY['https://images.pexels.com/photos/4198018/pexels-photo-4198018.jpeg?auto=compress&cs=tinysrgb&w=600'],
    ARRAY['Anti-inflammatory','Joint pain relief','Improves digestion','Boosts immunity'],
    true
  ),
  (
    'Shatavari Powder',
    'शतावरी पाउडर',
    'Shatavari root powder known for hormonal balance, reproductive health and boosting vitality in women.',
    'शतावरी मूल पाउडर हार्मोनल संतुलन, प्रजनन स्वास्थ्य और महिलाओं में जीवन शक्ति बढ़ाने के लिए जाना जाता है।',
    'wellness',
    399, 499, 35,
    ARRAY['https://images.pexels.com/photos/4021983/pexels-photo-4021983.jpeg?auto=compress&cs=tinysrgb&w=600'],
    ARRAY['Hormonal balance','Reproductive health','Boosts energy','Anti-aging'],
    true
  ),
  (
    'Noni Juice',
    'नोनी जूस',
    'Pure Noni fruit juice rich in antioxidants, vitamins and minerals for overall health and energy.',
    'समग्र स्वास्थ्य और ऊर्जा के लिए एंटीऑक्सिडेंट, विटामिन और खनिजों से भरपूर शुद्ध नोनी फल का रस।',
    'immunity',
    499, 649, 55,
    ARRAY['https://images.pexels.com/photos/1346347/pexels-photo-1346347.jpeg?auto=compress&cs=tinysrgb&w=600'],
    ARRAY['Rich in antioxidants','Energy booster','Supports joint health','Detoxifies'],
    true
  )
ON CONFLICT DO NOTHING;

-- Seed sample coupon
INSERT INTO coupons (code, type, value, min_order, expiry_date, usage_limit, used_count, is_active)
VALUES ('AYUR15', 'percentage', 15, 299, '2027-12-31', 1000, 0, true)
ON CONFLICT (code) DO NOTHING;
