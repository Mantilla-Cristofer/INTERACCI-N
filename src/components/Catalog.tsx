import { useState } from 'react';
import ProductCard from '@/components/ProductCard';
import { PRODUCT_CATEGORIES } from '@/data/products';
import { useCart } from '@/hooks/useCart';
import type { Product } from '@/types';

export default function Catalog({ products }: { products: Product[] }) {
  const [activeCategory, setActiveCategory] = useState<(typeof PRODUCT_CATEGORIES)[number]>('Todas');
  const { addItem } = useCart();

  const visibleProducts =
    activeCategory === 'Todas' ? products : products.filter((product) => product.category === activeCategory);

  return (
    <section id="catalogo" className="scroll-mt-20 bg-linen-50 px-6 py-24 md:px-10 lg:py-32">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-clay-600">Colecciones</p>
            <h2 className="mt-4 text-4xl font-semibold sm:text-5xl">
              Piezas <span className="italic text-clay-600">con alma andina</span>
            </h2>
            <p className="mt-4 text-base leading-relaxed text-ink-700">
              Cada tejido sale del telar de nuestras artesanas en Cajamarca. Explora por categoría y
              elige la pieza que quieras llevar contigo.
            </p>
          </div>

          <div role="group" aria-label="Filtrar productos" className="flex flex-wrap gap-2">
            {PRODUCT_CATEGORIES.map((category) => {
              const active = category === activeCategory;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveCategory(category)}
                  className={`rounded-full border px-5 py-2 text-sm font-medium transition-all duration-300 ${
                    active
                      ? 'border-ink-900 bg-ink-900 text-white'
                      : 'border-linen-300 bg-white text-ink-700 hover:border-clay-500 hover:text-clay-600'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {visibleProducts.map((product) => (
            <ProductCard key={product.id} product={product} onAdd={addItem} />
          ))}
        </div>
      </div>
    </section>
  );
}
