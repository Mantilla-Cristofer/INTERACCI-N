import { useEffect, useState } from 'react';

export type Route = { name: 'home' } | { name: 'product'; productId: string } | { name: 'checkout' } | { name: 'admin' };

const PRODUCT_HASH_PREFIX = '#/producto/';
export const CHECKOUT_HASH = '#/pago';

export function parseRoute(hash: string): Route {
  if (hash === CHECKOUT_HASH) {
    return { name: 'checkout' };
  }
  if (hash === '#/admin') {
    return { name: 'admin' };
  }
  if (!hash.startsWith(PRODUCT_HASH_PREFIX)) {
    return { name: 'home' };
  }
  try {
    return { name: 'product', productId: decodeURIComponent(hash.slice(PRODUCT_HASH_PREFIX.length)) };
  } catch {
    return { name: 'home' };
  }
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseRoute(window.location.hash));

  useEffect(() => {
    const handleHashChange = () => setRoute(parseRoute(window.location.hash));
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  return route;
}
