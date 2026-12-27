import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useAuth as useClerkAuth } from '@clerk/react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage, invalidateApiCache } from '../services/api.js';

export default function ProductsAdminPage() {
  const { getToken, isLoaded } = useClerkAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [availability, setAvailability] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getToken();
      const headers = token ? { Authorization: `Bearer ${token}` } : undefined;
      const params = { limit: 60 };
      if (search) params.search = search;
      if (category) params.category = category;
      if (availability) params.availability = availability;
      const { data } = await api.get('/products', { params, headers });
      setProducts(data.products || []);
      setError('');
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [getToken, search, category, availability]);

  useEffect(() => {
    if (!isLoaded) return;
    getToken()
      .then((token) => {
        const headers = token ? { Authorization: `Bearer ${token}` } : undefined;
        return api.get('/categories', { headers });
      })
      .then(({ data }) => setCategories(data))
      .catch((e) => setError(getErrorMessage(e)));
  }, [isLoaded, getToken]);

  useEffect(() => {
    if (!isLoaded) return undefined;
    const timer = setTimeout(() => {
      load();
    }, 180);
    return () => clearTimeout(timer);
  }, [isLoaded, load]);

  async function remove(product) {
    if (!window.confirm(`Delete “${product.name}”? This cannot be undone.`)) return;
    try {
      const token = await getToken();
      if (!token) throw new Error('Authentication session expired. Please sign in again.');
      await api.delete(`/products/${product._id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      invalidateApiCache();
      await load();
    } catch (e) {
      setError(getErrorMessage(e));
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-cyan-400">
            Catalogue
          </span>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-white">Products</h1>
          <p className="mt-1 text-xs text-slate-400">
            Add, edit, update stock, and manage products in your store.
          </p>
        </div>
        <Link to="/admin/products/new" className="btn-primary-tech py-2.5 text-xs">
          <Plus size={16} />
          <span>Add Product</span>
        </Link>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
          {error}
        </div>
      )}

      <div className="glass-card flex flex-col gap-3 rounded-2xl p-3 sm:flex-row">
        <label className="flex flex-1 items-center gap-2.5 rounded-xl border border-white/10 bg-[#050a18] px-3 py-2 text-slate-400">
          <Search size={16} className="text-cyan-400" />
          <input
            placeholder="Search by name, brand, or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent text-xs text-white placeholder-slate-500 outline-none"
          />
        </label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#050a18] px-3 py-2 text-xs text-white outline-none"
        >
          <option value="" className="bg-[#070d1f]">All Categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id} className="bg-[#070d1f]">
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={availability}
          onChange={(e) => setAvailability(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#050a18] px-3 py-2 text-xs text-white outline-none"
        >
          <option value="" className="bg-[#070d1f]">Any Stock</option>
          <option value="available" className="bg-[#070d1f]">Available</option>
          <option value="out-of-stock" className="bg-[#070d1f]">Out of Stock</option>
        </select>
      </div>

      <div className="glass-card overflow-hidden rounded-2xl">
        {/* Mobile Card View (< md) */}
        <div className="divide-y divide-white/[0.06] md:hidden">
          {loading ? (
            <div className="px-4 py-10 text-center text-xs text-slate-400">Loading products…</div>
          ) : products.length === 0 ? (
            <div className="px-4 py-10 text-center text-xs text-slate-400">
              No products match. Add your first product to get started.
            </div>
          ) : (
            products.map((p) => (
              <article key={p._id} className="flex items-start justify-between gap-3 p-4">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  {p.images?.[0]?.url ? (
                    <img
                      src={p.images[0].url}
                      alt=""
                      className="h-12 w-12 shrink-0 rounded-xl border border-white/10 object-cover"
                    />
                  ) : (
                    <span className="h-12 w-12 shrink-0 rounded-xl border border-white/10 bg-white/5" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-white">{p.name}</div>
                    <div className="mt-0.5 text-[11px] text-slate-400">
                      {p.category?.name || 'Uncategorized'} {p.brand ? `• ${p.brand}` : ''}
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-cyan-300">
                        ₹{Number(p.price).toLocaleString('en-IN')}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          p.stockQuantity > 0
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-rose-500/15 text-rose-300'
                        }`}
                      >
                        {p.stockQuantity > 0 ? `${p.stockQuantity} in stock` : 'Out of Stock'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 flex-col gap-2">
                  <Link
                    to={`/admin/products/${p._id}/edit`}
                    aria-label="Edit product"
                    className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:border-cyan-400/40 hover:text-cyan-300"
                  >
                    <Pencil size={15} />
                  </Link>
                  <button
                    type="button"
                    onClick={() => remove(p)}
                    aria-label="Delete product"
                    className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:border-rose-400/40 hover:text-rose-300"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </article>
            ))
          )}
        </div>

        {/* Desktop / Tablet Table View (md+) */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.02] text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <th className="px-4 py-3.5">Product</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Price</th>
                <th className="px-4 py-3.5">Stock</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-xs">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-4 py-10 text-center text-slate-400">
                    Loading products…
                  </td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr key={p._id} className="transition-colors hover:bg-white/[0.02]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {p.images?.[0]?.url ? (
                          <img
                            src={p.images[0].url}
                            alt=""
                            className="h-10 w-10 rounded-lg border border-white/10 object-cover"
                          />
                        ) : (
                          <span className="h-10 w-10 rounded-lg border border-white/10 bg-white/5" />
                        )}
                        <div>
                          <div className="font-semibold text-white">{p.name}</div>
                          <div className="text-[11px] text-slate-400">{p.brand || '—'}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-300">{p.category?.name}</td>
                    <td className="px-4 py-3 font-semibold text-white">
                      ₹{Number(p.price).toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3 text-slate-300">{p.stockQuantity}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-1 text-[10px] font-bold ${
                          p.stockQuantity > 0
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-rose-500/15 text-rose-300'
                        }`}
                      >
                        {p.stockQuantity > 0 ? 'Available' : 'Out of Stock'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/admin/products/${p._id}/edit`}
                          aria-label="Edit product"
                          className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:border-cyan-400/40 hover:text-cyan-300"
                        >
                          <Pencil size={15} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => remove(p)}
                          aria-label="Delete product"
                          className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:border-rose-400/40 hover:text-rose-300"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          {!loading && !products.length && (
            <div className="py-12 text-center text-xs text-slate-400">
              No products match. Add your first product to get started.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
