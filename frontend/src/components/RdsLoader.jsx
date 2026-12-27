import { Cpu } from 'lucide-react';

export function RdsBrandLoader({ label = 'Initializing RDS Showroom...' }) {
  return (
    <div className="flex min-h-[260px] flex-col items-center justify-center gap-4 py-12 text-center">
      <div className="relative grid h-16 w-16 place-items-center">
        <div className="absolute inset-0 rounded-full border-2 border-cyan-500/20" />
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-cyan-400 border-r-blue-500" />
        <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-glow">
          <Cpu size={22} />
        </div>
      </div>
      <div className="space-y-1">
        <p className="font-display text-sm font-bold tracking-wide text-white">
          RDS <span className="text-cyan-400">COMPUTER</span>
        </p>
        <p className="text-xs text-slate-400">{label}</p>
      </div>
    </div>
  );
}

export function ProductSkeletonCard() {
  return (
    <div className="glass-card overflow-hidden rounded-2xl p-3">
      <div className="skeleton-shimmer h-48 w-full rounded-xl" />
      <div className="mt-4 space-y-3 px-1 pb-1">
        <div className="skeleton-shimmer h-3 w-20 rounded-full" />
        <div className="skeleton-shimmer h-4 w-4/5 rounded-md" />
        <div className="skeleton-shimmer h-3 w-1/3 rounded-md" />
        <div className="flex items-center justify-between pt-2">
          <div className="skeleton-shimmer h-6 w-24 rounded-md" />
          <div className="skeleton-shimmer h-9 w-9 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function ProductSkeletonGrid({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <ProductSkeletonCard key={idx} />
      ))}
    </div>
  );
}

export function CategorySkeletonGrid({ count = 8 }) {
  return (
    <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:gap-3.5 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="glass-card flex items-center gap-3 rounded-2xl p-4">
          <div className="skeleton-shimmer h-11 w-11 shrink-0 rounded-xl" />
          <div className="flex-1 space-y-2">
            <div className="skeleton-shimmer h-3.5 w-24 rounded" />
            <div className="skeleton-shimmer h-2.5 w-16 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}
