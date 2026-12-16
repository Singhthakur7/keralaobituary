import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { Language } from '../types/portal';

const LANG_OPTIONS: { code: Language; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'ml', label: 'മലയാളം' },
  { code: 'hi', label: 'हिन्दी' },
];

export const Navbar: React.FC = () => {
  const { language, setLanguage, t } = usePortal();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { to: '/obituaries', label: t.nav.directory },
    { to: '/funeral-services', label: t.nav.services },
    { to: '/nri-emergency', label: t.nav.nriCare },
    { to: '/submit-obituary', label: t.nav.submitNotice },
  ];

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Single-line editorial wordmark */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-[#1E293B] whitespace-nowrap shrink-0 hover:text-[#B0893E] transition-colors"
        >
          {t.brandName}
        </Link>

        {/* Zone 2: Concise single-line nav links */}
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                isActive(link.to)
                  ? 'text-[#1E293B] border-[#B0893E]'
                  : 'border-transparent hover:text-[#1E293B] hover:border-slate-300'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Zone 3: 3-Language Switcher + Mobile menu trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex items-center p-0.5 rounded-lg bg-[#F3EFE6] border border-slate-200/80"
          >
            {LANG_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => setLanguage(opt.code)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  language === opt.code
                    ? 'bg-white text-[#1E293B] shadow-xs'
                    : 'text-slate-600 hover:text-[#1E293B]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="lg:hidden p-2 rounded-lg text-[#1E293B] hover:bg-[#F3EFE6] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-4 space-y-1">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm font-medium text-[#1E293B] hover:bg-[#FAF9F6]"
          >
            {t.nav.home}
          </Link>
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMobileOpen(false)}
              className={`block px-3 py-2.5 rounded-lg text-sm font-medium ${
                isActive(link.to)
                  ? 'bg-[#FAF9F6] text-[#B0893E]'
                  : 'text-[#1E293B] hover:bg-[#FAF9F6]'
              }`}
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-3 mt-2 border-t border-slate-100 grid grid-cols-2 gap-2">
            <Link
              to="/login"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-[#1E293B] bg-[#FAF9F6] rounded-md text-center"
            >
              {t.nav.login}
            </Link>
            <Link
              to="/account"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-[#1E293B] bg-[#FAF9F6] rounded-md text-center"
            >
              {t.nav.account}
            </Link>
            <Link
              to="/agency"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-[#1E293B] bg-[#FAF9F6] rounded-md text-center"
            >
              {t.nav.agency}
            </Link>
            <Link
              to="/verification"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-[#1E293B] bg-[#FAF9F6] rounded-md text-center"
            >
              Track Verification
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
