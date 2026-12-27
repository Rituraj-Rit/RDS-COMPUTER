import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Camera,
  Cpu,
  Headphones,
  Keyboard,
  Laptop,
  Monitor,
  MonitorSpeaker,
  Mouse,
  Package,
  Printer,
  Speaker,
  Wrench,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { CategorySkeletonGrid } from './RdsLoader.jsx';

function getCategoryVisual(slug = '', name = '') {
  const key = `${slug} ${name}`.toLowerCase();
  if (key.includes('laptop')) return { Icon: Laptop, accent: 'from-blue-500/25 to-cyan-500/20 text-cyan-300' };
  if (key.includes('desktop')) return { Icon: MonitorSpeaker, accent: 'from-indigo-500/25 to-blue-500/20 text-blue-300' };
  if (key.includes('cpu') || key.includes('processor')) return { Icon: Cpu, accent: 'from-cyan-500/25 to-teal-500/20 text-cyan-300' };
  if (key.includes('keyboard')) return { Icon: Keyboard, accent: 'from-violet-500/25 to-blue-500/20 text-violet-300' };
  if (key.includes('mouse')) return { Icon: Mouse, accent: 'from-sky-500/25 to-indigo-500/20 text-sky-300' };
  if (key.includes('monitor')) return { Icon: Monitor, accent: 'from-blue-600/25 to-cyan-400/20 text-cyan-200' };
  if (key.includes('printer')) return { Icon: Printer, accent: 'from-emerald-500/25 to-cyan-500/20 text-emerald-300' };
  if (key.includes('cctv') || key.includes('camera')) return { Icon: Camera, accent: 'from-rose-500/20 to-violet-500/20 text-rose-300' };
  if (key.includes('speaker')) return { Icon: Speaker, accent: 'from-amber-500/20 to-orange-500/20 text-amber-300' };
  if (key.includes('headphone')) return { Icon: Headphones, accent: 'from-purple-500/25 to-pink-500/20 text-purple-300' };
  if (key.includes('accessor')) return { Icon: Wrench, accent: 'from-cyan-500/25 to-blue-500/20 text-cyan-300' };
  return { Icon: Package, accent: 'from-slate-500/25 to-blue-500/20 text-slate-200' };
}

export default function CategoryShowcase({ categories, loading }) {
  if (loading) return <CategorySkeletonGrid count={8} />;

  return (
    <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:gap-3.5 lg:grid-cols-4">
      {categories.map((category, idx) => {
        const { Icon, accent } = getCategoryVisual(category.slug, category.name);
        return (
          <motion.div
            key={category._id}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.35, delay: Math.min(idx * 0.03, 0.25) }}
          >
            <Link
              to={`/category/${category.slug}`}
              className="group relative flex h-full items-center gap-3.5 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0a132a]/80 p-4 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400/40 hover:bg-[#0f1d3d]/90 hover:shadow-glow"
            >
              <span
                className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${accent} border border-white/10 transition-transform duration-300 group-hover:scale-110`}
              >
                <Icon size={22} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate font-display text-sm font-bold text-white transition-colors group-hover:text-cyan-200">
                  {category.name}
                </div>
              </div>
              <ArrowUpRight
                size={16}
                className="shrink-0 text-slate-500 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-cyan-300"
              />
            </Link>
          </motion.div>
        );
      })}
    </div>
  );
}
