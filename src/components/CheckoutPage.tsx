import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, MessageCircle, ShoppingBag } from 'lucide-react';
import CheckoutForm from '@/components/CheckoutForm';
import CheckoutSummary from '@/components/CheckoutSummary';
import YapePaymentCard from '@/components/YapePaymentCard';
import { DEFAULT_DELIVERY, getShippingFee, type DeliverySelection } from '@/data/shipping';
import { useCart } from '@/hooks/useCart';

interface CheckoutPageProps {
  onBackToCart: () => void;
}

export default function CheckoutPage({ onBackToCart }: CheckoutPageProps) {
  const { items, subtotal } = useCart();
  const [delivery, setDelivery] = useState<DeliverySelection>(DEFAULT_DELIVERY);
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  if (whatsappUrl) {
    return <OrderConfirmation whatsappUrl={whatsappUrl} />;
  }

  if (items.length === 0) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-5 px-6 pt-28 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-clay-50 text-clay-600">
          <ShoppingBag className="h-7 w-7" />
        </div>
        <p className="font-display text-3xl italic">Tu carrito está vacío</p>
        <a href="#catalogo" className="text-sm font-semibold text-clay-600 hover:text-clay-700">
          Volver a la tienda
        </a>
      </div>
    );
  }

  const shippingFee = getShippingFee(delivery);
  const total = subtotal + shippingFee;

  return (
    <div className="bg-linen-50 px-6 pb-24 pt-28 md:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToCart}
            className="inline-flex items-center gap-2 text-sm font-medium text-ink-700 transition-colors hover:text-clay-600"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver al carrito
          </button>
          <a
            href="#catalogo"
            className="inline-flex items-center gap-2 text-sm font-medium text-ink-700 transition-colors hover:text-clay-600"
          >
            Volver a la tienda
          </a>
        </div>

        <p className="mt-10 text-xs font-semibold uppercase tracking-[0.3em] text-clay-600">Pago seguro</p>
        <h1 className="mt-3 text-5xl font-semibold sm:text-6xl">Finalizar compra</h1>

        <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-16">
          <CheckoutForm
            delivery={delivery}
            onDeliveryChange={setDelivery}
            subtotal={subtotal}
            shippingFee={shippingFee}
            total={total}
            onOrderPlaced={setWhatsappUrl}
          />

          <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            <CheckoutSummary
              items={items}
              subtotal={subtotal}
              shippingFee={shippingFee}
              total={total}
              delivery={delivery}
            />
            <YapePaymentCard total={total} />
          </aside>
        </div>
      </div>
    </div>
  );
}

function OrderConfirmation({ whatsappUrl }: { whatsappUrl: string }) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-5 px-6 pt-28 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-clay-50 text-clay-600">
        <CheckCircle2 className="h-8 w-8" />
      </div>
      <h1 className="text-5xl">¡Pedido registrado!</h1>
      <p className="max-w-md text-base leading-relaxed text-ink-700">
        Se abrió WhatsApp con el resumen de tu compra. Si no se abrió, toca el botón para enviarlo.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-ink-900 transition hover:-translate-y-0.5 hover:brightness-95"
        >
          <MessageCircle className="h-4 w-4" />
          Abrir WhatsApp
        </a>
        <a
          href="#catalogo"
          className="inline-flex items-center justify-center rounded-full border border-linen-300 px-6 py-3 text-sm font-semibold text-ink-900 transition hover:border-clay-500 hover:text-clay-600"
        >
          Volver a la tienda
        </a>
      </div>
    </div>
  );
}
