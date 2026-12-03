import { useEffect, useState } from 'react';
import { Check, Plus } from 'lucide-react';
import ProductImage from '@/components/ProductImage';
import { formatSoles } from '@/lib/format';
import type { Product } from '@/types';

interface ProductCardProps {
  product: Product;
  onAdd: (product: Product) => void;
}

export default function ProductCard({ product, onAdd }: ProductCardProps) {
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!added) return;
    const timer = window.setTimeout(() => setAdded(false), 1600);
    return () => window.clearTimeout(timer);
  }, [added]);

  const handleAdd = () => {
    onAdd(product);
    setAdded(true);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-linen-200 bg-white transition-all duration-500 hover:-translate-y-1 hover:border-clay-100 hover:shadow-xl hover:shadow-ink-900/10">
      <a href={`#/producto/${product.id}`} className="relative block aspect-[4/5] overflow-hidden bg-linen-100">
        <ProductImage src={product.image} alt={product.name} />
        <span className="absolute left-4 top-4 rounded-full bg-linen-50/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-clay-700 shadow-sm">
          {product.status}
        </span>
        {product.has3DModel && (
          <span className="absolute right-4 top-4 rounded-full bg-ink-900/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-white shadow-sm backdrop-blur-sm">
            Vista 3D
          </span>
        )}
      </a>

      <div className="flex flex-1 flex-col p-6">
        <p className="text-xs font-medium uppercase tracking-widest text-ink-500">{product.category}</p>
        <h3 className="mt-2 text-2xl font-semibold">
          <a href={`#/producto/${product.id}`} className="transition-colors hover:text-clay-600">
            {product.name}
          </a>
        </h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-700">{product.description}</p>

        <div className="mt-6 flex items-center justify-between gap-4">
          <span className="font-display text-2xl font-semibold text-clay-600 tabular-nums">
            {formatSoles(product.price)}
          </span>
          <button
            type="button"
            onClick={handleAdd}
            disabled={added}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition-all duration-300 ${
              added
                ? 'bg-ink-900 text-white'
                : 'bg-clay-500 text-white hover:-translate-y-0.5 hover:bg-clay-600 active:translate-y-0'
            }`}
          >
            {added ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {added ? 'Añadido' : 'Añadir al Carrito'}
          </button>
        </div>
      </div>
    </article>
  );
}
