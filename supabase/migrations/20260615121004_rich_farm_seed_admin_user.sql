
/*
# Seed Admin User

Creates a default admin user for Rich Farm Auyurveda admin panel.
Credentials: admin@richfarmauyurveda.com / Admin@1234
*/

DO $$
DECLARE
  admin_id uuid;
BEGIN
  -- Only insert if not already present
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'admin@richfarmauyurveda.com') THEN
    admin_id := gen_random_uuid();
    INSERT INTO auth.users (
      id, instance_id, email, encrypted_password,
      email_confirmed_at, created_at, updated_at,
      raw_app_meta_data, raw_user_meta_data, aud, role,
      confirmation_token, recovery_token, email_change_token_new, email_change,
      phone_change, phone_change_token, email_change_token_current, reauthentication_token
    ) VALUES (
      admin_id,
      '00000000-0000-0000-0000-000000000000',
      'admin@richfarmauyurveda.com',
      crypt('Admin@1234', gen_salt('bf')),
      now(), now(), now(),
      '{"provider":"email","providers":["email"]}',
      '{}',
      'authenticated',
      'authenticated',
      '', '', '', '', '', '', '', ''
    );

    INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at)
    VALUES (
      gen_random_uuid(),
      admin_id,
      jsonb_build_object('sub', admin_id::text, 'email', 'admin@richfarmauyurveda.com'),
      'email',
      admin_id::text,
      now(), now(), now()
    );

    INSERT INTO profiles (id, name, phone, email, is_admin)
    VALUES (admin_id, 'Admin', '9876543210', 'admin@richfarmauyurveda.com', true);
  ELSE
    -- Just ensure is_admin = true if user exists
    UPDATE profiles SET is_admin = true
    WHERE id = (SELECT id FROM auth.users WHERE email = 'admin@richfarmauyurveda.com');
  END IF;
END $$;
