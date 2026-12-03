import { useEffect, useState } from 'react';
import { PRODUCTS } from '@/data/products';
import { supabase } from '@/lib/supabase';
import type { Product } from '@/types';

export function useProducts() {
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [loading, setLoading] = useState(Boolean(supabase));

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      if (!supabase) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('products')
        .select('id, name, description, story, price, category, image, status')
        .eq('active', true)
        .order('created_at', { ascending: true });

      if (active) {
        if (!error && data && data.length > 0) setProducts(data as Product[]);
        setLoading(false);
      }
    }

    void loadProducts();
    return () => {
      active = false;
    };
  }, []);

  return { products, loading };
}
