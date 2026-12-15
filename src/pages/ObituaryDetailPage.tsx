import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, MapPin, HeartHandshake, ArrowLeft, Calendar, Clock } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { getDistrictName } from '../data/keralaLocations';
import { PortraitFrame } from '../components/PortraitFrame';
import { QrMemorialPlaque } from '../components/QrMemorialPlaque';
import { CondolencePosterStudio } from '../components/CondolencePosterStudio';
import { CondolenceAndTributes } from '../components/CondolenceAndTributes';
import { LiveStreamAndAttendance } from '../components/LiveStreamAndAttendance';
import { RemembranceAndCarePanel } from '../components/RemembranceAndGreenModal';

type ProfileTab = 'overview' | 'tributes' | 'poster' | 'live' | 'qr_care';

interface ObituaryDetailPageProps {
  defaultTab?: ProfileTab;
}

export const ObituaryDetailPage: React.FC<ObituaryDetailPageProps> = ({ defaultTab = 'overview' }) => {
  const { slug } = useParams<{ slug: string }>();
  const { obituaries, language, t } = usePortal();
  const [activeTab, setActiveTab] = useState<ProfileTab>(defaultTab);

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab, slug]);

  const obituary = obituaries.find((ob) => ob.slug === slug);

  if (!obituary) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl font-semibold text-[#1E293B]">
          Memorial Record Not Found
        </h1>
        <p className="text-sm text-slate-600">
          The requested obituary notice could not be located in the directory.
        </p>
        <Link
          to="/obituaries"
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1E293B] rounded-lg"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.common.backToDirectory}</span>
        </Link>
      </div>
    );
  }

  const districtLabel = getDistrictName(obituary.district, language);
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    obituary.finalRites.mapsQuery
  )}`;

  const tabs: { id: ProfileTab; label: string }[] = [
    { id: 'overview', label: t.profile.tabOverview },
    { id: 'tributes', label: `${t.profile.tabTributes} (${obituary.tributes.length})` },
    { id: 'poster', label: t.profile.tabPosterStudio },
    { id: 'live', label: t.profile.tabLiveStream },
    { id: 'qr_care', label: t.profile.tabQrAndCare },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Link
        to="/obituaries"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#1E293B] transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>{t.common.backToDirectory}</span>
      </Link>

      {/* Dignified Profile Header */}
      <section className="mt-5 bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 lg:p-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Portrait */}
          <div className="md:col-span-4 lg:col-span-3">
            <div className="rounded-xl overflow-hidden border border-slate-200/80 max-w-[260px] mx-auto md:mx-0">
              <PortraitFrame
                photoUrl={obituary.photoUrl}
                fullName={obituary.fullName}
                initials={obituary.portraitInitials}
                faith={obituary.faith}
                className="w-full aspect-[3/4]"
              />
            </div>
          </div>

          {/* Core Identity & Rites */}
          <div className="md:col-span-8 lg:col-span-9 space-y-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                {obituary.verified && (
                  <span className="inline-flex items-center gap-1 font-semibold text-[#15803D]">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                    {t.profile.verifiedSeal}
                  </span>
                )}
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span className="text-slate-500">
                  {t.profile.verifiedBy} {obituary.verifiedBy}
                </span>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span className="text-slate-500">{t.common.faithLabels[obituary.faith]}</span>
              </div>

              <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#1E293B] leading-tight">
                {obituary.fullName}
              </h1>

              <p className="text-base sm:text-lg font-medium text-[#8E6D2F]">
                {t.profile.houseName}: {obituary.houseName}
              </p>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600 pt-1">
                <span className="tabular-nums">
                  {obituary.birthDate} — {obituary.passingDate}
                </span>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span className="tabular-nums font-medium text-[#1E293B]">
                  {t.profile.age} {obituary.age} {t.profile.years}
                </span>
              </div>

              <p className="text-sm text-slate-600">
                {districtLabel} · {obituary.taluk} · {obituary.localBody} ·{' '}
                <span className="font-medium text-[#1E293B]">{obituary.institutionName}</span>
              </p>

              {(obituary.organDonorHonor || obituary.eyeDonorHonor) && (
                <div className="pt-2 flex flex-wrap gap-4">
                  {obituary.organDonorHonor && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8E6D2F] bg-[#FAF9F6] border border-[#B0893E]/40 px-3 py-1.5 rounded-lg">
                      <HeartHandshake className="w-4 h-4 text-[#B0893E]" />
                      <span>{t.profile.organDonorHonor}</span>
                    </span>
                  )}
                  {obituary.eyeDonorHonor && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8E6D2F] bg-[#FAF9F6] border border-[#B0893E]/40 px-3 py-1.5 rounded-lg">
                      <HeartHandshake className="w-4 h-4 text-[#B0893E]" />
                      <span>{t.profile.eyeDonorHonor}</span>
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Public Viewing & Final Rites Schedule */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
              <div className="p-4 rounded-xl bg-[#FAF9F6] border border-slate-200/70 space-y-1.5">
                <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#8E6D2F]">
                  {t.profile.publicViewing}
                </h2>
                <p className="text-sm font-semibold text-[#1E293B] flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>{obituary.publicViewing.dateLabel}</span>
                </p>
                <p className="text-xs text-slate-600 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{obituary.publicViewing.timeLabel}</span>
                </p>
                <p className="text-xs text-slate-600 pt-1">{obituary.publicViewing.location}</p>
              </div>

              <div className="p-4 rounded-xl bg-[#FAF9F6] border border-slate-200/70 space-y-1.5">
                <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#8E6D2F]">
                  {t.profile.finalRites}
                </h2>
                <p className="text-sm font-semibold text-[#1E293B]">
                  {obituary.finalRites.ceremonyName}
                </p>
                <p className="text-xs text-slate-600">
                  {obituary.finalRites.dateLabel} · {obituary.finalRites.timeLabel}
                </p>
                <p className="text-xs text-slate-600">{obituary.finalRites.venueAddress}</p>
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 pt-1 text-xs font-semibold text-[#1E293B] hover:text-[#B0893E] underline underline-offset-4"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#B0893E]" />
                  <span>{t.profile.openGoogleMaps}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Memorial Workspace Section Navigation */}
      <div
        role="tablist"
        aria-label="Memorial sections"
        className="mt-8 flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200/80"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#1E293B] text-white'
                : 'text-slate-600 hover:text-[#1E293B] hover:bg-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="mt-8">
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Biography */}
              <section className="lg:col-span-7 bg-white border border-slate-200/90 rounded-xl p-6 sm:p-8 space-y-4">
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1E293B]">
                  {t.profile.biographyTitle}
                </h2>
                <p className="text-base text-slate-700 leading-relaxed max-w-prose">
                  {obituary.biography}
                </p>
              </section>

              {/* Structured Family Tree */}
              <section className="lg:col-span-5 bg-white border border-slate-200/90 rounded-xl p-6 sm:p-8 space-y-4">
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1E293B]">
                  {t.profile.familyTreeTitle}
                </h2>
                <dl className="divide-y divide-slate-100">
                  {obituary.familyTree.map((member, idx) => (
                    <div key={`${member.name}-${idx}`} className="py-3 flex justify-between gap-4 text-sm">
                      <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wide pt-0.5 shrink-0">
                        {member.relation}
                      </dt>
                      <dd className="text-right">
                        <span className="font-medium text-[#1E293B] block">{member.name}</span>
                        {member.note && (
                          <span className="text-xs text-slate-500">{member.note}</span>
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            </div>

            <QrMemorialPlaque obituary={obituary} />
            <RemembranceAndCarePanel obituary={obituary} />
          </div>
        )}

        {activeTab === 'tributes' && <CondolenceAndTributes obituary={obituary} />}
        {activeTab === 'poster' && <CondolencePosterStudio obituary={obituary} />}
        {activeTab === 'live' && <LiveStreamAndAttendance obituary={obituary} />}
        {activeTab === 'qr_care' && (
          <div className="space-y-8">
            <QrMemorialPlaque obituary={obituary} />
            <RemembranceAndCarePanel obituary={obituary} />
          </div>
        )}
      </div>
    </div>
  );
};
