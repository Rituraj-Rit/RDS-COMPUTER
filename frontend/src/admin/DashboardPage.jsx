import { ArrowRight, CheckCircle2, Package, PackageX, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../services/api.js';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then(({ data }) => setStats(data))
      .catch((e) => setError(getErrorMessage(e)));
  }, []);

  const items = [
    { label: 'Total Products', value: stats?.totalProducts, Icon: Package, accent: 'text-cyan-300 bg-cyan-500/15' },
    { label: 'In Stock', value: stats?.availableProducts, Icon: CheckCircle2, accent: 'text-emerald-300 bg-emerald-500/15' },
    { label: 'Out of Stock', value: stats?.outOfStockProducts, Icon: PackageX, accent: 'text-rose-300 bg-rose-500/15' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-cyan-400">
            Store Overview
          </span>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-white sm:text-3xl">
            Dashboard
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Live inventory metrics from Supabase PostgreSQL.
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

      <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-3">
        {items.map(({ label, value, Icon, accent }) => (
          <article key={label} className="glass-card rounded-2xl p-5">
            <span className={`grid h-10 w-10 place-items-center rounded-xl ${accent}`}>
              <Icon size={20} />
            </span>
            <div className="mt-4 text-xs font-medium text-slate-400">{label}</div>
            <div className="mt-1 font-display text-2xl font-extrabold text-white">
              {value ?? '—'}
            </div>
          </article>
        ))}
      </div>

      <section className="glass-card flex flex-col justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-cyan-400">
            Quick Actions
          </span>
          <h2 className="mt-1 font-display text-lg font-bold text-white">
            Manage Your Catalogue
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
            Add new arrivals, adjust stock levels, or update product pricing and availability.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/admin/products"
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-xs font-semibold text-white transition-colors hover:border-cyan-400/40 hover:bg-white/10"
          >
            <span>Manage Products</span>
            <ArrowRight size={15} className="text-cyan-400" />
          </Link>
        </div>
      </section>
    </div>
  );
}
