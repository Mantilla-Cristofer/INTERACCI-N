import { useEffect, useState } from 'react';
import { Flower2, Menu, ShieldCheck, ShoppingBag, X } from 'lucide-react';

interface HeaderProps {
  itemCount: number;
  onOpenCart: () => void;
  forceSolid: boolean;
}

const NAV_LINKS = [
  { href: '#inicio', label: 'Inicio' },
  { href: '#catalogo', label: 'Colecciones' },
  { href: '#artesana', label: 'Artesana' },
  { href: '#contacto', label: 'Contacto' },
];

export default function Header({ itemCount, onOpenCart, forceSolid }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const solid = forceSolid || scrolled || menuOpen;
  const textColor = solid ? 'text-ink-900' : 'text-white';

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
        solid
          ? 'bg-linen-50/95 shadow-[0_1px_0_rgba(28,25,23,0.08)] backdrop-blur-md'
          : 'bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 md:px-10">
        <a href="#inicio" className={`group flex items-center gap-3 transition-colors duration-500 ${textColor}`}>
          <span
            className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors duration-500 ${
              solid ? 'bg-clay-500 text-white' : 'bg-white/15 text-clay-50 ring-1 ring-white/30'
            }`}
          >
            <Flower2 className="h-5 w-5 transition-transform duration-700 group-hover:rotate-90" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-3xl font-semibold italic">Artesanías</span>
            <span className="font-display text-xl tracking-wide">Rosa Tasilla</span>
          </span>
        </a>

        <nav className={`hidden items-center gap-8 text-sm font-medium lg:flex ${textColor}`}>
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-2 transition-opacity hover:opacity-70 after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300 hover:after:scale-x-100"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Abrir carrito, ${itemCount} ${itemCount === 1 ? 'pieza' : 'piezas'}`}
            className={`relative flex h-11 w-11 items-center justify-center rounded-full transition-colors duration-500 hover:bg-clay-50/20 ${textColor}`}
          >
            <ShoppingBag className="h-5 w-5" />
            {itemCount > 0 && (
              <span
                key={itemCount}
                className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 animate-badge-pop items-center justify-center rounded-full bg-clay-500 px-1 text-[11px] font-semibold text-white"
              >
                {itemCount}
              </span>
            )}
          </button>

          <a
            href="#/admin"
            className={`hidden items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5 md:inline-flex ${
              solid ? 'border-linen-300 text-ink-900 hover:border-clay-500' : 'border-white/40 text-white hover:bg-white/10'
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
            Panel de dueña
          </a>

          <a
            href="#catalogo"
            className={`hidden rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5 md:inline-flex ${
              solid
                ? 'bg-clay-500 text-white hover:bg-clay-600'
                : 'bg-white text-ink-900 hover:bg-clay-50'
            }`}
          >
            Comprar ahora
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={menuOpen}
            className={`flex h-11 w-11 items-center justify-center rounded-full lg:hidden ${textColor}`}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <div
        className={`overflow-hidden bg-linen-50 transition-[max-height] duration-500 lg:hidden ${
          menuOpen ? 'max-h-96 border-t border-linen-300' : 'max-h-0'
        }`}
      >
        <nav className="flex flex-col px-6 py-4 text-base font-medium text-ink-900">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="border-b border-linen-200 py-3.5 transition-colors hover:text-clay-600"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
