import { ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import Brand from './Brand.jsx';
import { useBusinessProfile } from '../context/BusinessProfileContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function Footer() {
  const { t } = useLanguage();
  const { businessProfile } = useBusinessProfile();
  const businessName = businessProfile?.businessName || 'RDS COMPUTER';
  const tagline = businessProfile?.tagline || 'POWERING YOUR DIGITAL WORLD.';

  return (
    <footer className="border-t border-white/10 bg-[#030611] py-10 text-slate-300">
      <div className="container-rds">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div>
            <Brand />
            <p className="mt-3 flex items-center gap-2 text-xs text-slate-400">
              <ShieldCheck size={15} className="shrink-0 text-cyan-400" />
              <span>{t('footer.specialty')}</span>
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-400">
            <Link to="/" className="transition-colors hover:text-cyan-300">
              {t('nav.home')}
            </Link>
            <Link to="/products" className="transition-colors hover:text-cyan-300">
              {t('nav.products')}
            </Link>
            <Link to="/about" className="transition-colors hover:text-cyan-300">
              {t('nav.about')}
            </Link>
            <Link to="/contact" className="transition-colors hover:text-cyan-300">
              {t('nav.contact')}
            </Link>
          </nav>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
          <span>© {new Date().getFullYear()} {businessName}. {t('footer.rights')}</span>
          <span>{tagline}</span>
        </div>
      </div>
    </footer>
  );
}
