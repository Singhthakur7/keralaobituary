import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Phone, Search, ArrowRight, Globe2 } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { KERALA_DISTRICTS } from '../data/keralaLocations';
import { HERO_BACKWATERS_IMAGE } from '../data/seedData';
import { DistrictId } from '../types/portal';
import { ObituaryCard } from '../components/ObituaryCard';

export const HomePage: React.FC = () => {
  const { obituaries, language, t, getSiteMediaUrl, adminConfig } = usePortal();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [district, setDistrict] = useState<string>('');
  const [taluk, setTaluk] = useState<string>('');

  const availableTaluks = useMemo(() => {
    if (!district) return [];
    const found = KERALA_DISTRICTS.find((d) => d.id === district);
    return found ? found.taluks : [];
  }, [district]);

  const districtCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const ob of obituaries) {
      map[ob.district] = (map[ob.district] || 0) + 1;
    }
    return map;
  }, [obituaries]);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (district) params.set('district', district);
    if (taluk) params.set('taluk', taluk);
    navigate(`/obituaries${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const handleDistrictClick = (id: DistrictId) => {
    navigate(`/obituaries?district=${id}`);
  };

  const latestObituaries = obituaries.slice(0, 8);
  const heroBannerUrl = getSiteMediaUrl('hero_backwaters_banner', HERO_BACKWATERS_IMAGE);

  return (
    <div>
      {/* 24x7 Emergency & NRI Operational Utility Strip */}
      <div className="bg-[#1E293B] text-[#FAF9F6] border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-semibold text-[#E5C88B]">{t.helpline.label}</span>
            <span className="text-slate-500 hidden sm:inline" aria-hidden="true">·</span>
            <span className="text-slate-300 hidden md:inline">{t.helpline.availability}</span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href={`tel:${adminConfig.helplinePhone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-[#E5C88B] transition-colors tabular-nums whitespace-nowrap"
            >
              <Phone className="w-3.5 h-3.5 text-[#E5C88B]" />
              <span>{adminConfig.helplinePhone || t.helpline.callNow}</span>
            </a>
            <Link
              to="/nri-emergency"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#E5C88B] hover:text-white transition-colors whitespace-nowrap"
            >
              <Globe2 className="w-3.5 h-3.5" />
              <span>{t.nav.nriCare}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Serene Editorial Hero */}
      <section className="relative overflow-hidden bg-[#1E293B]">
        <div className="absolute inset-0">
          <img
            src={heroBannerUrl}
            alt="Serene dawn over Kerala backwaters in Kottayam"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#1E293B]/75 via-[#1E293B]/65 to-[#1E293B]/90" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-22 lg:py-24">
          <div className="max-w-3xl">
            <p className="text-xs sm:text-sm font-medium tracking-wide text-[#E5C88B]">
              {t.home.pilotIndicator}
            </p>
            <h1 className="mt-4 font-serif text-3xl sm:text-5xl lg:text-[3.35rem] font-semibold text-white leading-[1.15]">
              {t.home.heroTitle}
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl">
              {t.home.heroSubtitle}
            </p>
          </div>

          {/* Quick Search Panel */}
          <form
            onSubmit={handleQuickSearch}
            className="mt-10 bg-white rounded-xl p-4 sm:p-5 shadow-lg border border-slate-200/80"
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-5 relative">
                <label htmlFor="hero-search" className="sr-only">
                  {t.home.searchPlaceholder}
                </label>
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="hero-search"
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.home.searchPlaceholder}
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm text-[#1E293B] bg-[#FAF9F6] border border-slate-200 rounded-lg focus:bg-white focus:border-[#B0893E]"
                />
              </div>

              <div className="md:col-span-3">
                <label htmlFor="hero-district" className="sr-only">
                  {t.directory.districtLabel}
                </label>
                <select
                  id="hero-district"
                  value={district}
                  onChange={(e) => {
                    setDistrict(e.target.value);
                    setTaluk('');
                  }}
                  className="w-full px-3.5 py-2.5 text-sm text-[#1E293B] bg-[#FAF9F6] border border-slate-200 rounded-lg focus:bg-white focus:border-[#B0893E]"
                >
                  <option value="">{t.home.allDistricts}</option>
                  {KERALA_DISTRICTS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d[language]} {d.isPilot ? `(${t.home.pilotActiveTag})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label htmlFor="hero-taluk" className="sr-only">
                  {t.directory.talukLabel}
                </label>
                <select
                  id="hero-taluk"
                  value={taluk}
                  onChange={(e) => setTaluk(e.target.value)}
                  disabled={!district}
                  className="w-full px-3.5 py-2.5 text-sm text-[#1E293B] bg-[#FAF9F6] border border-slate-200 rounded-lg focus:bg-white focus:border-[#B0893E] disabled:opacity-50"
                >
                  <option value="">{t.home.allTaluks}</option>
                  {availableTaluks.map((tk) => (
                    <option key={tk.name} value={tk.name}>
                      {tk.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="w-full h-full min-h-[42px] px-4 py-2.5 text-sm font-semibold text-white bg-[#1E293B] hover:bg-[#334155] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  {t.home.searchButton}
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* 14-District Selector Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200/80">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1E293B]">
              {t.home.districtSectionTitle}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
              {t.home.districtSectionSubtitle}
            </p>
          </div>
          <Link
            to="/obituaries"
            className="text-sm font-semibold text-[#8E6D2F] hover:text-[#1E293B] inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <span>{t.home.viewAllObituaries}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
          {KERALA_DISTRICTS.map((dist) => {
            const count = districtCounts[dist.id] || 0;
            return (
              <button
                key={dist.id}
                type="button"
                onClick={() => handleDistrictClick(dist.id)}
                className={`text-left p-4 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between min-h-[104px] ${
                  dist.isPilot
                    ? 'bg-white border-[#B0893E] ring-1 ring-[#B0893E]/25 hover:bg-[#FAF9F6]'
                    : 'bg-white border-slate-200/90 hover:border-[#B0893E]/60 hover:bg-[#FAF9F6]'
                }`}
              >
                <div>
                  <div className="font-medium text-sm text-[#1E293B] leading-snug">
                    {dist[language]}
                  </div>
                  {language !== 'en' && (
                    <div className="text-[11px] text-slate-400 mt-0.5">{dist.en}</div>
                  )}
                </div>

                <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                  <span
                    className={
                      dist.isPilot ? 'font-semibold text-[#15803D]' : 'text-slate-500'
                    }
                  >
                    {dist.isPilot ? t.home.pilotActiveTag : t.home.readyTag}
                  </span>
                  <span className="tabular-nums font-semibold text-slate-700">
                    {count}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Latest Verified Obituaries */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200/80">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1E293B]">
              {t.home.latestTitle}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600">{t.home.latestSubtitle}</p>
          </div>
          <Link
            to="/obituaries"
            className="text-sm font-semibold text-[#1E293B] hover:text-[#B0893E] inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <span>{t.home.viewAllObituaries}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {latestObituaries.map((ob) => (
            <ObituaryCard key={ob.id} obituary={ob} />
          ))}
        </div>
      </section>

      {/* Coordinated Funeral Services & NRI Desk Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="bg-white border border-slate-200/90 rounded-2xl p-8 sm:p-10 lg:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl">
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1E293B]">
              {t.home.servicesBannerTitle}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              {t.home.servicesBannerBody}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/funeral-services"
              className="px-5 py-3 rounded-lg text-sm font-semibold text-white bg-[#1E293B] hover:bg-[#334155] transition-colors whitespace-nowrap"
            >
              {t.home.exploreServices}
            </Link>
            <Link
              to="/nri-emergency"
              className="px-5 py-3 rounded-lg text-sm font-semibold text-[#1E293B] bg-[#FAF9F6] border border-slate-300 hover:border-[#B0893E] transition-colors whitespace-nowrap"
            >
              {t.home.nriBannerCta}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
