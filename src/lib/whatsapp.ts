import { formatSoles } from '@/lib/format';
import { WHATSAPP_NUMBER } from '@/data/business';
import type { DeliveryType } from '@/data/shipping';
import type { CartItem, CustomerData } from '@/types';

interface OrderMessageInput {
  orderId: string;
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  customer: CustomerData;
  delivery: { type: DeliveryType; provinceName: string | null };
  hasVoucher: boolean;
}

export function buildOrderMessage({
  orderId,
  items,
  subtotal,
  shippingFee,
  total,
  customer,
  delivery,
  hasVoucher,
}: OrderMessageInput): string {
  const deliveryLabel =
    delivery.type === 'provincia' && delivery.provinceName
      ? `Envío a provincia: ${delivery.provinceName}`
      : 'Recojo o envío en Cajamarca';

  const lines = [
    '*NUEVO PEDIDO - Artesanías Rosa Tasilla*',
    `Pedido: #${orderId.slice(0, 8).toUpperCase()}`,
    '',
    '*Productos:*',
    ...items.map(
      ({ product, quantity }) =>
        `- ${quantity} x ${product.name} (${formatSoles(product.price)} c/u) = ${formatSoles(product.price * quantity)}`,
    ),
    '',
    `Subtotal: ${formatSoles(subtotal)}`,
    `Envío y embalaje: ${formatSoles(shippingFee)}`,
    `*Total pagado por Yape: ${formatSoles(total)}*`,
    '',
    '*Entrega:*',
    `Tipo: ${deliveryLabel}`,
    `Dirección: ${customer.direccion}`,
    '',
    '*Datos del cliente:*',
    `Nombres: ${customer.nombres}`,
    `DNI: ${customer.dni}`,
    `Teléfono: ${customer.telefono}`,
  ];

  if (customer.referencia) {
    lines.push(`Referencia: ${customer.referencia}`);
  }

  lines.push(
    '',
    hasVoucher
      ? 'Voucher de Yape: la captura fue enviada junto con el formulario de la web.'
      : 'Voucher de Yape: lo envío a continuación en este chat.',
  );

  return lines.join('\n');
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
