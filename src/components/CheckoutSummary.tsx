import { formatSoles } from '@/lib/format';
import { findProvince, type DeliverySelection } from '@/data/shipping';
import type { CartItem } from '@/types';

interface CheckoutSummaryProps {
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  delivery: DeliverySelection;
}

export default function CheckoutSummary({ items, subtotal, shippingFee, total, delivery }: CheckoutSummaryProps) {
  const province = findProvince(delivery.provinceId);
  const shippingLabel =
    delivery.type === 'local'
      ? 'Recojo o envío en Cajamarca'
      : province
        ? `Envío y embalaje a ${province.name}`
        : 'Envío y embalaje (elige una provincia)';

  return (
    <div className="rounded-2xl border border-linen-200 bg-white p-6">
      <h2 className="text-2xl">Resumen de tu pedido</h2>

      <ul className="mt-5 divide-y divide-linen-200">
        {items.map(({ product, quantity }) => (
          <li key={product.id} className="flex items-start justify-between gap-4 py-3 text-sm">
            <span className="text-ink-900">
              {quantity} x {product.name}
            </span>
            <span className="font-medium tabular-nums">{formatSoles(product.price * quantity)}</span>
          </li>
        ))}
      </ul>

      <dl className="mt-4 space-y-2 border-t border-linen-300 pt-4 text-sm">
        <div className="flex items-center justify-between">
          <dt className="text-ink-700">Subtotal</dt>
          <dd className="font-medium tabular-nums">{formatSoles(subtotal)}</dd>
        </div>
        <div className="flex items-start justify-between gap-4">
          <dt className="text-ink-700">{shippingLabel}</dt>
          <dd className="font-medium tabular-nums">{formatSoles(shippingFee)}</dd>
        </div>
      </dl>

      <div className="mt-4 flex items-baseline justify-between border-t border-linen-300 pt-4">
        <span className="text-base font-semibold">Total final</span>
        <span className="font-display text-3xl font-semibold text-clay-600 tabular-nums">{formatSoles(total)}</span>
      </div>
    </div>
  );
}
