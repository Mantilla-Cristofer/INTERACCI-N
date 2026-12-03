import { useEffect } from 'react';
import Artisan from '@/components/Artisan';
import Catalog from '@/components/Catalog';
import Hero from '@/components/Hero';
import Testimonials from '@/components/Testimonials';
import ValueProposition from '@/components/ValueProposition';
import type { Product } from '@/types';

export default function HomePage({ products }: { products: Product[] }) {
  useEffect(() => {
    const sectionId = decodeURIComponent(window.location.hash.slice(1));
    if (!sectionId || sectionId.startsWith('/')) return;
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  return (
    <>
      <Hero />
      <Catalog products={products} />
      <ValueProposition />
      <Artisan />
      <Testimonials />
    </>
  );
}
