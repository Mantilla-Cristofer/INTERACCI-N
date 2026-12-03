export type ProductCategory = 'Tejidos a Mano' | 'Accesorios' | 'Decoraciones' | 'Cerámicas';

export interface Product {
  id: string;
  name: string;
  description: string;
  story: string;
  price: number;
  category: ProductCategory;
  image: string;
  status: string;
  has3DModel?: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface CustomerData {
  nombres: string;
  dni: string;
  telefono: string;
  direccion: string;
  referencia: string;
}
