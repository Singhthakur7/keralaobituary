import React from 'react';
import { Link } from 'react-router-dom';
import { Phone } from 'lucide-react';
import { usePortal } from '../context/PortalContext';

export const Footer: React.FC = () => {
  const { t } = usePortal();

  return (
    <footer className="bg-white border-t border-slate-200/80 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-slate-200/70">
          <div className="md:col-span-5 space-y-4">
            <Link to="/" className="font-serif text-2xl font-semibold text-[#1E293B]">
              {t.brandName}
            </Link>
            <p className="text-sm text-slate-600 leading-relaxed max-w-md">{t.footer.tagline}</p>
            <div className="pt-2 flex flex-wrap items-center gap-3 text-sm text-[#1E293B]">
              <a
                href="tel:+914812560108"
                className="inline-flex items-center gap-2 font-medium hover:text-[#B0893E] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#B0893E]" />
                <span className="tabular-nums">{t.helpline.callNow}</span>
              </a>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span className="text-xs text-slate-500">{t.helpline.availability}</span>
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-500">
              {t.footer.quickLinksTitle}
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li>
                <Link to="/" className="hover:text-[#1E293B] transition-colors">{t.nav.home}</Link>
              </li>
              <li>
                <Link to="/obituaries" className="hover:text-[#1E293B] transition-colors">{t.nav.directory}</Link>
              </li>
              <li>
                <Link to="/funeral-services" className="hover:text-[#1E293B] transition-colors">{t.nav.services}</Link>
              </li>
              <li>
                <Link to="/nri-emergency" className="hover:text-[#1E293B] transition-colors">{t.nav.nriCare}</Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-500">
              {t.footer.portalsTitle}
            </h3>
            <ul className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm text-slate-600">
              <li>
                <Link to="/submit-obituary" className="hover:text-[#1E293B] transition-colors">{t.nav.submitNotice}</Link>
              </li>
              <li>
                <Link to="/verification" className="hover:text-[#1E293B] transition-colors">Track Verification</Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-[#1E293B] transition-colors">{t.nav.login}</Link>
              </li>
              <li>
                <Link to="/account" className="hover:text-[#1E293B] transition-colors">{t.nav.account}</Link>
              </li>
              <li>
                <Link to="/agency" className="hover:text-[#1E293B] transition-colors">{t.nav.agency}</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-500">
          <p className="max-w-2xl leading-relaxed">{t.footer.disclaimer}</p>
          <p className="shrink-0">{t.footer.copyright}</p>
        </div>
      </div>
    </footer>
  );
};
