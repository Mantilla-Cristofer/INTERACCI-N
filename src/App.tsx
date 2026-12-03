import { useState } from 'react';
import AdminPage from '@/components/AdminPage';
import CartDrawer from '@/components/CartDrawer';
import CheckoutPage from '@/components/CheckoutPage';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import HomePage from '@/components/HomePage';
import ProductDetail from '@/components/ProductDetail';
import { CartProvider } from '@/context/CartContext';
import { useProducts } from '@/hooks/useProducts';
import { useCart } from '@/hooks/useCart';
import { useRoute } from '@/hooks/useRoute';

function Storefront() {
  const { itemCount } = useCart();
  const route = useRoute();
  const { products } = useProducts();
  const [cartOpen, setCartOpen] = useState(false);

  const product = route.name === 'product' ? products.find((item) => item.id === route.productId) : undefined;

  return (
    <div className="min-h-screen bg-linen-50">
      <Header itemCount={itemCount} onOpenCart={() => setCartOpen(true)} forceSolid={route.name !== 'home'} />
      <main>
        {route.name === 'home' && <HomePage products={products} />}
        {route.name === 'product' && product && <ProductDetail key={product.id} product={product} />}
        {route.name === 'product' && !product && (
          <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-6 pt-28 text-center">
            <p className="font-display text-4xl italic">No encontramos esta pieza</p>
            <a href="#catalogo" className="text-sm font-semibold text-clay-600 hover:text-clay-700">
              Volver al catálogo
            </a>
          </div>
        )}
        {route.name === 'checkout' && <CheckoutPage onBackToCart={() => setCartOpen(true)} />}
        {route.name === 'admin' && <AdminPage />}
      </main>
      {route.name !== 'admin' && <Footer />}

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <CartProvider>
      <Storefront />
    </CartProvider>
  );
}
