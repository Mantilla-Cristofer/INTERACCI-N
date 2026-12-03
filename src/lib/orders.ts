import { supabase } from '@/lib/supabase';
import type { CartItem, CustomerData } from '@/types';
import type { DeliveryType } from '@/data/shipping';

export const MAX_VOUCHER_BYTES = 5 * 1024 * 1024;
export const ALLOWED_VOUCHER_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export function validateVoucher(file: File): string | null {
  if (!ALLOWED_VOUCHER_TYPES.includes(file.type)) {
    return 'El voucher debe ser una imagen JPG, PNG o WEBP.';
  }
  if (file.size > MAX_VOUCHER_BYTES) {
    return 'El voucher no debe superar los 5 MB.';
  }
  return null;
}

interface CreateOrderInput {
  orderId: string;
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  customer: CustomerData;
  delivery: { type: DeliveryType; provinceName: string | null };
  voucher: File | null;
}

const VOUCHER_EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export async function createOrder({
  orderId,
  items,
  subtotal,
  shippingFee,
  total,
  customer,
  delivery,
  voucher,
}: CreateOrderInput): Promise<void> {
  if (!supabase) {
    throw new Error('El servicio de pedidos no está disponible en este momento.');
  }

  let voucherPath: string | null = null;

  if (voucher) {
    const path = `${orderId}/voucher.${VOUCHER_EXTENSIONS[voucher.type]}`;
    const { error: uploadError } = await supabase.storage
      .from('vouchers')
      .upload(path, voucher, { contentType: voucher.type });

    if (uploadError) {
      throw new Error('No pudimos subir la captura del voucher. Intenta nuevamente.');
    }
    voucherPath = path;
  }

  const { error } = await supabase.from('orders').insert({
    id: orderId,
    customer_name: customer.nombres,
    customer_dni: customer.dni,
    customer_phone: customer.telefono,
    customer_address: customer.direccion,
    customer_reference: customer.referencia || null,
    items: items.map(({ product, quantity }) => ({
      id: product.id,
      name: product.name,
      unit_price: product.price,
      quantity,
    })),
    subtotal_soles: subtotal,
    delivery_type: delivery.type,
    shipping_province: delivery.provinceName,
    shipping_cost: shippingFee,
    total_soles: total,
    voucher_path: voucherPath,
  });

  if (error) {
    throw new Error('No pudimos registrar tu pedido. Revisa tu conexión e intenta nuevamente.');
  }
}
