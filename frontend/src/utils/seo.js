import { useEffect } from 'react';

export function useSEO({ title, description }) {
  useEffect(() => {
    if (title) document.title = title;
    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.name = 'description';
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', description);
    }
  }, [title, description]);
}

export function useProductJsonLd(product) {
  useEffect(() => {
    if (!product?._id) return undefined;
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'rds-product-jsonld';
    const data = {
      '@context': 'https://schema.org/',
      '@type': 'Product',
      name: product.name,
      image: (product.images || []).map((img) => img.url).filter(Boolean),
      description: product.description || `${product.name} available at RDS COMPUTER.`,
      brand: product.brand ? { '@type': 'Brand', name: product.brand } : undefined,
      offers: {
        '@type': 'Offer',
        priceCurrency: 'INR',
        price: Number(product.price) || 0,
        availability:
          product.stockQuantity > 0
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
      },
    };
    script.textContent = JSON.stringify(data);
    document.head.appendChild(script);
    return () => {
      script.remove();
    };
  }, [product]);
}
