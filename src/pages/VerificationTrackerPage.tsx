import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, Clock, Search, ShieldAlert, ShieldCheck, ExternalLink } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { getDistrictName } from '../data/keralaLocations';

export const VerificationTrackerPage: React.FC = () => {
  const { allObituaries, language } = usePortal();
  const [searchParams, setSearchParams] = useSearchParams();
  const [refInput, setRefInput] = useState(searchParams.get('ref') || 'KM-VER-2612-4018');

  const trackedSubmissions = useMemo(
    () => allObituaries.filter((o) => Boolean(o.referenceId || o.verification?.referenceId)),
    [allObituaries]
  );

  const matched = useMemo(() => {
    const clean = refInput.trim().toLowerCase();
    if (!clean) return undefined;
    return allObituaries.find(
      (o) =>
        o.referenceId?.toLowerCase() === clean ||
        o.verification?.referenceId?.toLowerCase() === clean
    );
  }, [allObituaries, refInput]);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    if (refInput.trim()) {
      setSearchParams({ ref: refInput.trim() });
    }
  };

  const v = matched?.verification;

  const layers = matched
    ? [
        {
          num: 'Layer 1',
          title: 'Submitter KYC & Live Selfie',
          done: Boolean(v?.kycCaptured),
          detail: v
            ? `${v.kycIdType} (${v.kycDocFileName}) · Submitter: ${v.submitterName} (${v.submitterRelation})`
            : 'Verified via institutional record',
        },
        {
          num: 'Layer 2',
          title: 'Dual Mobile OTP & Digital Footprint',
          done: Boolean(v?.submitterOtpVerified && v?.primaryFamilyOtpVerified),
          detail: v
            ? `Submitter & Primary Family OTP verified · IP ${v.digitalFootprint.ipAddress} · ${v.digitalFootprint.gpsCoords}`
            : 'Verified',
        },
        {
          num: 'Layer 3',
          title: 'Admin-Only Official Death Proof',
          done: Boolean(v?.deathProofUploaded),
          detail: v
            ? `${v.deathProofType} locked strictly for Super Admin review (never published publicly)`
            : 'Confidential proof verified',
        },
        {
          num: 'Layer 4',
          title: 'Primary Family Consent Link',
          done: v?.familyConsentStatus === 'Approved',
          detail:
            v?.familyConsentStatus === 'Approved'
              ? `Approved by ${v.familyConsentContactName} (${v.familyConsentApprovedAt || 'Confirmed'})`
              : `Awaiting confirmation from ${v?.familyConsentContactName || 'Primary Family Contact'}`,
        },
        {
          num: 'Layer 5',
          title: 'District Jurisdiction & Agency Scope Check',
          done: Boolean(v?.agencyJurisdictionChecked ?? true),
          detail: `Validated within ${getDistrictName(matched.district, language)} jurisdiction rules`,
        },
        {
          num: 'Layer 6',
          title: 'Direct Verification Call & Super Admin Decision',
          done: matched.status === 'verified',
          detail:
            matched.status === 'verified'
              ? `Approved & Published (${matched.verifiedBy}) ${v?.approvedAt ? `· ${v.approvedAt}` : ''}`
              : v?.directCallDone
                ? `Direct call logged (${v.directCallVerifiedBy}) · Finalizing approval`
                : 'Queued for Super Admin verification call with family/parish/ward',
        },
        {
          num: 'Layer 7',
          title: 'Post-Publish Safety Shield & Instant Takedown',
          done: matched.status === 'verified',
          detail:
            matched.status === 'takedown_requested'
              ? 'Notice unpublished via Family Takedown / Safety Shield'
              : 'Active 24x7 Report Fake & Instant Family Takedown protection',
        },
      ]
    : [];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <div className="pb-6 border-b border-slate-200/80 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#8E6D2F]">
            Live Verification Status
          </p>
          <h1 className="mt-1 font-serif text-3xl sm:text-5xl font-semibold text-[#1E293B]">
            7-Layer Verification Tracker
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Enter your submission Reference ID to track every anti-fake verification checkpoint in real time.
          </p>
        </div>
        <Link
          to="/submit-obituary"
          className="px-4 py-2.5 text-xs font-semibold text-white bg-[#1E293B] hover:bg-[#334155] rounded-lg whitespace-nowrap"
        >
          + Submit New Notice
        </Link>
      </div>

      {/* Reference Search */}
      <form
        onSubmit={handleLookup}
        className="bg-white border border-slate-200/90 rounded-xl p-5 space-y-4"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={refInput}
              onChange={(e) => setRefInput(e.target.value)}
              placeholder="Enter Reference ID (e.g., KM-VER-2612-4018)"
              className="w-full pl-10 pr-3.5 py-2.5 text-sm font-mono bg-[#FAF9F6] border border-slate-200 rounded-lg focus:bg-white focus:border-[#B0893E]"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1E293B] hover:bg-[#334155] rounded-lg cursor-pointer whitespace-nowrap"
          >
            Check Progress
          </button>
        </div>

        {trackedSubmissions.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>Recent Reference IDs:</span>
            {trackedSubmissions.slice(0, 5).map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => {
                  const id = sub.referenceId || sub.verification?.referenceId || '';
                  setRefInput(id);
                  setSearchParams({ ref: id });
                }}
                className="font-mono font-semibold text-[#1E293B] hover:text-[#B0893E] underline underline-offset-4 cursor-pointer"
              >
                {sub.referenceId} ({sub.fullName})
              </button>
            ))}
          </div>
        )}
      </form>

      {/* Tracker Result */}
      {!matched ? (
        <div className="bg-white border border-slate-200/90 rounded-xl p-10 text-center space-y-2">
          <h2 className="font-serif text-2xl font-semibold text-[#1E293B]">
            Reference ID Not Found
          </h2>
          <p className="text-sm text-slate-600">
            Check the Reference ID sent to your mobile or select one of the recent submissions above.
          </p>
        </div>
      ) : (
        <section className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-100">
            <div>
              <p className="text-xs font-mono text-slate-500">
                Reference: {matched.referenceId}
              </p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1E293B]">
                {matched.fullName}
              </h2>
              <p className="text-sm text-[#8E6D2F] font-medium">
                {matched.houseName} · {matched.taluk}, {getDistrictName(matched.district, language)}
              </p>
            </div>

            <div className="text-right space-y-2">
              {matched.status === 'verified' && (
                <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D]">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Verified & Published ✓</span>
                </div>
              )}
              {matched.status === 'pending' && (
                <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#8E6D2F]">
                  <Clock className="w-4 h-4" />
                  <span>Pending Verification (Private Queue)</span>
                </div>
              )}
              {(matched.status === 'correction_requested' || matched.status === 'rejected') && (
                <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-700">
                  <ShieldAlert className="w-4 h-4" />
                  <span>
                    {matched.status === 'rejected' ? 'Rejected' : 'Correction Requested'}
                  </span>
                </div>
              )}
              {matched.status === 'takedown_requested' && (
                <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600">
                  <ShieldAlert className="w-4 h-4" />
                  <span>Unpublished (Family Takedown)</span>
                </div>
              )}

              {matched.status === 'verified' && (
                <div>
                  <Link
                    to={`/obituary/${matched.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E293B] hover:text-[#B0893E] underline underline-offset-4"
                  >
                    <span>View Live Public Memorial</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}

              {matched.status === 'pending' && v?.familyConsentStatus !== 'Approved' && (
                <div>
                  <Link
                    to={`/consent/${matched.referenceId}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#B0893E] hover:text-[#1E293B] underline underline-offset-4"
                  >
                    Complete Layer 4 Family Consent →
                  </Link>
                </div>
              )}
            </div>
          </div>

          {v?.adminDecisionNotes && (
            <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#B0893E]/40 text-xs text-slate-700">
              <strong className="text-[#1E293B]">Verification Desk Note:</strong> {v.adminDecisionNotes}
            </div>
          )}

          {/* 7-Layer Step-by-Step Progress */}
          <ol className="divide-y divide-slate-100">
            {layers.map((layer) => (
              <li key={layer.num} className="py-4 flex items-start gap-4">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                    layer.done
                      ? 'bg-[#15803D]/12 text-[#15803D]'
                      : 'bg-[#F3EFE6] text-[#8E6D2F]'
                  }`}
                >
                  {layer.done ? <Check className="w-4 h-4 stroke-[2.5]" /> : <Clock className="w-3.5 h-3.5" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#1E293B]">
                      <span className="text-[#8E6D2F] mr-2">{layer.num}</span>
                      {layer.title}
                    </p>
                    <span
                      className={`text-xs font-semibold ${
                        layer.done ? 'text-[#15803D]' : 'text-slate-500'
                      }`}
                    >
                      {layer.done ? 'Completed' : 'In Progress'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">{layer.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
};
