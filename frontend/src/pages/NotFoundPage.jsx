import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useSEO } from '../utils/seo.js';

export default function NotFoundPage() {
  const { t } = useLanguage();

  useSEO({
    title: `${t('notFound.title')} | RDS COMPUTER`,
    description: t('notFound.desc'),
  });

  return (
    <main className="grid min-h-[75vh] place-items-center bg-[#040814] px-4 pt-24 pb-16 text-center">
      <div className="glass-card max-w-md rounded-3xl p-10">
        <span className="font-display text-7xl font-extrabold text-gradient-electric">404</span>
        <h1 className="mt-3 font-display text-2xl font-bold text-white">{t('notFound.title')}</h1>
        <p className="mt-2 text-sm text-slate-400">{t('notFound.desc')}</p>
        <Link to="/" className="btn-primary-tech mt-6">
          <ArrowLeft size={16} />
          <span>{t('notFound.btn')}</span>
        </Link>
      </div>
    </main>
  );
}
