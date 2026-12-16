import React, { useMemo, useState } from 'react';
import { Phone, Globe2, Newspaper, FileCheck, HeartHandshake, Check, Info } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { KERALA_DISTRICTS } from '../data/keralaLocations';
import { DistrictId, NewspaperAdRequest } from '../types/portal';

const NEWSPAPERS: NewspaperAdRequest['newspaper'][] = [
  'Malayala Manorama',
  'Mathrubhumi',
  'Deepika',
  'Madhyamam',
];

const EDITIONS = [
  'Kottayam Edition',
  'Kochi / Ernakulam Edition',
  'Thiruvananthapuram Edition',
  'Kozhikode Edition',
  'Thrissur Edition',
  'All Kerala Combined Editions',
];

const AD_SIZES: { label: NewspaperAdRequest['adSize']; baseMultiplier: number }[] = [
  { label: 'Brief Notice (4x4 cm)', baseMultiplier: 1 },
  { label: 'Standard Portrait (6x8 cm)', baseMultiplier: 2.1 },
  { label: 'Family Feature (8x12 cm)', baseMultiplier: 3.6 },
];

const BASE_TARIFFS: Record<NewspaperAdRequest['newspaper'], number> = {
  'Malayala Manorama': 4200,
  Mathrubhumi: 3900,
  Deepika: 2100,
  Madhyamam: 2400,
};

export const NriEmergencyPage: React.FC = () => {
  const { obituaries, adminConfig, language, t, addNriRequest, addNewspaperAd } = usePortal();

  // NRI Emergency Coordination Form state
  const [callerName, setCallerName] = useState('');
  const [country, setCountry] = useState('UAE / Gulf');
  const [phoneWhatsapp, setPhoneWhatsapp] = useState('');
  const [nriDistrict, setNriDistrict] = useState<DistrictId>('kottayam');
  const [nriDeceased, setNriDeceased] = useState('');
  const [assistanceNeeded, setAssistanceNeeded] = useState(
    'Airport COK repatriation pickup, freezer unit & Kottayam parish coordination'
  );
  const [urgency, setUrgency] = useState<'Immediate' | 'Within 24 Hours' | 'Planning'>('Immediate');
  const [nriTicketId, setNriTicketId] = useState<string | null>(null);

  // Newspaper Ad Forwarder state
  const [linkedSlug, setLinkedSlug] = useState('');
  const [adDeceasedName, setAdDeceasedName] = useState('');
  const [newspaper, setNewspaper] = useState<NewspaperAdRequest['newspaper']>('Malayala Manorama');
  const [edition, setEdition] = useState(EDITIONS[0]);
  const [adSize, setAdSize] = useState<NewspaperAdRequest['adSize']>('Standard Portrait (6x8 cm)');
  const [adContactName, setAdContactName] = useState('');
  const [adContactPhone, setAdContactPhone] = useState('');
  const [publishDate, setPublishDate] = useState('2026-12-16');
  const [adReceiptId, setAdReceiptId] = useState<string | null>(null);

  const estimatedTariffInr = useMemo(() => {
    const base = BASE_TARIFFS[newspaper];
    const sizeObj = AD_SIZES.find((s) => s.label === adSize);
    const sizeMult = sizeObj ? sizeObj.baseMultiplier : 1;
    const editionMult = edition === 'All Kerala Combined Editions' ? 4.5 : 1;
    return Math.round((base * sizeMult * editionMult) / 100) * 100;
  }, [newspaper, adSize, edition]);

  const handleNriSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!callerName.trim() || !phoneWhatsapp.trim()) return;
    const saved = addNriRequest({
      callerName: callerName.trim(),
      country,
      phoneWhatsapp: phoneWhatsapp.trim(),
      district: nriDistrict,
      deceasedName: nriDeceased.trim() || 'To be confirmed on call',
      assistanceNeeded: assistanceNeeded.trim(),
      urgency,
    });
    setNriTicketId(saved.id);
    setCallerName('');
    setPhoneWhatsapp('');
    setNriDeceased('');
  };

  const handleSelectExistingObituary = (slug: string) => {
    setLinkedSlug(slug);
    const found = obituaries.find((o) => o.slug === slug);
    if (found) {
      setAdDeceasedName(`${found.fullName} (${found.houseName}, ${found.taluk})`);
    }
  };

  const handleAdSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adDeceasedName.trim() || !adContactName.trim() || !adContactPhone.trim()) return;
    const saved = addNewspaperAd({
      obituarySlug: linkedSlug || undefined,
      deceasedName: adDeceasedName.trim(),
      newspaper,
      edition,
      adSize,
      estimatedTariffInr,
      contactName: adContactName.trim(),
      contactPhone: adContactPhone.trim(),
      publishDate,
    });
    setAdReceiptId(saved.id);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
      <div className="pb-8 border-b border-slate-200/80 space-y-4">
        <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#1E293B]">
          {t.nri.title}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-3xl">{t.nri.subtitle}</p>
        <div className="p-4 rounded-xl bg-[#F3EFE6] border border-[#B0893E]/35 flex items-start gap-3 text-xs sm:text-sm text-[#1E293B]">
          <Info className="w-4 h-4 text-[#8E6D2F] mt-0.5 shrink-0" />
          <p className="leading-relaxed">{t.nri.disclaimerBanner}</p>
        </div>
      </div>

      {/* Section 1: 24x7 NRI Emergency Helpline + Coordination Request Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section className="lg:col-span-5 bg-[#1E293B] text-white rounded-2xl p-7 sm:p-8 space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#E5C88B]">
              24x7 Single-Helpline Desk
            </p>
            <h2 className="font-serif text-3xl font-semibold leading-tight">
              {t.nri.helplineCardTitle}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Whether you are calling from the Gulf, UK, Europe, North America, or Australia, one coordinator in Kottayam manages airport reception (COK / TRV / CCJ), freezer placement, local parish/temple/mahallu scheduling, and live streaming.
            </p>
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-700/80 text-sm">
            <a
              href={`tel:${adminConfig.helplinePhone.replace(/\s+/g, '')}`}
              className="flex items-center justify-between p-3.5 rounded-xl bg-white/10 hover:bg-white/15 transition-colors"
            >
              <span className="flex items-center gap-2.5 font-medium">
                <Phone className="w-4 h-4 text-[#E5C88B]" />
                <span>24x7 Kerala Emergency Line</span>
              </span>
              <span className="font-semibold tabular-nums">{adminConfig.helplinePhone}</span>
            </a>

            <a
              href={`https://wa.me/${adminConfig.nriHelplinePhone.replace(/[^0-9]/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3.5 rounded-xl bg-white/10 hover:bg-white/15 transition-colors"
            >
              <span className="flex items-center gap-2.5 font-medium">
                <Globe2 className="w-4 h-4 text-[#E5C88B]" />
                <span>International NRI WhatsApp</span>
              </span>
              <span className="font-semibold tabular-nums">{adminConfig.nriHelplinePhone}</span>
            </a>
          </div>
        </section>

        <section className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1E293B]">
            {t.nri.helplineFormTitle}
          </h2>

          <form onSubmit={handleNriSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Your Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={callerName}
                  onChange={(e) => setCallerName(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Current Country / Region
                </label>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                >
                  <option>UAE / Gulf</option>
                  <option>United Kingdom / Ireland</option>
                  <option>USA / Canada</option>
                  <option>Australia / New Zealand</option>
                  <option>Europe</option>
                  <option>Singapore / Asia</option>
                  <option>India (Outside Kerala)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  WhatsApp / International Phone *
                </label>
                <input
                  type="tel"
                  required
                  value={phoneWhatsapp}
                  onChange={(e) => setPhoneWhatsapp(e.target.value)}
                  placeholder="+971 / +44 / +1 ..."
                  className="w-full px-3.5 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Destination Kerala District
                </label>
                <select
                  value={nriDistrict}
                  onChange={(e) => setNriDistrict(e.target.value as DistrictId)}
                  className="w-full px-3.5 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                >
                  {KERALA_DISTRICTS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d[language]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Name of Deceased (Optional)
                </label>
                <input
                  type="text"
                  value={nriDeceased}
                  onChange={(e) => setNriDeceased(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Urgency
                </label>
                <select
                  value={urgency}
                  onChange={(e) =>
                    setUrgency(e.target.value as 'Immediate' | 'Within 24 Hours' | 'Planning')
                  }
                  className="w-full px-3.5 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                >
                  <option value="Immediate">Immediate (Emergency)</option>
                  <option value="Within 24 Hours">Within 24 Hours</option>
                  <option value="Planning">Advance Repatriation Planning</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Coordination Required
              </label>
              <textarea
                rows={3}
                value={assistanceNeeded}
                onChange={(e) => setAssistanceNeeded(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
              />
            </div>

            <button
              type="submit"
              className="px-5 py-3 text-sm font-semibold text-white bg-[#1E293B] hover:bg-[#334155] rounded-lg transition-colors cursor-pointer"
            >
              {t.nri.submitNriRequest}
            </button>

            {nriTicketId && (
              <p className="text-xs font-medium text-[#15803D] flex items-center gap-1.5">
                <Check className="w-4 h-4" />
                <span>
                  {t.nri.nriRequestLogged} (Ticket: <strong className="tabular-nums">{nriTicketId}</strong>)
                </span>
              </p>
            )}
          </form>
        </section>
      </div>

      {/* Section 2: One-Click Newspaper Obituary Ad Forwarder */}
      <section className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 lg:p-10">
        <div className="flex items-start gap-3 pb-6 border-b border-slate-100">
          <Newspaper className="w-6 h-6 text-[#B0893E] mt-1 shrink-0" />
          <div>
            <h2 className="font-serif text-3xl font-semibold text-[#1E293B]">
              {t.nri.newspaperTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{t.nri.newspaperSubtitle}</p>
          </div>
        </div>

        <form onSubmit={handleAdSubmit} className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Pre-fill From Verified Portal Obituary (Optional)
              </label>
              <select
                value={linkedSlug}
                onChange={(e) => handleSelectExistingObituary(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
              >
                <option value="">-- Enter Details Manually --</option>
                {obituaries.map((ob) => (
                  <option key={ob.id} value={ob.slug}>
                    {ob.fullName} — {ob.houseName} ({ob.taluk})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Deceased Name & House Name *
              </label>
              <input
                type="text"
                required
                value={adDeceasedName}
                onChange={(e) => setAdDeceasedName(e.target.value)}
                placeholder="e.g., Adv. Thomas Kurian (Kallupurackal, Kumarakom)"
                className="w-full px-3.5 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-600 mb-2">
                {t.nri.selectNewspaper}
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {NEWSPAPERS.map((paper) => (
                  <button
                    key={paper}
                    type="button"
                    onClick={() => setNewspaper(paper)}
                    className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                      newspaper === paper
                        ? 'bg-[#1E293B] text-white border-[#1E293B]'
                        : 'bg-[#FAF9F6] text-slate-700 border-slate-200 hover:border-[#B0893E]'
                    }`}
                  >
                    {paper}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {t.nri.selectEdition}
                </label>
                <select
                  value={edition}
                  onChange={(e) => setEdition(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                >
                  {EDITIONS.map((ed) => (
                    <option key={ed} value={ed}>
                      {ed}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {t.nri.selectSize}
                </label>
                <select
                  value={adSize}
                  onChange={(e) => setAdSize(e.target.value as NewspaperAdRequest['adSize'])}
                  className="w-full px-3.5 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                >
                  {AD_SIZES.map((sz) => (
                    <option key={sz.label} value={sz.label}>
                      {sz.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Publish Date
                </label>
                <input
                  type="date"
                  value={publishDate}
                  onChange={(e) => setPublishDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Contact Name *
                </label>
                <input
                  type="text"
                  required
                  value={adContactName}
                  onChange={(e) => setAdContactName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Contact Phone *
                </label>
                <input
                  type="tel"
                  required
                  value={adContactPhone}
                  onChange={(e) => setAdContactPhone(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
              </div>
            </div>
          </div>

          {/* Tariff Preview Card */}
          <div className="lg:col-span-5 bg-[#FAF9F6] border border-slate-200/90 rounded-xl p-6 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8E6D2F]">
                Tariff & Edition Preview
              </p>
              <dl className="divide-y divide-slate-200/70 text-sm">
                <div className="py-2.5 flex justify-between gap-2">
                  <dt className="text-slate-500">Publication</dt>
                  <dd className="font-semibold text-[#1E293B]">{newspaper}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-2">
                  <dt className="text-slate-500">Edition</dt>
                  <dd className="font-medium text-[#1E293B] text-right">{edition}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-2">
                  <dt className="text-slate-500">Format</dt>
                  <dd className="font-medium text-[#1E293B] text-right">{adSize}</dd>
                </div>
                <div className="py-3 flex justify-between items-baseline gap-2">
                  <dt className="text-slate-600 font-semibold">{t.nri.estimatedTariff}</dt>
                  <dd className="font-serif text-3xl font-semibold text-[#1E293B] tabular-nums">
                    ₹{estimatedTariffInr.toLocaleString('en-IN')}
                  </dd>
                </div>
              </dl>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Indicative print desk tariff (excl. 5% GST). Final artwork proof and payment link are shared via WhatsApp before print deadline (7:00 PM IST).
              </p>
            </div>

            <div className="space-y-3">
              <button
                type="submit"
                className="w-full py-3 text-sm font-semibold text-white bg-[#1E293B] hover:bg-[#334155] rounded-lg transition-colors cursor-pointer"
              >
                {t.nri.forwardToDesk}
              </button>

              {adReceiptId && (
                <p className="text-xs font-medium text-[#15803D] flex items-center gap-1.5">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>
                    {t.nri.newspaperForwarded} (Ref: <strong className="tabular-nums">{adReceiptId}</strong>)
                  </span>
                </p>
              )}
            </div>
          </div>
        </form>
      </section>

      {/* Section 3: K-SMART / Repatriation Guidance & Free Grief Counseling Helplines */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex items-start gap-3">
            <FileCheck className="w-5 h-5 text-[#B0893E] mt-1 shrink-0" />
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1E293B]">
                {t.nri.ksmartTitle}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Partner guidance only · Not an official Government of Kerala portal
              </p>
            </div>
          </div>

          <ol className="space-y-4 text-sm text-slate-700">
            <li className="pb-3 border-b border-slate-100">
              <strong className="text-[#1E293B] block">01. Medical Certification of Cause of Death (Form 4 / 4A)</strong>
              <span className="text-xs text-slate-600">
                Obtain signed hospital Form 4 (or attending physician Form 4A for home passing) along with Aadhaar/Passport copy of the deceased.
              </span>
            </li>
            <li className="pb-3 border-b border-slate-100">
              <strong className="text-[#1E293B] block">02. Local Body K-SMART Registration (Within 21 Days)</strong>
              <span className="text-xs text-slate-600">
                Death registration in Kerala Panchayats, Municipalities, and Corporations is processed online via the official Kerala LSGD K-SMART portal.
              </span>
            </li>
            <li>
              <strong className="text-[#1E293B] block">03. International Mortal Remains Repatriation (Embassy NOC)</strong>
              <span className="text-xs text-slate-600">
                Requires local death certificate, embalming & non-communicable disease clearance, cancelled passport, Indian Embassy/Consulate NOC, and airway bill for COK/TRV/CCJ cargo clearance.
              </span>
            </li>
          </ol>
        </section>

        <section className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex items-start gap-3">
            <HeartHandshake className="w-5 h-5 text-[#15803D] mt-1 shrink-0" />
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1E293B]">
                {t.nri.griefTitle}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Independent community & national partner helplines · Confidential & Free
              </p>
            </div>
          </div>

          <div className="divide-y divide-slate-100 text-sm">
            <div className="py-3.5 flex items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-[#1E293B]">DISHA Kerala 24x7 Health & Counselling</p>
                <p className="text-xs text-slate-500">Malayalam & English · State Community Guidance</p>
              </div>
              <a
                href="tel:1056"
                className="font-semibold text-[#1E293B] hover:text-[#B0893E] tabular-nums whitespace-nowrap"
              >
                1056 / 0471 255 2056
              </a>
            </div>
            <div className="py-3.5 flex items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-[#1E293B]">Tele-MANAS Mental Health & Bereavement</p>
                <p className="text-xs text-slate-500">24x7 Free Multilingual Support (EN / ML / HI)</p>
              </div>
              <a
                href="tel:14416"
                className="font-semibold text-[#1E293B] hover:text-[#B0893E] tabular-nums whitespace-nowrap"
              >
                14416
              </a>
            </div>
            <div className="py-3.5 flex items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-[#1E293B]">Maithri Kochi Listening Support</p>
                <p className="text-xs text-slate-500">Volunteer Emotional & Grief Listening Desk</p>
              </div>
              <a
                href="tel:+914842540530"
                className="font-semibold text-[#1E293B] hover:text-[#B0893E] tabular-nums whitespace-nowrap"
              >
                +91 484 254 0530
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
