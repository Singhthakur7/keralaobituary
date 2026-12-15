import React, { useMemo, useState } from 'react';
import { Check, Phone, MessageCircle, CalendarCheck, X } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { KERALA_DISTRICTS, getDistrictName } from '../data/keralaLocations';
import { DistrictId, FuneralAgency, ServiceCategory } from '../types/portal';

const ALL_CATEGORIES: ServiceCategory[] = [
  'ambulance_hearse',
  'freezer_box',
  'pandal_seating',
  'florists',
  'event_companies',
  'catering',
  'livestream_crews',
  'cemetery_coordination',
];

export const FuneralServicesPage: React.FC = () => {
  const { agencies, language, t, addServiceBooking } = usePortal();

  const [selectedDistrict, setSelectedDistrict] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory | ''>('');

  // Booking Modal state
  const [bookingAgency, setBookingAgency] = useState<FuneralAgency | null>(null);
  const [bookingCategory, setBookingCategory] = useState<ServiceCategory>('ambulance_hearse');
  const [requesterName, setRequesterName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [preferredTime, setPreferredTime] = useState('Immediate / Within 1 Hour');
  const [notes, setNotes] = useState('');
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  const filteredAgencies = useMemo(() => {
    return agencies.filter((ag) => {
      if (selectedDistrict && ag.district !== selectedDistrict) return false;
      if (selectedCategory && !ag.categories.includes(selectedCategory)) return false;
      return true;
    });
  }, [agencies, selectedDistrict, selectedCategory]);

  const openBooking = (agency: FuneralAgency) => {
    setBookingAgency(agency);
    setBookingCategory(agency.categories[0] || 'ambulance_hearse');
    setConfirmedRef(null);
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingAgency || !requesterName.trim() || !phone.trim()) return;
    const saved = addServiceBooking({
      agencyId: bookingAgency.id,
      agencyName: bookingAgency.name,
      category: bookingCategory,
      requesterName: requesterName.trim(),
      phone: phone.trim(),
      district: bookingAgency.district as DistrictId,
      address: address.trim(),
      preferredTime: preferredTime.trim(),
      notes: notes.trim(),
    });
    setConfirmedRef(saved.id);
    setRequesterName('');
    setPhone('');
    setAddress('');
    setNotes('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="pb-8 border-b border-slate-200/80">
        <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#1E293B]">
          {t.services.title}
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-slate-600 max-w-2xl">
          {t.services.subtitle}
        </p>
      </div>

      {/* Filters */}
      <section className="mt-8 bg-white border border-slate-200/90 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="srv-district" className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.services.filterDistrict}
            </label>
            <select
              id="srv-district"
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg focus:bg-white focus:border-[#B0893E]"
            >
              <option value="">{t.home.allDistricts}</option>
              {KERALA_DISTRICTS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d[language]} {d.isPilot ? `(${t.home.pilotActiveTag})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="srv-category" className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.services.filterCategory}
            </label>
            <select
              id="srv-category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as ServiceCategory | '')}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg focus:bg-white focus:border-[#B0893E]"
            >
              <option value="">{t.services.allCategories}</option>
              {ALL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {t.services.categories[cat]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setSelectedCategory('')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
              selectedCategory === ''
                ? 'bg-[#1E293B] text-white border-[#1E293B]'
                : 'bg-[#FAF9F6] text-slate-600 border-slate-200 hover:border-[#B0893E]'
            }`}
          >
            {t.services.allCategories}
          </button>
          {ALL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-[#1E293B] text-white border-[#1E293B]'
                  : 'bg-[#FAF9F6] text-slate-600 border-slate-200 hover:border-[#B0893E]'
              }`}
            >
              {t.services.categories[cat]}
            </button>
          ))}
        </div>
      </section>

      {/* Agency Cards */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredAgencies.length === 0 ? (
          <div className="lg:col-span-2 bg-white border border-slate-200/90 rounded-xl p-12 text-center space-y-3">
            <h2 className="font-serif text-2xl font-semibold text-[#1E293B]">
              No agencies listed for this exact filter yet
            </h2>
            <p className="text-sm text-slate-600">
              Our Kottayam Pilot Hub coordinates dispatch across all 14 districts. Clear district filter or call our 24x7 desk at +91 481 256 0108.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedDistrict('');
                setSelectedCategory('');
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#1E293B] rounded-lg cursor-pointer"
            >
              Show All Verified Agencies
            </button>
          </div>
        ) : (
          filteredAgencies.map((agency) => {
            const distLabel = getDistrictName(agency.district, language);
            const whatsappUrl = `https://wa.me/${agency.whatsapp}?text=${encodeURIComponent(
              `Hello ${agency.name}, reaching out via Kerala Obituary & Funeral Services Portal for immediate assistance.`
            )}`;

            return (
              <article
                key={agency.id}
                className="bg-white border border-slate-200/90 rounded-xl p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      {agency.verified && (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#15803D]">
                          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                          {t.services.verifiedAgency}
                        </span>
                      )}
                      <span className="text-slate-300" aria-hidden="true">·</span>
                      <span className="text-slate-600">
                        {distLabel} ({agency.taluk})
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`font-semibold ${
                          agency.availability === 'Available' ? 'text-[#15803D]' : 'text-[#9A6B26]'
                        }`}
                      >
                        {agency.availability === 'Available' ? t.services.available : t.services.busy}
                      </span>
                      <span className="text-slate-300" aria-hidden="true">·</span>
                      <span className="text-slate-400">
                        {t.services.updatedLabel} {agency.lastUpdated}
                      </span>
                    </div>
                  </div>

                  <h2 className="font-serif text-2xl font-semibold text-[#1E293B]">
                    {agency.name}
                  </h2>

                  <p className="text-xs font-medium text-[#8E6D2F]">
                    {agency.categories.map((c) => t.services.categories[c]).join('  ·  ')}
                  </p>

                  <p className="text-sm text-slate-600 leading-relaxed">{agency.description}</p>

                  <div className="p-3.5 rounded-lg bg-[#FAF9F6] border border-slate-200/70 space-y-1 text-xs">
                    <p className="font-semibold text-[#1E293B]">{agency.rateSummary}</p>
                    <p className="text-slate-500">
                      {t.services.responseLabel}:{' '}
                      <span className="font-medium text-slate-700">{agency.responseTime}</span>
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
                  <a
                    href={`tel:${agency.phone.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1E293B] bg-[#FAF9F6] border border-slate-300 hover:border-[#B0893E] rounded-lg transition-colors whitespace-nowrap"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#B0893E]" />
                    <span>{t.services.callAgency}</span>
                  </a>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#15803D] bg-[#FAF9F6] border border-slate-300 hover:border-[#15803D] rounded-lg transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>{t.services.whatsappAgency}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => openBooking(agency)}
                    className="ml-auto inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1E293B] hover:bg-[#334155] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <CalendarCheck className="w-3.5 h-3.5" />
                    <span>{t.services.bookService}</span>
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* Book Service Modal */}
      {bookingAgency && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#1E293B]/60 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-xl max-w-lg w-full p-6 sm:p-7 space-y-5 border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-serif text-2xl font-semibold text-[#1E293B]">
                  {t.services.bookingModalTitle}
                </h3>
                <p className="text-xs text-[#8E6D2F] mt-0.5">{bookingAgency.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setBookingAgency(null)}
                aria-label={t.common.close}
                className="p-1.5 text-slate-500 hover:text-[#1E293B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {confirmedRef ? (
              <div className="space-y-4 py-2">
                <p className="text-sm font-medium text-[#15803D]">
                  {t.services.bookingConfirmed}
                </p>
                <div className="p-4 rounded-lg bg-[#FAF9F6] border border-slate-200 text-xs space-y-1">
                  <p>
                    Booking Reference: <strong className="tabular-nums">{confirmedRef}</strong>
                  </p>
                  <p>Agency Direct Phone: {bookingAgency.phone}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setBookingAgency(null)}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#1E293B] rounded-lg cursor-pointer"
                >
                  {t.common.close}
                </button>
              </div>
            ) : (
              <form onSubmit={handleConfirmBooking} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t.services.filterCategory}
                  </label>
                  <select
                    value={bookingCategory}
                    onChange={(e) => setBookingCategory(e.target.value as ServiceCategory)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                  >
                    {bookingAgency.categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {t.services.categories[cat]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Family Contact Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={requesterName}
                      onChange={(e) => setRequesterName(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Phone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98470 00000"
                      className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Residence / Hospital / Venue Address *
                  </label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House Name, Road, Landmark, Taluk"
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Required Time / Urgency
                  </label>
                  <input
                    type="text"
                    value={preferredTime}
                    onChange={(e) => setPreferredTime(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Additional Notes (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Hospital discharge details, flight arrival, or custom arrangements"
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setBookingAgency(null)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
                  >
                    {t.common.cancel}
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 text-xs font-semibold text-white bg-[#1E293B] hover:bg-[#334155] rounded-lg cursor-pointer"
                  >
                    {t.services.confirmBooking}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
