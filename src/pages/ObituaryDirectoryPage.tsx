import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, RotateCcw } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { KERALA_DISTRICTS } from '../data/keralaLocations';
import { ObituaryCard } from '../components/ObituaryCard';

export const ObituaryDirectoryPage: React.FC = () => {
  const { obituaries, language, t } = usePortal();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [district, setDistrict] = useState(searchParams.get('district') || '');
  const [taluk, setTaluk] = useState(searchParams.get('taluk') || '');
  const [localBody, setLocalBody] = useState('');
  const [institution, setInstitution] = useState('');
  const [dateRange, setDateRange] = useState<'all' | '7d' | '30d'>('all');

  const selectedDistrictData = useMemo(
    () => KERALA_DISTRICTS.find((d) => d.id === district),
    [district]
  );

  const talukOptions = useMemo(() => selectedDistrictData?.taluks ?? [], [selectedDistrictData]);

  const localBodyOptions = useMemo(() => {
    if (!taluk) {
      return talukOptions.flatMap((tk) => tk.localBodies);
    }
    const found = talukOptions.find((tk) => tk.name === taluk);
    return found ? found.localBodies : [];
  }, [talukOptions, taluk]);

  const institutionOptions = useMemo(() => {
    if (!taluk) {
      return talukOptions.flatMap((tk) => tk.institutions);
    }
    const found = talukOptions.find((tk) => tk.name === taluk);
    return found ? found.institutions : [];
  }, [talukOptions, taluk]);

  const filteredObituaries = useMemo(() => {
    const q = query.trim().toLowerCase();
    const referenceTime = new Date('2026-12-15T23:59:59Z').getTime();

    return obituaries.filter((ob) => {
      if (district && ob.district !== district) return false;
      if (taluk && ob.taluk !== taluk) return false;
      if (localBody && ob.localBody !== localBody) return false;
      if (institution && ob.institutionName !== institution) return false;

      if (q) {
        const haystack = `${ob.fullName} ${ob.houseName} ${ob.taluk} ${ob.localBody} ${ob.institutionName}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      if (dateRange !== 'all') {
        const passTime = new Date(ob.passingDate).getTime();
        const diffDays = (referenceTime - passTime) / (1000 * 60 * 60 * 24);
        if (dateRange === '7d' && diffDays > 7) return false;
        if (dateRange === '30d' && diffDays > 30) return false;
      }

      return true;
    });
  }, [obituaries, district, taluk, localBody, institution, query, dateRange]);

  const handleReset = () => {
    setQuery('');
    setDistrict('');
    setTaluk('');
    setLocalBody('');
    setInstitution('');
    setDateRange('all');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="pb-8 border-b border-slate-200/80">
        <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#1E293B]">
          {t.directory.title}
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-slate-600 max-w-2xl">
          {t.directory.subtitle}
        </p>
      </div>

      {/* Cascading 14-District Filter Suite */}
      <section
        aria-label="Obituary Filters"
        className="mt-8 bg-white border border-slate-200/90 rounded-xl p-5 sm:p-6"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Name / Veettu Peru Search */}
          <div>
            <label htmlFor="dir-search" className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.directory.searchLabel}
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="dir-search"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.directory.searchPlaceholder}
                className="w-full pl-9 pr-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg focus:bg-white focus:border-[#B0893E]"
              />
            </div>
          </div>

          {/* District (all 14) */}
          <div>
            <label htmlFor="dir-district" className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.directory.districtLabel}
            </label>
            <select
              id="dir-district"
              value={district}
              onChange={(e) => {
                const next = e.target.value;
                setDistrict(next);
                setTaluk('');
                setLocalBody('');
                setInstitution('');
                if (next) setSearchParams({ district: next });
                else setSearchParams({});
              }}
              className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg focus:bg-white focus:border-[#B0893E]"
            >
              <option value="">{t.home.allDistricts}</option>
              {KERALA_DISTRICTS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d[language]} {d.isPilot ? `(${t.home.pilotActiveTag})` : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Taluk */}
          <div>
            <label htmlFor="dir-taluk" className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.directory.talukLabel}
            </label>
            <select
              id="dir-taluk"
              value={taluk}
              onChange={(e) => {
                setTaluk(e.target.value);
                setLocalBody('');
                setInstitution('');
              }}
              disabled={!district}
              className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg focus:bg-white focus:border-[#B0893E] disabled:opacity-50"
            >
              <option value="">{t.home.allTaluks}</option>
              {talukOptions.map((tk) => (
                <option key={tk.name} value={tk.name}>
                  {tk.name}
                </option>
              ))}
            </select>
          </div>

          {/* Panchayat / Municipality */}
          <div>
            <label htmlFor="dir-localbody" className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.directory.localBodyLabel}
            </label>
            <select
              id="dir-localbody"
              value={localBody}
              onChange={(e) => setLocalBody(e.target.value)}
              disabled={!district}
              className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg focus:bg-white focus:border-[#B0893E] disabled:opacity-50"
            >
              <option value="">{t.common.all}</option>
              {localBodyOptions.map((lb) => (
                <option key={lb} value={lb}>
                  {lb}
                </option>
              ))}
            </select>
          </div>

          {/* Parish / Temple / Mahallu */}
          <div>
            <label htmlFor="dir-institution" className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.directory.institutionLabel}
            </label>
            <select
              id="dir-institution"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              disabled={!district}
              className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg focus:bg-white focus:border-[#B0893E] disabled:opacity-50"
            >
              <option value="">{t.common.all}</option>
              {institutionOptions.map((inst) => (
                <option key={inst} value={inst}>
                  {inst}
                </option>
              ))}
            </select>
          </div>

          {/* Date Filter */}
          <div>
            <label htmlFor="dir-date" className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.directory.dateFilterLabel}
            </label>
            <select
              id="dir-date"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as 'all' | '7d' | '30d')}
              className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg focus:bg-white focus:border-[#B0893E]"
            >
              <option value="all">{t.directory.dateAll}</option>
              <option value="7d">{t.directory.date7Days}</option>
              <option value="30d">{t.directory.date30Days}</option>
            </select>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-600">
            <span className="font-semibold text-[#1E293B] tabular-nums">{filteredObituaries.length}</span>{' '}
            {t.directory.showingResults}
          </p>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#1E293B] px-3 py-1.5 rounded-lg border border-slate-200 hover:border-slate-300 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.directory.resetFilters}</span>
          </button>
        </div>
      </section>

      {/* Results Grid */}
      {filteredObituaries.length === 0 ? (
        <div className="mt-10 bg-white border border-slate-200/90 rounded-xl p-12 text-center">
          <h2 className="font-serif text-2xl font-semibold text-[#1E293B]">
            {t.directory.noResultsTitle}
          </h2>
          <p className="mt-2 text-sm text-slate-600">{t.directory.noResultsBody}</p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-5 px-4 py-2 text-xs font-semibold text-white bg-[#1E293B] hover:bg-[#334155] rounded-lg cursor-pointer"
          >
            {t.directory.resetFilters}
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredObituaries.map((ob) => (
            <ObituaryCard key={ob.id} obituary={ob} />
          ))}
        </div>
      )}
    </div>
  );
};
