/*
# Add ceramic products and owner-managed product images

1. New products
- Adds the public ceramic products Caballo azul and Elefante cerámica.
- Their catalog prices are S/ 30.00 and S/ 50.00.
- Both products use the supplied images and are active in the public catalog.

2. Storage
- Creates or updates the public product-images bucket for storefront product images.
- Limits uploads to JPG, PNG, and WebP images up to 5 MB.
- Public visitors may read product images so catalog cards can display them.
- Only authenticated users listed in admin_users may upload, replace, or remove images.
- Uploaded objects must live inside the uploading administrator's folder.

3. Security
- Storage policies are separated by SELECT, INSERT, UPDATE, and DELETE.
- Product image writes require an authenticated administrator and an allowed image type.
- The existing product row policies remain unchanged.

4. Important notes
- Existing images and products are preserved.
- The migration is safe to run again: product inserts use stable ids and storage settings are upserted.
*/

INSERT INTO products (id, name, description, story, price, category, image, status, active)
VALUES
  ('caballo-azul', 'Caballo azul', 'Figura de cerámica pintada a mano en azul intenso, con detalles coloridos y acabado brillante.', 'Cada pincelada de este caballo cerámico se aplica a mano para darle una expresión alegre y un acabado único. Es una pieza decorativa que lleva color y tradición artesanal a cualquier espacio.', 30.00, 'Cerámicas', '/img/caballo_azul.jpm.jpg', 'Hecho a mano', true),
  ('elefante-ceramica', 'Elefante cerámica', 'Elefante decorativo de cerámica en tono claro, adornado con flores y detalles cuidadosamente pintados.', 'Esta figura reúne la delicadeza de la cerámica con un arreglo de pequeños detalles decorativos. Su presencia transmite calma y convierte una repisa o mesa en un rincón especial.', 50.00, 'Cerámicas', '/img/elefante_ceramica.jpm.jpg', 'Hecho a mano', true)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  story = EXCLUDED.story,
  price = EXCLUDED.price,
  category = EXCLUDED.category,
  image = EXCLUDED.image,
  status = EXCLUDED.status,
  active = true,
  updated_at = now();

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('product-images', 'product-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

DROP POLICY IF EXISTS "public_read_product_images" ON storage.objects;
CREATE POLICY "public_read_product_images"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'product-images');

DROP POLICY IF EXISTS "admins_upload_product_images" ON storage.objects;
CREATE POLICY "admins_upload_product_images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'product-images'
  AND (storage.foldername(name))[1] = auth.uid()::text
  AND lower(storage.extension(name)) IN ('jpg', 'jpeg', 'png', 'webp')
  AND lower(COALESCE(metadata->>'mimetype', '')) IN ('image/jpeg', 'image/png', 'image/webp')
  AND EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid())
);

DROP POLICY IF EXISTS "admins_update_product_images" ON storage.objects;
CREATE POLICY "admins_update_product_images"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'product-images'
  AND (storage.foldername(name))[1] = auth.uid()::text
  AND EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid())
)
WITH CHECK (
  bucket_id = 'product-images'
  AND (storage.foldername(name))[1] = auth.uid()::text
  AND lower(storage.extension(name)) IN ('jpg', 'jpeg', 'png', 'webp')
  AND lower(COALESCE(metadata->>'mimetype', '')) IN ('image/jpeg', 'image/png', 'image/webp')
  AND EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid())
);

DROP POLICY IF EXISTS "admins_delete_product_images" ON storage.objects;
CREATE POLICY "admins_delete_product_images"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'product-images'
  AND (storage.foldername(name))[1] = auth.uid()::text
  AND EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid())
);
