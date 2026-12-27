import { motion } from 'framer-motion';
import { Clock, ExternalLink, Globe, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import WhatsAppButton from '../components/WhatsAppButton.jsx';
import {
  formatBusinessAddress,
  formatBusinessHours,
  useBusinessProfile,
} from '../context/BusinessProfileContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useSEO } from '../utils/seo.js';

export default function ContactPage() {
  const { t } = useLanguage();
  const { businessProfile } = useBusinessProfile();
  const businessName = businessProfile?.businessName || 'RDS COMPUTER';
  const fullAddress = formatBusinessAddress(businessProfile);
  const hoursText = formatBusinessHours(businessProfile);
  const phone = businessProfile?.supportPhone || businessProfile?.mobileNumber || '';
  const whatsapp = businessProfile?.supportWhatsapp || businessProfile?.whatsappNumber || '';
  const email = businessProfile?.supportEmail || '';
  const mapsUrl = businessProfile?.googleMapsUrl || '';
  const websiteUrl = businessProfile?.websiteUrl || '';

  useSEO({
    title: `Contact Us | ${businessName}`,
    description: `Get in touch with ${businessName} for laptop, desktop, repair, and accessory enquiries.`,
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
            {t('contact.eyebrow')}
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-white sm:text-4xl">
            {t('contact.title')}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-400">
            {t('contact.subtitle')}
          </p>
        </motion.div>

        <div className="grid gap-5 md:grid-cols-3">
          {whatsapp && (
            <section className="glass-card flex flex-col rounded-2xl border-cyan-400/25 p-6">
              <span className="grid h-12 w-12 place-items-center rounded-xl border border-emerald-400/20 bg-emerald-500/15 text-emerald-300">
                <MessageCircle size={22} />
              </span>
              <h2 className="mt-5 font-display text-xl font-bold text-white">
                {t('contact.whatsappTitle')}
              </h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-400">
                {t('contact.whatsappDesc')}
              </p>
              <div className="mt-6">
                <WhatsAppButton className="w-full" />
              </div>
            </section>
          )}

          {(fullAddress || hoursText || mapsUrl) && (
            <section className="glass-card flex flex-col rounded-2xl p-6">
              <span className="grid h-12 w-12 place-items-center rounded-xl border border-cyan-400/20 bg-blue-500/15 text-cyan-300">
                <MapPin size={22} />
              </span>
              <h2 className="mt-5 font-display text-xl font-bold text-white">
                {t('contact.visitTitle')}
              </h2>
              {fullAddress && (
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{fullAddress}</p>
              )}
              {hoursText && (
                <p className="mt-3 flex items-center gap-2 text-xs text-slate-400">
                  <Clock size={14} className="shrink-0 text-cyan-400" />
                  <span>{hoursText}</span>
                </p>
              )}
              {mapsUrl && (
                <div className="mt-auto pt-6">
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-ghost-tech w-full text-xs"
                  >
                    <MapPin size={15} />
                    <span>{t('action.directions')}</span>
                    <ExternalLink size={13} />
                  </a>
                </div>
              )}
            </section>
          )}

          {(phone || email || websiteUrl) && (
            <section className="glass-card flex flex-col rounded-2xl p-6">
              <span className="grid h-12 w-12 place-items-center rounded-xl border border-violet-400/20 bg-violet-500/15 text-violet-300">
                <Phone size={22} />
              </span>
              <h2 className="mt-5 font-display text-xl font-bold text-white">
                {t('contact.directTitle')}
              </h2>
              <div className="mt-3 flex-1 space-y-2.5 text-sm text-slate-300">
                {phone && <p>{phone}</p>}
                {email && <p className="break-all text-xs text-slate-400">{email}</p>}
                {websiteUrl && (
                  <p className="truncate text-xs text-cyan-300">
                    {websiteUrl.replace(/^https?:\/\//i, '')}
                  </p>
                )}
              </div>
              <div className="mt-6 flex flex-wrap gap-2.5">
                {phone && (
                  <a
                    href={`tel:${phone.replace(/[^\d+]/g, '')}`}
                    className="btn-primary-tech flex-1 py-2.5 text-xs"
                  >
                    <Phone size={15} />
                    <span>{t('action.callNow')}</span>
                  </a>
                )}
                {email && (
                  <a href={`mailto:${email}`} className="btn-ghost-tech flex-1 py-2.5 text-xs">
                    <Mail size={15} />
                    <span>{t('action.emailUs')}</span>
                  </a>
                )}
                {websiteUrl && (
                  <a
                    href={websiteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-ghost-tech w-full py-2.5 text-xs"
                  >
                    <Globe size={15} />
                    <span>{t('action.website')}</span>
                  </a>
                )}
              </div>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
