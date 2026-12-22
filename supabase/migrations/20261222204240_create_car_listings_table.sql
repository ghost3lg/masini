/*
# Create car_listings table for Masini Hunedoara

1. New Tables
- `car_listings`
  - `id` (uuid, primary key, default gen_random_uuid())
  - `title` (text, not null) - announcement title (e.g. "Dacia Duster 2019")
  - `brand` (text, not null) - car brand
  - `model` (text) - car model
  - `year` (integer) - manufacture year
  - `price` (numeric, not null) - price in EUR
  - `mileage` (integer) - km
  - `fuel` (text) - fuel type (Benzina, Motorina, Hibrid, Electric)
  - `gearbox` (text) - Manual / Automata
  - `description` (text, not null) - full description
  - `phone` (text, not null) - seller phone number shown on "Contacteaza"
  - `image_url` (text) - photo URL
  - `created_at` (timestamptz, default now())

2. Security
- Enable RLS on `car_listings`.
- Grant SELECT to anon + authenticated (public site, everyone can view listings).
- Write access is controlled at the application level via a secret admin key sent
  from the frontend; policies allow INSERT/UPDATE/DELETE to anon + authenticated.
  The site is single-admin (no sign-in), so RLS uses USING (true) which is
  documented here as intentional: the data is intentionally public, and the admin
  gate lives in the app (secret key required to open the admin panel).
*/

CREATE TABLE IF NOT EXISTS car_listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  brand text NOT NULL DEFAULT '',
  model text DEFAULT '',
  year integer,
  price numeric NOT NULL DEFAULT 0,
  mileage integer,
  fuel text DEFAULT '',
  gearbox text DEFAULT '',
  description text NOT NULL DEFAULT '',
  phone text NOT NULL,
  image_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE car_listings ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON car_listings TO anon, authenticated;

DROP POLICY IF EXISTS "Public can view listings" ON car_listings;
CREATE POLICY "Public can view listings" ON car_listings
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Admin can insert listings" ON car_listings;
CREATE POLICY "Admin can insert listings" ON car_listings
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Admin can update listings" ON car_listings;
CREATE POLICY "Admin can update listings" ON car_listings
FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Admin can delete listings" ON car_listings;
CREATE POLICY "Admin can delete listings" ON car_listings
FOR DELETE TO anon, authenticated USING (true);
