import React from 'react';
import { Link } from 'react-router-dom';
import { Check, Video, HeartHandshake } from 'lucide-react';
import { ObituaryRecord } from '../types/portal';
import { usePortal } from '../context/PortalContext';
import { getDistrictName } from '../data/keralaLocations';
import { PortraitFrame } from './PortraitFrame';

interface ObituaryCardProps {
  obituary: ObituaryRecord;
}

export const ObituaryCard: React.FC<ObituaryCardProps> = ({ obituary }) => {
  const { language, t } = usePortal();
  const districtLabel = getDistrictName(obituary.district, language);

  return (
    <article className="bg-white border border-slate-200/90 rounded-xl overflow-hidden flex flex-col transition-colors hover:border-[#B0893E]/60">
      <div className="p-5 flex gap-4 sm:gap-5 flex-1">
        <Link
          to={`/obituary/${obituary.slug}`}
          className="w-24 sm:w-28 shrink-0 rounded-lg overflow-hidden border border-slate-200/70 self-start"
        >
          <PortraitFrame
            photoUrl={obituary.photoUrl}
            fullName={obituary.fullName}
            initials={obituary.portraitInitials}
            faith={obituary.faith}
            className="w-full aspect-[3/4]"
          />
        </Link>

        <div className="min-w-0 flex-1 flex flex-col">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
            {obituary.verified && (
              <span className="inline-flex items-center gap-1 font-semibold text-[#15803D]">
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                {t.profile.verifiedSeal}
              </span>
            )}
            <span className="text-slate-300" aria-hidden="true">·</span>
            <span className="text-slate-500">{districtLabel}</span>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <span className="text-slate-500 tabular-nums">
              {t.profile.age} {obituary.age}
            </span>
          </div>

          <Link to={`/obituary/${obituary.slug}`} className="mt-1.5 group">
            <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#1E293B] leading-snug group-hover:text-[#B0893E] transition-colors">
              {obituary.fullName}
            </h3>
          </Link>

          <p className="text-sm font-medium text-[#8E6D2F] mt-0.5">{obituary.houseName}</p>

          <p className="mt-2 text-xs text-slate-600 leading-relaxed">
            {obituary.taluk} · {obituary.localBody}
            <br />
            <span className="text-slate-500">{obituary.institutionName}</span>
          </p>

          {(obituary.organDonorHonor || obituary.eyeDonorHonor) && (
            <div className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-[#8E6D2F]">
              <HeartHandshake className="w-3.5 h-3.5 shrink-0" />
              <span>
                {obituary.organDonorHonor ? t.profile.organDonorHonor : t.profile.eyeDonorHonor}
              </span>
            </div>
          )}

          <div className="mt-auto pt-3 text-xs text-slate-500">
            <span className="font-medium text-slate-700">{t.profile.finalRites}: </span>
            <span>
              {obituary.finalRites.dateLabel}, {obituary.finalRites.timeLabel}
            </span>
          </div>
        </div>
      </div>

      <div className="px-5 py-3 bg-[#FAF9F6] border-t border-slate-200/70 flex items-center justify-between gap-3">
        <Link
          to={`/obituary/${obituary.slug}`}
          className="text-xs font-semibold text-[#1E293B] hover:text-[#B0893E] transition-colors whitespace-nowrap"
        >
          {t.directory.viewMemorial} →
        </Link>

        {obituary.liveStream.enabled && (
          <Link
            to={`/live/${obituary.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8E6D2F] hover:text-[#1E293B] transition-colors whitespace-nowrap"
          >
            <Video className="w-3.5 h-3.5" />
            <span>{t.directory.watchLive}</span>
          </Link>
        )}
      </div>
    </article>
  );
};
