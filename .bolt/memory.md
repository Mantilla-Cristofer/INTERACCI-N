# Project memory

## Product intent & audience

- E-commerce (tienda online) con dos líneas de productos: artesanías de cerámicas (p. ej. "Caballo azul", "Elefante cerámica") y marca de modelos 3D.
- Audiencia: compradores finales en Perú; envíos a Lima (local) y provincias.
- Flujo de pedido: el cliente envía nombre, DNI, teléfono, dirección, productos, totales y comprobante de pago por Yape.
- Panel de administración con acceso restringido a usuarios admin, ahora con gestión de la lista de administradoras autorizadas.

## Brand personality & voice

- Tono en español, cercano y claro, orientado a compradores locales (Perú).

## Visual design & UX direction

- Panel admin: secciones ordenadas (ventas, luego "Administradoras"); acciones destructivas (quitar acceso) piden confirmación; feedback en lenguaje cercano ("Conceder acceso", "Quitar acceso").
- Pendiente definir colores, tipografía y layout de la tienda.

## Decisions, constraints & rationale

- Stack: Vite + React.
- Backend: Supabase (Postgres) con migraciones versionadas (aplicadas); la base coincide con las migraciones.
- Tablas: `orders` (datos del cliente, productos, totales, comprobante Yape, tipo de envío Lima/provincia), `products` (11 productos seed), `admin_users` (acceso al panel, con fecha desde la que se tiene el rol).
- Storage: bucket público `product-images` (lectura pública; máx. 5 MB; JPG/PNG/WebP; solo admins suben/reemplazan/borran) y bucket `vouchers`.
- Seguridad: RLS en todas las tablas.
- Gestión de admins: `admin_users` por defecto solo permite a cada admin leer su propia fila; la gestión (listar/conceder/quitar) se hizo vía funciones SQL seguras (security definer) porque la política RLS no permitía listar otras filas. Reglas: solo una admin autorizada gestiona; no quitarse el acceso a sí misma; no dejar el panel sin ninguna admin.
- Para agregarse como admin, el usuario primero debe crear su cuenta desde "Registrar cuenta administradora" del panel (evita el error "invalid credentials").
- Nota del entorno: las verificaciones automáticas/build se cortan a los ~2 s; se valida el código por revisión directa.

## Open questions & assumptions

- Pendiente definir dirección visual/UX de la tienda.
- Sin confirmar: flujo de carga/actualización de productos por el admin y pruebas end-to-end de lectura/escritura desde la app.
- Suposición: Yape es el único método de pago soportado por ahora.
- Suposición: el flujo "registrar cuenta → conceder acceso desde la lista" es el proceso oficial para incorporar nuevas admins.