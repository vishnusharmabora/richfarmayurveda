
/*
# Seed a second admin user

Creates an additional admin login for Rich Farm Auyurveda's admin panel, alongside
the existing admin@richfarmauyurveda.com account.
Credentials: admin2@richfarmauyurveda.com / SxbQWBZXamJK*6

Mirrors the pattern used in 20260615121004_rich_farm_seed_admin_user.sql.
*/

DO $$
DECLARE
  admin_id uuid;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'admin2@richfarmauyurveda.com') THEN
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
      'admin2@richfarmauyurveda.com',
      crypt('SxbQWBZXamJK*6', gen_salt('bf')),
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
      jsonb_build_object('sub', admin_id::text, 'email', 'admin2@richfarmauyurveda.com'),
      'email',
      admin_id::text,
      now(), now(), now()
    );

    INSERT INTO profiles (id, name, phone, email, is_admin)
    VALUES (admin_id, 'Admin 2', '', 'admin2@richfarmauyurveda.com', true);
  ELSE
    UPDATE profiles SET is_admin = true
    WHERE id = (SELECT id FROM auth.users WHERE email = 'admin2@richfarmauyurveda.com');
  END IF;
END $$;
