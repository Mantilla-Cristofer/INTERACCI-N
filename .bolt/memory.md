# Project memory

## Product intent & audience

- E-commerce (tienda online) con dos líneas de productos: artesanías de cerámica (p. ej. "Caballo azul", "Elefante cerámica") y marca de modelos 3D.
- Audiencia: compradores finales en Perú; envíos a Lima (local) y provincias.
- Flujo de pedido: el cliente envía nombre, DNI, teléfono, dirección, productos, totales y comprobante de pago por Yape.
- Incluye panel de administración con acceso restringido a usuarios admin.

## Brand personality & voice

- Tono en español, cercano y claro, orientado a compradores locales (Perú).

## Visual design & UX direction

- (Aún sin preferencias estéticas explícitas inferidas; pendiente definir colores, tipografía, layout.)

## Decisions, constraints & rationale

- Stack: Vite + React.
- Backend: Supabase (Postgres) con migraciones versionadas (5 migraciones, todas aplicadas).
- Tablas: `orders` (datos del cliente, productos, totales, comprobante Yape, tipo de envío Lima/provincia), `products` (11 productos seed), `admin_users` (acceso al panel admin).
- Storage: bucket público `product-images` (solo lectura pública; máx. 5 MB; JPG/PNG/WebP; solo admins pueden subir/reemplazar/borrar) y bucket `vouchers` para comprobantes de pago.
- Seguridad: RLS activado en todas las tablas con políticas y permisos correspondientes.
- La base de datos ya coincide con las migraciones del proyecto; no se requieren cambios estructurales.

## Open questions & assumptions

- Pendiente definir dirección visual/UX de la app.
- Sin confirmar: flujo de carga/actualización de productos por parte del admin y pruebas end-to-end de lectura/escritura desde la app.
- Suposición: Yape es el único método de pago soportado por ahora.