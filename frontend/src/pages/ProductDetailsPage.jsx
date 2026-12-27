import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, ShieldCheck, XCircle } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import ProductGrid from '../components/ProductGrid.jsx';
import ProductImageZoom from '../components/ProductImageZoom.jsx';
import { RdsBrandLoader } from '../components/RdsLoader.jsx';
import WhatsAppButton from '../components/WhatsAppButton.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { cachedGet, getErrorMessage } from '../services/api.js';
import { useProductJsonLd, useSEO } from '../utils/seo.js';

export default function ProductDetailsPage() {
  const { t } = useLanguage();
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [image, setImage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setProduct(null);
    setRelated([]);
    setError('');

    cachedGet(`/products/${id}`, {}, 30000)
      .then((data) => {
        if (!active) return;
        setProduct(data);
        setImage(data.images?.[0]?.url || '');

        if (data.category?.slug || data.category?._id) {
          cachedGet(
            '/products',
            { category: data.category.slug || data.category._id, limit: 5 },
            45000
          )
            .then((rel) => {
              if (!active) return;
              setRelated((rel?.products || []).filter((p) => p._id !== data._id).slice(0, 4));
            })
            .catch(() => {});
        }
      })
      .catch((e) => {
        if (active) setError(getErrorMessage(e));
      });

    return () => {
      active = false;
    };
  }, [id]);

  useSEO({
    title: product ? `${product.name} | RDS COMPUTER` : 'Product Details | RDS COMPUTER',
    description:
      product?.description?.slice(0, 155) ||
      'View product specifications, pricing, and availability at RDS COMPUTER.',
  });
  useProductJsonLd(product);

  if (error) {
    return (
      <main className="min-h-[70vh] bg-[#040814] pt-28 pb-20">
        <div className="container-rds">
          <div className="glass-card mx-auto max-w-lg rounded-2xl p-10 text-center">
            <h1 className="font-display text-2xl font-bold text-white">{t('detail.unavailableTitle')}</h1>
            <p className="mt-2 text-sm text-slate-400">{error}</p>
            <Link to="/products" className="btn-primary-tech mt-6">
              {t('detail.back')}
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="min-h-[75vh] bg-[#040814] pt-28 pb-20">
        <div className="container-rds">
          <RdsBrandLoader label="Loading product specifications..." />
        </div>
      </main>
    );
  }

  const inStock = product.stockQuantity > 0;
  const hasDiscount = product.originalPrice && Number(product.originalPrice) > Number(product.price);

  return (
    <main className="min-h-[75vh] bg-[#040814] pt-28 pb-20">
      <div className="container-rds">
        <Link
          to="/products"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-400 transition-colors hover:text-cyan-300"
        >
          <ArrowLeft size={16} />
          <span>{t('detail.back')}</span>
        </Link>

        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start lg:gap-10">
          {/* Interactive Gallery with Flipkart/Amazon-style Zoom */}
          <div className="min-w-0">
            <ProductImageZoom src={image} alt={product.name} />

            {product.images?.length > 1 && (
              <div className="mt-4 flex flex-wrap gap-3">
                {product.images.map((item, idx) => (
                  <button
                    key={item.publicId || item.url || idx}
                    type="button"
                    onClick={() => setImage(item.url)}
                    className={`h-16 w-16 overflow-hidden rounded-xl border p-1 transition-all ${
                      image === item.url
                        ? 'border-cyan-400 bg-cyan-500/10 shadow-glow'
                        : 'border-white/10 bg-white/5 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={item.url} alt="" className="h-full w-full rounded-lg object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="glass-card min-w-0 rounded-3xl p-5 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-cyan-400/25 bg-cyan-500/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-cyan-300">
                {product.category?.name || 'Hardware'}
              </span>
              {product.brand && (
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-slate-300">
                  {product.brand}
                </span>
              )}
            </div>

            <h1 className="mt-4 font-display text-2xl font-extrabold leading-tight text-white sm:text-3xl">
              {product.name}
            </h1>

            <div className="mt-5 flex flex-wrap items-baseline gap-3">
              <span className="font-display text-3xl font-extrabold text-white sm:text-4xl">
                ₹{Number(product.price).toLocaleString('en-IN')}
              </span>
              {hasDiscount && (
                <del className="text-base text-slate-500">
                  ₹{Number(product.originalPrice).toLocaleString('en-IN')}
                </del>
              )}
            </div>

            <div className="mt-4">
              <span
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold ${
                  inStock
                    ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300'
                    : 'border-rose-400/30 bg-rose-500/10 text-rose-300'
                }`}
              >
                {inStock ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
                {inStock
                  ? t('detail.inStockCount', { count: product.stockQuantity })
                  : t('badge.outOfStock')}
              </span>
            </div>

            <div className="mt-6 border-t border-white/10 pt-6">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {t('detail.heading')}
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-300">
                {product.description || t('detail.fallbackDesc')}
              </p>
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              {inStock ? (
                <WhatsAppButton product={product} className="w-full py-3.5 text-sm sm:flex-1" />
              ) : (
                <button
                  type="button"
                  disabled
                  className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-5 py-3.5 text-sm font-semibold text-rose-300 opacity-80 sm:flex-1"
                >
                  <XCircle size={17} />
                  <span>{t('badge.outOfStock')}</span>
                </button>
              )}
            </div>

            <div className="mt-6 flex items-center gap-3 rounded-2xl border border-white/10 bg-[#050a18]/80 p-4">
              <ShieldCheck size={22} className="shrink-0 text-cyan-400" />
              <div className="text-xs">
                <div className="font-semibold text-white">{t('detail.questionTitle')}</div>
                <div className="mt-0.5 text-slate-400">{t('detail.questionDesc')}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-20">
            <div className="mb-6">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-400">
                {t('detail.relatedEyebrow', { category: product.category?.name || '' })}
              </span>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-white">
                {t('detail.relatedTitle')}
              </h2>
            </div>
            <ProductGrid products={related} loading={false} error="" />
          </section>
        )}
      </div>
    </main>
  );
}
