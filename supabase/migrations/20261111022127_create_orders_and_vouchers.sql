/*
# Create orders table and private vouchers bucket

1. New Tables
- `orders`: one row per purchase submitted from the checkout form.
  - `id` (uuid, primary key)
  - `customer_name`, `customer_dni`, `customer_phone`, `customer_address`, `customer_reference`
  - `items` (jsonb): list of products bought with quantity and price
  - `total_soles` (numeric): total in Peruvian soles
  - `voucher_path` (text, optional): path of the uploaded Yape screenshot
  - `created_at` (timestamp)

2. Storage
- Private bucket `vouchers` for Yape payment screenshots (max 5 MB, images only).

3. Security
- RLS enabled on `orders`. Visitors (anon) may only INSERT orders, never read them,
  so customer data (DNI, address) is not exposed to other visitors.
- Storage: visitors may upload files to the `vouchers` bucket only. No read or delete access.

4. Notes
- Table and bucket are created idempotently and can be re-applied safely.
*/

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL CHECK (char_length(customer_name) BETWEEN 2 AND 120),
  customer_dni text NOT NULL CHECK (customer_dni ~ '^[0-9]{8}$'),
  customer_phone text NOT NULL CHECK (char_length(customer_phone) BETWEEN 6 AND 20),
  customer_address text NOT NULL CHECK (char_length(customer_address) BETWEEN 5 AND 300),
  customer_reference text CHECK (customer_reference IS NULL OR char_length(customer_reference) <= 300),
  items jsonb NOT NULL CHECK (jsonb_typeof(items) = 'array' AND jsonb_array_length(items) > 0),
  total_soles numeric(10,2) NOT NULL CHECK (total_soles > 0),
  voucher_path text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

GRANT INSERT ON orders TO anon, authenticated;

DROP POLICY IF EXISTS "anon_insert_orders" ON orders;
CREATE POLICY "anon_insert_orders" ON orders FOR INSERT
TO anon, authenticated WITH CHECK (true);

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('vouchers', 'vouchers', false, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO UPDATE
SET public = false,
    file_size_limit = 5242880,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

DROP POLICY IF EXISTS "anon_upload_vouchers" ON storage.objects;
CREATE POLICY "anon_upload_vouchers" ON storage.objects FOR INSERT
TO anon, authenticated WITH CHECK (bucket_id = 'vouchers');
