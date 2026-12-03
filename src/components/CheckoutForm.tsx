import { useState, type ChangeEvent, type FormEvent } from 'react';
import { ImagePlus, LoaderCircle, Send, X } from 'lucide-react';
import DeliverySelector from '@/components/DeliverySelector';
import { Field, inputClass } from '@/components/FormField';
import { useCart } from '@/hooks/useCart';
import { createOrder, validateVoucher } from '@/lib/orders';
import { buildOrderMessage, buildWhatsAppUrl } from '@/lib/whatsapp';
import { findProvince, type DeliverySelection } from '@/data/shipping';
import type { CustomerData } from '@/types';

type FormErrors = Partial<Record<keyof CustomerData | 'delivery' | 'voucher', string>>;

const EMPTY_CUSTOMER: CustomerData = { nombres: '', dni: '', telefono: '', direccion: '', referencia: '' };

function validateCheckout(customer: CustomerData, delivery: DeliverySelection, voucher: File | null): FormErrors {
  const errors: FormErrors = {};

  if (customer.nombres.trim().length < 2) errors.nombres = 'Ingresa tus nombres completos.';
  if (!/^\d{8}$/.test(customer.dni.trim())) errors.dni = 'El DNI debe tener 8 dígitos.';
  if (!/^\+?\d{6,15}$/.test(customer.telefono.replace(/[\s-]/g, ''))) {
    errors.telefono = 'Ingresa un teléfono válido.';
  }
  if (customer.direccion.trim().length < 5) errors.direccion = 'Indica tu dirección exacta.';

  if (delivery.type === 'provincia' && !findProvince(delivery.provinceId)) {
    errors.delivery = 'Selecciona la provincia de destino.';
  }

  if (voucher) {
    const voucherError = validateVoucher(voucher);
    if (voucherError) errors.voucher = voucherError;
  }

  return errors;
}

interface CheckoutFormProps {
  delivery: DeliverySelection;
  onDeliveryChange: (delivery: DeliverySelection) => void;
  subtotal: number;
  shippingFee: number;
  total: number;
  onOrderPlaced: (whatsappUrl: string) => void;
}

export default function CheckoutForm({
  delivery,
  onDeliveryChange,
  subtotal,
  shippingFee,
  total,
  onOrderPlaced,
}: CheckoutFormProps) {
  const { items, clearCart } = useCart();
  const [customer, setCustomer] = useState<CustomerData>(EMPTY_CUSTOMER);
  const [voucher, setVoucher] = useState<File | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isProvince = delivery.type === 'provincia';

  const updateField = (field: keyof CustomerData) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setCustomer((prev) => ({ ...prev, [field]: event.target.value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const updateDelivery = (next: DeliverySelection) => {
    onDeliveryChange(next);
    setErrors((prev) => ({ ...prev, delivery: undefined }));
  };

  const handleVoucherChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setVoucher(file);
    setErrors((prev) => ({ ...prev, voucher: undefined }));
    event.target.value = '';
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting || items.length === 0) return;

    const validationErrors = validateCheckout(customer, delivery, voucher);
    setErrors(validationErrors);
    if (Object.values(validationErrors).some(Boolean)) return;

    const normalizedCustomer: CustomerData = {
      nombres: customer.nombres.trim(),
      dni: customer.dni.trim(),
      telefono: customer.telefono.trim(),
      direccion: customer.direccion.trim(),
      referencia: customer.referencia.trim(),
    };
    const provinceName = isProvince ? (findProvince(delivery.provinceId)?.name ?? null) : null;
    const orderId = crypto.randomUUID();

    setSubmitting(true);
    setSubmitError(null);

    try {
      await createOrder({
        orderId,
        items,
        subtotal,
        shippingFee,
        total,
        customer: normalizedCustomer,
        delivery: { type: delivery.type, provinceName },
        voucher,
      });
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Ocurrió un error inesperado. Intenta nuevamente.');
      setSubmitting(false);
      return;
    }

    const whatsappUrl = buildWhatsAppUrl(
      buildOrderMessage({
        orderId,
        items,
        subtotal,
        shippingFee,
        total,
        customer: normalizedCustomer,
        delivery: { type: delivery.type, provinceName },
        hasVoucher: voucher !== null,
      }),
    );

    clearCart();
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    onOrderPlaced(whatsappUrl);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-10">
      <section className="space-y-6">
        <h2 className="text-3xl">1. Tus datos</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Nombres completos" error={errors.nombres} className="sm:col-span-2">
            <input
              type="text"
              autoComplete="name"
              value={customer.nombres}
              onChange={updateField('nombres')}
              className={inputClass(Boolean(errors.nombres))}
              placeholder="Ej. María Quispe Vásquez"
            />
          </Field>
          <Field label="DNI" error={errors.dni}>
            <input
              type="text"
              inputMode="numeric"
              maxLength={8}
              value={customer.dni}
              onChange={updateField('dni')}
              className={inputClass(Boolean(errors.dni))}
              placeholder="8 dígitos"
            />
          </Field>
          <Field label="Teléfono de contacto" error={errors.telefono}>
            <input
              type="tel"
              autoComplete="tel"
              value={customer.telefono}
              onChange={updateField('telefono')}
              className={inputClass(Boolean(errors.telefono))}
              placeholder="999 999 999"
            />
          </Field>
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-3xl">2. Entrega</h2>
        <DeliverySelector value={delivery} onChange={updateDelivery} error={errors.delivery} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label={isProvince ? 'Dirección de envío (agencia o domicilio)' : 'Dirección exacta en Cajamarca'}
            error={errors.direccion}
            className="sm:col-span-2"
          >
            <input
              type="text"
              autoComplete="street-address"
              value={customer.direccion}
              onChange={updateField('direccion')}
              className={inputClass(Boolean(errors.direccion))}
              placeholder="Jr., calle o av. y número"
            />
          </Field>
          <Field label="Referencia (opcional)" className="sm:col-span-2">
            <textarea
              rows={2}
              value={customer.referencia}
              onChange={updateField('referencia')}
              className={`${inputClass(false)} resize-none`}
              placeholder="Frente a la plaza, casa azul con portón"
            />
          </Field>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-3xl">3. Comprobante de pago</h2>
        <p className="text-sm text-ink-700">Adjunta la captura del pago realizado con Yape (opcional).</p>
        {voucher ? (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-clay-500/40 bg-clay-50/50 px-4 py-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{voucher.name}</p>
              <p className="text-xs text-ink-500">{(voucher.size / 1024).toFixed(0)} KB</p>
            </div>
            <button
              type="button"
              onClick={() => setVoucher(null)}
              aria-label="Quitar voucher"
              className="rounded-full p-1.5 text-ink-500 transition hover:bg-white hover:text-clay-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-linen-300 bg-white px-4 py-8 text-center transition hover:border-clay-500 hover:bg-clay-50/40">
            <ImagePlus className="h-6 w-6 text-clay-600" />
            <span className="text-sm font-medium text-ink-900">Adjuntar captura del voucher</span>
            <span className="text-xs text-ink-500">JPG, PNG o WEBP de hasta 5 MB</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleVoucherChange} className="sr-only" />
          </label>
        )}
        {errors.voucher && <p className="text-xs text-red-700">{errors.voucher}</p>}
      </section>

      {submitError && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
          {submitError}
        </p>
      )}

      <div className="space-y-3">
        <button
          type="submit"
          disabled={submitting || items.length === 0}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-clay-500 px-6 py-4 text-sm font-semibold tracking-wide text-white shadow-lg shadow-clay-500/20 transition hover:-translate-y-0.5 hover:bg-clay-600 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
        >
          {submitting ? (
            <>
              <LoaderCircle className="h-4 w-4 animate-spin" />
              Registrando tu pedido...
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              Confirmar pedido por WhatsApp
            </>
          )}
        </button>
        <p className="text-center text-xs text-ink-500">
          Se abrirá WhatsApp con el resumen de tu compra y la provincia de destino listos para enviar.
        </p>
      </div>
    </form>
  );
}
