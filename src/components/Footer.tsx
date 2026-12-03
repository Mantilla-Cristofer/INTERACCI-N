import { Flower2, MessageCircle, MapPin } from 'lucide-react';
import { WHATSAPP_NUMBER, YAPE_NUMBER } from '@/data/business';

const SHOP_LINKS = [
  { href: '#inicio', label: 'Inicio' },
  { href: '#catalogo', label: 'Colecciones' },
  { href: '#propuesta', label: 'Nuestra propuesta' },
  { href: '#artesana', label: 'La artesana' },
  { href: '#testimonios', label: 'Testimonios' },
];

const LEGAL_LINKS = [
  { href: '#', label: 'Términos y condiciones' },
  { href: '#', label: 'Política de privacidad' },
  { href: '#', label: 'Libro de reclamaciones' },
];

export default function Footer() {
  return (
    <footer id="contacto" className="scroll-mt-20 bg-linen-100 px-6 pb-10 pt-20 md:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-12 border-b border-linen-300 pb-14 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <a href="#inicio" className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-clay-500 text-white">
                <Flower2 className="h-5 w-5" />
              </span>
              <span className="flex flex-col leading-none">
                <span className="font-display text-2xl font-semibold italic">Artesanías</span>
                <span className="font-display text-lg tracking-wide">Rosa Tasilla</span>
              </span>
            </a>
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-ink-700">
              Tejidos tradicionales de Cajamarca hechos a mano, con comercio justo y una historia en cada pieza.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-widest text-ink-900">Explora</h3>
            <ul className="mt-5 space-y-3 text-sm text-ink-700">
              {SHOP_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="transition-colors hover:text-clay-600">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-widest text-ink-900">Contacto</h3>
            <ul className="mt-5 space-y-4 text-sm text-ink-700">
              <li>
                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 transition-colors hover:text-clay-600"
                >
                  <MessageCircle className="h-4 w-4 text-clay-600" />
                  +51 {YAPE_NUMBER}
                </a>
              </li>
              <li className="inline-flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 flex-none text-clay-600" />
                <span>Cajamarca, Perú</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-widest text-ink-900">Legal</h3>
            <ul className="mt-5 space-y-3 text-sm text-ink-700">
              {LEGAL_LINKS.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="transition-colors hover:text-clay-600">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-4 pt-8 text-xs leading-relaxed text-ink-500 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Artesanías Rosa Tasilla. Todos los derechos reservados.</p>
          <p className="max-w-2xl md:text-right">
            Los productos son artesanías únicas; los colores y diseños pueden variar ligeramente entre piezas, lo que
            garantiza su carácter hecho a mano.
          </p>
        </div>
      </div>
    </footer>
  );
}
