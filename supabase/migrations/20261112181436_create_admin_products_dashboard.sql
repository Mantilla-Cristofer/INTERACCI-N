/*
# Create admin product catalog and sales dashboard access

1. New Tables
- `products`: public catalog records managed by the store owner, including name, descriptions, category, price, image, status, and visibility.
- `admin_users`: private allowlist of authenticated users who may manage products and view customer orders.

2. Modified Tables
- `orders`: grants authenticated administrators read access for dashboard sales reporting. Existing anonymous insert access remains unchanged.

3. Security
- Products are publicly readable, but insert, update, and delete are restricted to authenticated users listed in `admin_users`.
- Admin membership is private and can only be read for the current user.
- A one-time `claim_admin_access` function lets the first authenticated owner account claim the empty admin list; later calls are rejected.
- Customer orders remain hidden from visitors and become readable only to administrators.

4. Important Notes
- The first owner creates an account from the private dashboard and claims the initial administrator spot.
- Product prices and sales data are protected by database policies, not only by the interface.
- Seed records use stable product ids and are inserted only when missing, preserving later edits.
*/

CREATE TABLE IF NOT EXISTS products (
  id text PRIMARY KEY,
  name text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 120),
  description text NOT NULL CHECK (char_length(description) BETWEEN 2 AND 500),
  story text NOT NULL CHECK (char_length(story) BETWEEN 2 AND 1200),
  price numeric(10,2) NOT NULL CHECK (price > 0),
  category text NOT NULL CHECK (category IN ('Tejidos a Mano', 'Accesorios', 'Decoraciones', 'Cerámicas')),
  image text NOT NULL,
  status text NOT NULL CHECK (char_length(status) BETWEEN 2 AND 80),
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON products TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON products TO authenticated;
GRANT SELECT ON admin_users TO authenticated;
GRANT SELECT ON orders TO authenticated;

DROP POLICY IF EXISTS "public_read_active_products" ON products;
CREATE POLICY "public_read_active_products" ON products FOR SELECT
TO anon, authenticated USING (active = true OR EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()));

DROP POLICY IF EXISTS "admins_insert_products" ON products;
CREATE POLICY "admins_insert_products" ON products FOR INSERT
TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()));

DROP POLICY IF EXISTS "admins_update_products" ON products;
CREATE POLICY "admins_update_products" ON products FOR UPDATE
TO authenticated USING (EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()))
WITH CHECK (EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()));

DROP POLICY IF EXISTS "admins_delete_products" ON products;
CREATE POLICY "admins_delete_products" ON products FOR DELETE
TO authenticated USING (EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()));

DROP POLICY IF EXISTS "admins_read_self" ON admin_users;
CREATE POLICY "admins_read_self" ON admin_users FOR SELECT
TO authenticated USING (user_id = auth.uid());

DROP POLICY IF EXISTS "admins_read_orders" ON orders;
CREATE POLICY "admins_read_orders" ON orders FOR SELECT
TO authenticated USING (EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()));

CREATE OR REPLACE FUNCTION claim_admin_access()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  caller uuid := auth.uid();
BEGIN
  IF caller IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF EXISTS (SELECT 1 FROM admin_users WHERE user_id = caller) THEN
    RETURN true;
  END IF;

  IF EXISTS (SELECT 1 FROM admin_users) THEN
    RAISE EXCEPTION 'Admin access is already assigned';
  END IF;

  INSERT INTO admin_users (user_id) VALUES (caller);
  RETURN true;
END;
$$;

REVOKE EXECUTE ON FUNCTION claim_admin_access() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION claim_admin_access() TO authenticated;

INSERT INTO products (id, name, description, story, price, category, image, status)
VALUES
('centro-de-mesa', 'Centro de mesa', 'Tejido de lana con motivos andinos en tonos tierra para dar calidez a tu comedor.', 'Cada centro de mesa nace de una trama de lana que se va formando punto a punto, siguiendo los motivos geométricos que las tejedoras de Cajamarca aprendieron de sus abuelas. Es una pieza pensada para reunir a la familia alrededor de la mesa.', 45, 'Tejidos a Mano', '/img/mesa.jpm.jpg', 'Hecho a mano'),
('cojines', 'Cojines', 'Cojines de lana con bordados tradicionales inspirados en los telares de Cajamarca.', 'Los cuadrados de colores se tejen por separado y luego se unen a mano en capas concéntricas de amarillos, marrones y blancos. El resultado es un cojín que abriga el sofá y cuenta la historia de los atardeceres andinos.', 20, 'Tejidos a Mano', '/img/tejidito01.jpm.jpg', 'Nuevo'),
('poncho-tradicional-andino', 'Poncho Tradicional Andino', 'Poncho de lana con diseños geométricos. Abrigado, liviano y atemporal.', 'El poncho es la prenda que acompaña al campesino en las madrugadas frías de la sierra. Rosa lo teje con lana de oveja, cuidando que cada franja de color mantenga la proporción tradicional que identifica a la región.', 30, 'Tejidos a Mano', '/img/tejid02.jpm.jpg', 'Más vendido'),
('sombrero-tradicional-andino', 'Sombrero Tradicional Andino', 'Sombrero de lana tejido a mano con cinta tradicional y forma clásica.', 'Tejido en una sola pieza y rematado con una cinta de colores, este sombrero protege del sol de la montaña y acompaña los días de feria. Cada uno toma varias horas de trabajo paciente.', 20, 'Accesorios', '/img/tejido03.jpm.jpg', 'Hecho a mano'),
('vincha-tradicional-andina', 'Vincha Tradicional Andina', 'Vincha tejida en colores vivos, perfecta para el día a día o para las fiestas.', 'La vincha sujeta el cabello de las mujeres andinas desde hace generaciones. Esta versión mantiene los colores vivos de las fiestas patronales y se adapta cómodamente a cualquier peinado.', 12, 'Accesorios', '/img/vinchas.jpm.jpg', 'Más vendido'),
('llaveros', 'Llaveros de colores', 'Llaveros tejidos en lana, disponibles en distintos colores para regalar o coleccionar.', 'Pequeños y resistentes, los llaveros se tejen con sobrantes de lana de otras piezas, así que cada color tiene su propia historia. Son el detalle perfecto para llevar un trozo de Cajamarca en el bolsillo.', 6, 'Accesorios', '/img/llaveros.jpm.jpg', 'Nuevo'),
('billeteras-de-mano', 'Billeteras de mano', 'Billeteras tejidas a mano con cierre práctico y acabados resistentes.', 'Tejidas con puntos apretados para resistir el uso diario, estas billeteras combinan la práctica de un accesorio moderno con la textura de la lana tradicional. Cada una tiene un acabado único.', 10, 'Accesorios', '/img/billeteras.jpm.jpg', 'Hecho a mano'),
('tejido-a-mano-de-llama', 'Tejido a mano de llama', 'Prenda de fibra de llama, suave y cálida, tejida en telar tradicional.', 'La fibra de llama es más fina y cálida que la lana común. Se hila y se teje en telar tradicional con tintes naturales, creando una pieza suave al tacto que dura muchos años.', 25, 'Tejidos a Mano', '/img/tejido_llama.jpm.jpg', 'Edición limitada'),
('mascaras-para-carnavales', 'Máscaras para Carnavales', 'Máscaras pintadas a mano con motivos festivos de los carnavales cajamarquinos.', 'Durante los carnavales, las máscaras transforman a quien las lleva en parte de la fiesta. Cada una se pinta a mano con rasgos y colores que recuerdan las danzas y los personajes de la celebración.', 20, 'Accesorios', '/img/mascaras.jpm.jpg', 'Temporada')
ON CONFLICT (id) DO NOTHING;
