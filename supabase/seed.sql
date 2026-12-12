-- Local demo inventory. Stable keys keep a second seed from changing live bookings.
BEGIN;
SET LOCAL search_path = public, extensions;
SET LOCAL TIME ZONE 'Asia/Kolkata';

INSERT INTO auth.users (
  id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
  confirmation_token, recovery_token, email_change, email_change_token_new,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at
)
SELECT id::uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
       email, crypt(password, gen_salt('bf')), now(), '', '', '', '',
       '{"provider":"email","providers":["email"]}', jsonb_build_object('full_name', name), now(), now()
FROM (VALUES
  ('10000000-0000-4000-8000-000000000001', 'demo@example.com', 'Demo@1234', 'Ari Vale'),
  ('10000000-0000-4000-8000-000000000002', 'reviewer@example.com', 'Review@1234', 'Mira Lane')
) AS traveler(id, email, password, name)
ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (provider_id, user_id, identity_data, provider, created_at, updated_at)
SELECT id::text, id, jsonb_build_object('sub', id::text, 'email', email, 'email_verified', true),
       'email', now(), now()
FROM auth.users WHERE id IN ('10000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000002')
ON CONFLICT (provider_id, provider) DO NOTHING;

DO $$
DECLARE
  morning constant uuid := '20000000-0000-4000-8000-000000000001';
  afternoon constant uuid := '20000000-0000-4000-8000-000000000002';
  travel_day date := current_date + 14;
  occupied uuid;
BEGIN
  INSERT INTO flights (id, flight_no, origin, destination, departs_at, arrives_at, aircraft_type, base_price)
  VALUES
    (morning, 'SB-101', 'DEL', 'BOM', travel_day + time '09:10', travel_day + time '11:25', 'Airbus A320', 4500),
    (afternoon, 'SB-203', 'DEL', 'BOM', travel_day + time '15:40', travel_day + time '17:55', 'Airbus A320', 5250)
  ON CONFLICT (id) DO NOTHING;

  -- Two seats released for sale on the morning service, one already reserved.
  INSERT INTO seats (flight_id, seat_number, extra_fee)
  VALUES (morning, '12A', 0), (morning, '12B', 250)
  ON CONFLICT (flight_id, seat_number) DO NOTHING;

  IF NOT EXISTS (SELECT FROM seats WHERE flight_id = afternoon) THEN
    PERFORM generate_seat_map(afternoon);
  END IF;

  IF NOT EXISTS (SELECT FROM bookings WHERE pnr_code = 'SBDEMO') THEN
    SELECT id INTO STRICT occupied FROM seats WHERE flight_id = morning AND seat_number = '12A';
    PERFORM reserve_seat('10000000-0000-4000-8000-000000000002', morning, occupied,
      4500, 'SBDEMO', 'Mira Lane', 'TEST00001', 'Indian', date '1991-04-12');
  END IF;
END $$;
COMMIT;
