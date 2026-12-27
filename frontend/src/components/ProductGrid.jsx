import { PackageSearch } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext.jsx';
import ProductCard from './ProductCard.jsx';
import { ProductSkeletonGrid } from './RdsLoader.jsx';

export default function ProductGrid({ products, loading, error, skeletonCount = 4 }) {
  const { t } = useLanguage();

  if (loading) {
    return <ProductSkeletonGrid count={skeletonCount} />;
  }

  if (error) {
    return (
      <div className="glass-card flex min-h-[240px] flex-col items-center justify-center rounded-2xl p-8 text-center">
        <PackageSearch size={36} className="text-rose-400" />
        <h3 className="mt-3 font-display text-lg font-bold text-white">{t('grid.loadErrorTitle')}</h3>
        <p className="mt-1 max-w-md text-sm text-slate-400">{error}</p>
      </div>
    );
  }

  if (!products?.length) {
    return (
      <div className="glass-card flex min-h-[240px] flex-col items-center justify-center rounded-2xl p-8 text-center">
        <PackageSearch size={36} className="text-cyan-400" />
        <h3 className="mt-3 font-display text-lg font-bold text-white">{t('grid.emptyTitle')}</h3>
        <p className="mt-1 max-w-md text-sm text-slate-400">{t('grid.emptyDesc')}</p>
        <Link to="/products" className="btn-ghost-tech mt-5 text-xs">
          {t('home.viewProducts')}
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product._id} product={product} />
      ))}
    </div>
  );
}
