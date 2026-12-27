import { motion } from 'framer-motion';
import { ArrowRight, Cpu, HeartHandshake, ShieldCheck, Wrench } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useSEO } from '../utils/seo.js';

export default function AboutPage() {
  const { t } = useLanguage();

  useSEO({
    title: 'About Us | RDS COMPUTER',
    description:
      'Learn about RDS COMPUTER — Computer and Laptop Sales, Repair and Accessories.',
  });

  return (
    <main className="min-h-[75vh] bg-[#040814] pt-28 pb-20">
      <div className="container-rds">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mb-10 max-w-2xl"
        >
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-400">
            {t('about.eyebrow')}
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-white sm:text-4xl">
            {t('about.title')}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-400">
            {t('about.subtitle')}
          </p>
        </motion.div>

        <section className="glass-card grid items-center gap-8 rounded-3xl p-6 sm:p-10 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="relative flex h-64 flex-col items-center justify-center overflow-hidden rounded-2xl border border-cyan-400/20 bg-gradient-to-br from-[#0e2148] via-[#07122b] to-[#040814] p-6 text-center shadow-glow">
            <div className="absolute h-48 w-48 rounded-full border border-cyan-400/20" />
            <div className="absolute h-32 w-32 rounded-full border border-blue-400/25" />
            <div className="relative z-10 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-400 text-white shadow-glow-blue">
              <Cpu size={28} />
            </div>
            <span className="relative z-10 mt-4 font-display text-3xl font-extrabold tracking-tight text-white">
              RDS <span className="text-cyan-400">COMPUTER</span>
            </span>
            <span className="relative z-10 mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-cyan-300">
              {t('about.badge')}
            </span>
          </div>

          <div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-400">
              {t('about.storyEyebrow')}
            </span>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-white">
              {t('about.storyTitle')}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {t('about.storyP1')}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              {t('about.storyP2')}
            </p>
            <div className="mt-6">
              <Link to="/products" className="btn-primary-tech text-xs">
                <span>{t('home.viewProducts')}</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </section>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            { Icon: ShieldCheck, title: t('about.val1Title'), desc: t('about.val1Desc') },
            { Icon: Wrench, title: t('about.val2Title'), desc: t('about.val2Desc') },
            { Icon: HeartHandshake, title: t('about.val3Title'), desc: t('about.val3Desc') },
          ].map(({ Icon, title, desc }) => (
            <article key={title} className="glass-card rounded-2xl p-6 transition-colors hover:border-cyan-400/30">
              <span className="grid h-11 w-11 place-items-center rounded-xl border border-cyan-400/20 bg-cyan-500/10 text-cyan-300">
                <Icon size={20} />
              </span>
              <h3 className="mt-4 font-display text-lg font-bold text-white">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{desc}</p>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
