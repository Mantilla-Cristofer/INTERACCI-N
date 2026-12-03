import { lazy, Suspense, useEffect, useState } from 'react';
import { ArrowLeft, Check, Minus, Plus } from 'lucide-react';
import ProductImage from '@/components/ProductImage';
import { MAX_CART_QUANTITY } from '@/data/business';
import { formatSoles } from '@/lib/format';
import { useCart } from '@/hooks/useCart';
import type { Product } from '@/types';

const CrochetHat3D = lazy(() => import('@/components/CrochetHat3D'));

interface ProductDetailProps {
  product: Product;
}

export default function ProductDetail({ product }: ProductDetailProps) {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [addCount, setAddCount] = useState(0);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    if (!added) return;
    const timer = window.setTimeout(() => setAdded(false), 1600);
    return () => window.clearTimeout(timer);
  }, [added]);

  const handleAdd = () => {
    addItem(product, quantity);
    setAddCount((count) => count + 1);
    setAdded(true);
  };

  return (
    <div className="bg-linen-50 px-6 pb-24 pt-28 md:px-10">
      <div className="mx-auto max-w-7xl">
        <a
          href="#catalogo"
          className="inline-flex items-center gap-2 text-sm font-medium text-ink-700 transition-colors hover:text-clay-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver al catálogo
        </a>

        <div className="mt-10 grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="group aspect-[4/5] overflow-hidden rounded-3xl bg-linen-100 shadow-xl shadow-ink-900/10 lg:sticky lg:top-28 lg:self-start">
            {product.has3DModel ? (
              <Suspense fallback={<div className="flex h-full items-center justify-center text-sm text-ink-700">Cargando modelo 3D…</div>}>
                <CrochetHat3D />
              </Suspense>
            ) : (
              <ProductImage src={product.image} alt={product.name} loading="eager" />
            )}
          </div>

          <div className="flex flex-col">
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full border border-linen-300 bg-white px-3 py-1 text-xs font-medium uppercase tracking-widest text-ink-700">
                {product.category}
              </span>
              <span className="rounded-full bg-clay-50 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-clay-700">
                {product.status}
              </span>
            </div>

            <h1 className="mt-6 text-5xl font-semibold sm:text-6xl">{product.name}</h1>
            <p className="mt-4 font-display text-4xl font-semibold text-clay-600 tabular-nums">
              {formatSoles(product.price)}
            </p>
            <p className="mt-6 text-base leading-relaxed text-ink-700">{product.description}</p>

            <section className="mt-10 border-t border-linen-300 pt-8">
              <h2 className="text-3xl italic">Su historia</h2>
              <p className="mt-4 text-base leading-relaxed text-ink-700">{product.story}</p>
            </section>

            <div className="mt-8 flex items-center gap-4 rounded-2xl border border-linen-200 bg-white p-5">
              <span className="flex h-12 w-12 flex-none items-center justify-center rounded-full bg-clay-500 font-display text-lg font-semibold text-white">
                RT
              </span>
              <div>
                <p className="font-semibold text-ink-900">Rosa Tasilla Medina</p>
                <p className="text-sm text-ink-700">Artesana de Cajamarca, tejedora de tercera generación</p>
              </div>
            </div>

            <div className="mt-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-ink-700">Cantidad</span>
                <div className="inline-flex items-center rounded-full border border-linen-300 bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                    disabled={quantity <= 1}
                    aria-label="Disminuir cantidad"
                    className="flex h-10 w-10 items-center justify-center rounded-full text-ink-700 transition hover:text-clay-600 disabled:opacity-40"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-10 text-center font-semibold tabular-nums">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((value) => Math.min(MAX_CART_QUANTITY, value + 1))}
                    disabled={quantity >= MAX_CART_QUANTITY}
                    aria-label="Aumentar cantidad"
                    className="flex h-10 w-10 items-center justify-center rounded-full text-ink-700 transition hover:text-clay-600 disabled:opacity-40"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                disabled={added}
                className={`inline-flex items-center justify-center rounded-full px-8 py-3.5 text-sm font-semibold tracking-wide shadow-lg transition-all duration-300 ${
                  added
                    ? 'bg-ink-900 text-white shadow-ink-900/20'
                    : 'bg-clay-500 text-white shadow-clay-500/20 hover:-translate-y-0.5 hover:bg-clay-600'
                }`}
              >
                <span key={addCount} className="inline-flex animate-badge-pop items-center gap-2">
                  {added ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  {added ? '¡Añadido al carrito!' : 'Añadir al carrito'}
                </span>
              </button>
            </div>

            <p className="mt-6 text-right text-sm text-ink-700 sm:text-left">
              Subtotal: <span className="font-semibold text-ink-900 tabular-nums">{formatSoles(product.price * quantity)}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
