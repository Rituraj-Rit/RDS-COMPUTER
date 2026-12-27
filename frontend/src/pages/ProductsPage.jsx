import { useEffect, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import ProductGrid from '../components/ProductGrid.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { cachedGet, getErrorMessage } from '../services/api.js';
import { useSEO } from '../utils/seo.js';

export default function ProductsPage({ categorySlug }) {
  const { t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search') || '';
  const [query, setQuery] = useState(search);
  const [category, setCategory] = useState(categorySlug || '');
  const [availability, setAvailability] = useState('');
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setQuery(search);
  }, [search]);

  useEffect(() => {
    setCategory(categorySlug || '');
  }, [categorySlug]);

  useEffect(() => {
    cachedGet('/categories', {}, 0)
      .then((data) => setCategories(Array.isArray(data) ? data : []))
      .catch((e) => setError(getErrorMessage(e)));
  }, []);

  // Debounce live typing into URL search param
  useEffect(() => {
    const timer = setTimeout(() => {
      const trimmed = query.trim();
      if (trimmed !== search) {
        const next = new URLSearchParams(searchParams);
        if (trimmed) next.set('search', trimmed);
        else next.delete('search');
        setSearchParams(next, { replace: true });
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [query, search, searchParams, setSearchParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = { limit: 60 };
    if (category) params.category = category;
    if (search) params.search = search;
    if (availability) params.availability = availability;

    cachedGet('/products', params, 0)
      .then((data) => {
        if (!active) return;
        setProducts(data?.products || []);
        setTotal(data?.total || 0);
        setError('');
      })
      .catch((e) => {
        if (active) setError(getErrorMessage(e));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [category, search, availability]);

  const activeCategoryName = category
    ? categories.find((item) => item.slug === category)?.name || t('products.defaultTitle')
    : t('products.defaultTitle');

  useSEO({
    title: `${activeCategoryName} | RDS COMPUTER`,
    description: `Browse ${activeCategoryName.toLowerCase()} at RDS COMPUTER. Real-time stock availability and direct WhatsApp enquiry.`,
  });

  function handleSubmit(event) {
    event.preventDefault();
    const next = new URLSearchParams(searchParams);
    if (query.trim()) next.set('search', query.trim());
    else next.delete('search');
    setSearchParams(next);
  }

  return (
    <main className="min-h-[75vh] bg-[#040814] pt-28 pb-20">
      <div className="container-rds">
        <div className="mb-8">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-400">
            {t('products.eyebrow')}
          </span>
          <div className="mt-2 flex flex-wrap items-baseline justify-between gap-3">
            <h1 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
              {activeCategoryName}
            </h1>
            {!loading && (
              <span className="text-xs font-medium text-slate-400">
                {t('products.showing', { shown: products.length, total })}
              </span>
            )}
          </div>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            {t('products.subtitle')}
          </p>
        </div>

        {/* Toolbar */}
        <div className="glass-card mb-8 flex flex-col gap-3 rounded-2xl p-3 md:flex-row md:items-center">
          <form onSubmit={handleSubmit} className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-white/10 bg-[#050a18] px-3.5 py-2.5 focus-within:border-cyan-400/50">
            <Search size={17} className="shrink-0 text-cyan-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('products.searchPlaceholder')}
              className="w-full bg-transparent text-sm text-white placeholder-slate-500 outline-none"
              aria-label="Search products"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="rounded-md p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </form>

          <div className="flex flex-col gap-3 min-[420px]:flex-row md:flex-nowrap">
            <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-white/10 bg-[#050a18] px-3 py-2.5 text-slate-300 md:flex-initial">
              <SlidersHorizontal size={15} className="shrink-0 text-cyan-400" />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Filter by category"
                className="w-full bg-transparent text-xs font-medium text-white outline-none"
              >
                <option value="" className="bg-[#070d1f]">{t('products.allCategories')}</option>
                {categories.map((item) => (
                  <option key={item._id} value={item.slug} className="bg-[#070d1f]">
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <select
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
              aria-label="Filter by availability"
              className="flex-1 rounded-xl border border-white/10 bg-[#050a18] px-3 py-2.5 text-xs font-medium text-white outline-none sm:flex-initial"
            >
              <option value="" className="bg-[#070d1f]">{t('products.allItems')}</option>
              <option value="available" className="bg-[#070d1f]">{t('badge.inStock')}</option>
              <option value="out-of-stock" className="bg-[#070d1f]">{t('badge.outOfStock')}</option>
            </select>
          </div>
        </div>

        <ProductGrid products={products} loading={loading} error={error} skeletonCount={8} />
      </div>
    </main>
  );
}
