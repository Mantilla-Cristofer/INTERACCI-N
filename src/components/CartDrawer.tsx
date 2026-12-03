import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import Drawer from '@/components/Drawer';
import { formatSoles } from '@/lib/format';
import { useCart } from '@/hooks/useCart';
import { CHECKOUT_HASH } from '@/hooks/useRoute';
import { MAX_CART_QUANTITY } from '@/data/business';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export default function CartDrawer({ open, onClose }: CartDrawerProps) {
  const { items, subtotal, itemCount, updateQuantity, removeItem } = useCart();

  return (
    <Drawer open={open} onClose={onClose} title="Tu carrito">
      {items.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center gap-4 px-8 py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-clay-50 text-clay-600">
            <ShoppingBag className="h-7 w-7" />
          </div>
          <p className="font-display text-2xl italic">Tu carrito está vacío</p>
          <p className="text-sm text-ink-500">Añade piezas hechas a mano para empezar tu pedido.</p>
        </div>
      ) : (
        <div className="flex min-h-full flex-col">
          <ul className="divide-y divide-linen-200 px-6">
            {items.map(({ product, quantity }) => (
              <li key={product.id} className="flex gap-4 py-5">
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-24 w-20 flex-none rounded-lg bg-linen-100 object-cover"
                />
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-xl leading-tight">{product.name}</h3>
                    <button
                      type="button"
                      onClick={() => removeItem(product.id)}
                      aria-label={`Quitar ${product.name}`}
                      className="rounded-full p-1.5 text-ink-500 transition hover:bg-clay-50 hover:text-clay-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-1 text-sm text-ink-500">{formatSoles(product.price)} c/u</p>
                  <div className="mt-auto flex items-center justify-between pt-3">
                    <div className="inline-flex items-center rounded-full border border-linen-300 bg-white">
                      <button
                        type="button"
                        onClick={() => updateQuantity(product.id, quantity - 1)}
                        aria-label="Disminuir cantidad"
                        className="flex h-8 w-8 items-center justify-center rounded-full text-ink-700 transition hover:text-clay-600"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold tabular-nums">{quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(product.id, quantity + 1)}
                        disabled={quantity >= MAX_CART_QUANTITY}
                        aria-label="Aumentar cantidad"
                        className="flex h-8 w-8 items-center justify-center rounded-full text-ink-700 transition hover:text-clay-600 disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <span className="font-semibold tabular-nums">
                      {formatSoles(product.price * quantity)}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-auto space-y-4 border-t border-linen-300 bg-white px-6 py-6">
            <div className="flex items-center justify-between text-sm text-ink-700">
              <span>Subtotal</span>
              <span>{itemCount} {itemCount === 1 ? 'pieza' : 'piezas'}</span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-base font-medium">Total a pagar</span>
              <span className="font-display text-3xl font-semibold text-clay-600 tabular-nums">
                {formatSoles(subtotal)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                window.location.hash = CHECKOUT_HASH;
              }}
              className="w-full rounded-full bg-clay-500 px-6 py-3.5 text-sm font-semibold tracking-wide text-white shadow-lg shadow-clay-500/20 transition hover:-translate-y-0.5 hover:bg-clay-600 active:translate-y-0"
            >
              Continuar al Formulario de Pago
            </button>
          </div>
        </div>
      )}
    </Drawer>
  );
}
