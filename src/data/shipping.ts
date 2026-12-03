export type DeliveryType = 'local' | 'provincia';

export interface DeliverySelection {
  type: DeliveryType;
  provinceId: string;
}

export interface Province {
  id: string;
  name: string;
  group: 'Región Cajamarca' | 'Resto del país';
  shippingFee: number;
}

export const DEFAULT_DELIVERY: DeliverySelection = { type: 'local', provinceId: '' };

export const DELIVERY_OPTIONS: { type: DeliveryType; title: string; description: string }[] = [
  {
    type: 'local',
    title: 'Recojo o envío en Cajamarca',
    description: 'Coordinamos la entrega dentro de la ciudad, sin costo adicional.',
  },
  {
    type: 'provincia',
    title: 'Envío a Provincia',
    description: 'Envío a otra provincia de Cajamarca o del país.',
  },
];

export const PROVINCES: Province[] = [
  { id: 'celendin', name: 'Celendín', group: 'Región Cajamarca', shippingFee: 10 },
  { id: 'chota', name: 'Chota', group: 'Región Cajamarca', shippingFee: 10 },
  { id: 'cajabamba', name: 'Cajabamba', group: 'Región Cajamarca', shippingFee: 10 },
  { id: 'san-marcos', name: 'San Marcos', group: 'Región Cajamarca', shippingFee: 10 },
  { id: 'contumaza', name: 'Contumazá', group: 'Región Cajamarca', shippingFee: 10 },
  { id: 'hualgayoc', name: 'Hualgayoc', group: 'Región Cajamarca', shippingFee: 12 },
  { id: 'cutervo', name: 'Cutervo', group: 'Región Cajamarca', shippingFee: 12 },
  { id: 'san-ignacio', name: 'San Ignacio', group: 'Región Cajamarca', shippingFee: 15 },
  { id: 'jaen', name: 'Jaén', group: 'Región Cajamarca', shippingFee: 15 },
  { id: 'trujillo', name: 'Trujillo', group: 'Resto del país', shippingFee: 18 },
  { id: 'chiclayo', name: 'Chiclayo', group: 'Resto del país', shippingFee: 18 },
  { id: 'piura', name: 'Piura', group: 'Resto del país', shippingFee: 22 },
  { id: 'lima', name: 'Lima', group: 'Resto del país', shippingFee: 25 },
  { id: 'arequipa', name: 'Arequipa', group: 'Resto del país', shippingFee: 30 },
  { id: 'cusco', name: 'Cusco', group: 'Resto del país', shippingFee: 30 },
];

export const PROVINCE_GROUPS: Province['group'][] = ['Región Cajamarca', 'Resto del país'];

export function findProvince(provinceId: string): Province | undefined {
  return PROVINCES.find((province) => province.id === provinceId);
}

export function getShippingFee(delivery: DeliverySelection): number {
  if (delivery.type === 'local') return 0;
  return findProvince(delivery.provinceId)?.shippingFee ?? 0;
}
