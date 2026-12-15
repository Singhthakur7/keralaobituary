import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Clock,
  FileText,
  Lock,
  PhoneCall,
  ShieldAlert,
  ShieldCheck,
  MapPin,
  Building2,
  Receipt,
  ClipboardList,
  ExternalLink,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { KERALA_DISTRICTS, getDistrictName } from '../data/keralaLocations';
import { DistrictId, GstInvoice, ObituaryRecord } from '../types/portal';
import { GstInvoiceModal } from '../components/GstInvoiceModal';

type AdminTab = 'overview' | 'verification' | 'agencies' | 'geography' | 'finance' | 'safety';

export const AdminDashboardPage: React.FC = () => {
  const {
    currentUser,
    loginAsRole,
    language,
    allObituaries,
    obituaries,
    allAgencies,
    agencies,
    bookings,
    newspaperAds,
    moderationReports,
    membershipPlans,
    gstInvoices,
    auditLogs,
    customGeography,
    newspaperCommissions,
    recordVerificationCall,
    approveAndPublishObituary,
    rejectOrRequestCorrectionObituary,
    confirmFamilyConsent,
    approveAgencyKyc,
    rejectAgencyKyc,
    updateAgencyJurisdiction,
    updateMembershipPlan,
    updateNewspaperCommission,
    addCustomGeography,
    resolveModerationReport,
  } = usePortal();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [queueFilter, setQueueFilter] = useState<'pending' | 'verified' | 'other'>('pending');
  const [selectedObId, setSelectedObId] = useState<string>('');
  const [callVerifiedBy, setCallVerifiedBy] = useState('Parish Secretary / Ward Member');
  const [callNotes, setCallNotes] = useState('');
  const [decisionNotes, setDecisionNotes] = useState('');
  const [actionBanner, setActionBanner] = useState<string | null>(null);

  // Geography form
  const [geoDistrict, setGeoDistrict] = useState<DistrictId>('kottayam');
  const [geoTaluk, setGeoTaluk] = useState('Kottayam');
  const [geoLocalBody, setGeoLocalBody] = useState('');
  const [geoInstitution, setGeoInstitution] = useState('');

  // Invoice Modal
  const [activeInvoice, setActiveInvoice] = useState<GstInvoice | null>(null);

  const pendingObituaries = useMemo(
    () => allObituaries.filter((o) => o.status === 'pending'),
    [allObituaries]
  );
  const pendingAgencies = useMemo(
    () => allAgencies.filter((a) => a.approvalStatus === 'pending'),
    [allAgencies]
  );
  const openReports = useMemo(
    () => moderationReports.filter((r) => r.status === 'Logged for Review'),
    [moderationReports]
  );

  const totalRevenueInr = useMemo(() => {
    const gstRev = gstInvoices.reduce((acc, inv) => acc + inv.totalInr, 0);
    const adComm = newspaperAds.reduce((acc, ad) => {
      const cfg = newspaperCommissions.find((c) => c.newspaper === ad.newspaper);
      return acc + Math.round((ad.estimatedTariffInr * (cfg?.commissionPercent ?? 12)) / 100);
    }, 0);
    return gstRev + adComm;
  }, [gstInvoices, newspaperAds, newspaperCommissions]);

  const filteredQueue = useMemo(() => {
    if (queueFilter === 'pending') return allObituaries.filter((o) => o.status === 'pending');
    if (queueFilter === 'verified') return allObituaries.filter((o) => o.status === 'verified');
    return allObituaries.filter(
      (o) => o.status === 'correction_requested' || o.status === 'rejected' || o.status === 'takedown_requested'
    );
  }, [allObituaries, queueFilter]);

  const selectedObituary: ObituaryRecord | undefined = useMemo(() => {
    return (
      filteredQueue.find((o) => o.id === selectedObId) ||
      filteredQueue[0] ||
      allObituaries[0]
    );
  }, [filteredQueue, selectedObId, allObituaries]);

  const notify = (msg: string) => {
    setActionBanner(msg);
    setTimeout(() => setActionBanner(null), 5000);
  };

  const handleToggleAgencyDistrict = (agencyId: string, distId: DistrictId) => {
    const ag = allAgencies.find((a) => a.id === agencyId);
    if (!ag) return;
    const current = ag.allowedDistricts ?? [ag.district];
    const next = current.includes(distId)
      ? current.filter((d) => d !== distId)
      : [...current, distId];
    updateAgencyJurisdiction(agencyId, next.length > 0 ? next : [ag.district], ag.verified);
    notify(`Updated Layer 5 district jurisdiction for ${ag.name}.`);
  };

  const handleAddGeography = (e: React.FormEvent) => {
    e.preventDefault();
    if (!geoLocalBody.trim() || !geoInstitution.trim()) return;
    addCustomGeography({
      district: geoDistrict,
      taluk: geoTaluk.trim() || 'Main Taluk',
      localBody: geoLocalBody.trim(),
      institutionName: geoInstitution.trim(),
    });
    setGeoLocalBody('');
    setGeoInstitution('');
    notify('New Local Body & Institution added to Geography Master Data.');
  };

  const tabs: { id: AdminTab; label: string; count?: number }[] = [
    { id: 'overview', label: 'Overview (S01)' },
    { id: 'verification', label: '7-Layer Desk (S06–S07)', count: pendingObituaries.length },
    { id: 'agencies', label: 'Agencies & Layer 5 (S08)', count: pendingAgencies.length },
    { id: 'geography', label: 'Geography (S02–S05)' },
    { id: 'finance', label: 'Plans & GST Finance (S09–S10)' },
    { id: 'safety', label: 'Safety & Audit (S14–S15)', count: openReports.length },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
      {/* Header */}
      <div className="pb-6 border-b border-slate-200/80 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#8E6D2F]">
            Super Admin Command Console · S01–S16
          </p>
          <h1 className="mt-1 font-serif text-3xl sm:text-5xl font-semibold text-[#1E293B]">
            Kerala Verification & Operations Desk
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Review 7-layer obituary proofs, enforce agency district jurisdiction locks, manage finance/GST, and monitor safety takedowns.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {currentUser?.role !== 'super_admin' && (
            <button
              type="button"
              onClick={() => loginAsRole('super_admin')}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#1E293B] hover:bg-[#334155] rounded-lg cursor-pointer"
            >
              Activate Super Admin Demo Session
            </button>
          )}
          <Link
            to="/obituaries"
            className="px-4 py-2 text-xs font-semibold text-[#1E293B] bg-white border border-slate-300 hover:border-[#B0893E] rounded-lg"
          >
            View Live Public Directory →
          </Link>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Super Admin sections"
        className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200/80"
      >
        {tabs.map((item) => (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              tab === item.id
                ? 'bg-[#1E293B] text-white'
                : 'text-slate-600 hover:text-[#1E293B] hover:bg-white'
            }`}
          >
            <span>{item.label}</span>
            {typeof item.count === 'number' && item.count > 0 && (
              <span
                className={`ml-2 text-xs tabular-nums ${
                  tab === item.id ? 'text-[#E5C88B]' : 'text-[#B0893E]'
                }`}
              >
                ({item.count})
              </span>
            )}
          </button>
        ))}
      </div>

      {actionBanner && (
        <div className="p-4 rounded-xl bg-white border border-[#15803D]/50 text-sm font-medium text-[#15803D]">
          {actionBanner}
        </div>
      )}

      {/* TAB 1: OVERVIEW (S01) */}
      {tab === 'overview' && (
        <div className="space-y-8">
          <dl className="grid grid-cols-2 lg:grid-cols-6 gap-4">
            <div className="bg-white border border-slate-200/90 rounded-xl p-5">
              <dt className="text-xs font-medium text-slate-500">Pending Obituaries</dt>
              <dd className="mt-2 font-serif text-4xl font-semibold text-[#B0893E] tabular-nums">
                {pendingObituaries.length}
              </dd>
            </div>
            <div className="bg-white border border-slate-200/90 rounded-xl p-5">
              <dt className="text-xs font-medium text-slate-500">Pending Agency KYC</dt>
              <dd className="mt-2 font-serif text-4xl font-semibold text-[#1E293B] tabular-nums">
                {pendingAgencies.length}
              </dd>
            </div>
            <div className="bg-white border border-slate-200/90 rounded-xl p-5">
              <dt className="text-xs font-medium text-slate-500">Active Agencies</dt>
              <dd className="mt-2 font-serif text-4xl font-semibold text-[#15803D] tabular-nums">
                {agencies.length}
              </dd>
            </div>
            <div className="bg-white border border-slate-200/90 rounded-xl p-5">
              <dt className="text-xs font-medium text-slate-500">Service Bookings</dt>
              <dd className="mt-2 font-serif text-4xl font-semibold text-[#1E293B] tabular-nums">
                {bookings.length}
              </dd>
            </div>
            <div className="bg-white border border-slate-200/90 rounded-xl p-5">
              <dt className="text-xs font-medium text-slate-500">Platform Revenue</dt>
              <dd className="mt-2 font-serif text-3xl font-semibold text-[#1E293B] tabular-nums">
                ₹{totalRevenueInr.toLocaleString('en-IN')}
              </dd>
            </div>
            <div className="bg-white border border-slate-200/90 rounded-xl p-5">
              <dt className="text-xs font-medium text-slate-500">Fake / Takedown Flags</dt>
              <dd className="mt-2 font-serif text-4xl font-semibold text-red-700 tabular-nums">
                {openReports.length}
              </dd>
            </div>
          </dl>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h2 className="font-serif text-2xl font-semibold text-[#1E293B]">
                  Priority Verification Queue
                </h2>
                <button
                  type="button"
                  onClick={() => setTab('verification')}
                  className="text-xs font-semibold text-[#8E6D2F] hover:text-[#1E293B] cursor-pointer"
                >
                  Open 7-Layer Desk →
                </button>
              </div>
              {pendingObituaries.length === 0 ? (
                <p className="text-xs text-slate-500 py-4">
                  All submitted notices have been reviewed. Live published notices: {obituaries.length}.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {pendingObituaries.map((ob) => (
                    <div key={ob.id} className="py-3.5 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-sm text-[#1E293B]">{ob.fullName}</p>
                        <p className="text-xs text-slate-500">
                          {ob.houseName} · {ob.taluk}, {getDistrictName(ob.district, language)} ·{' '}
                          <span className="font-mono">{ob.referenceId}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedObId(ob.id);
                          setQueueFilter('pending');
                          setTab('verification');
                        }}
                        className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#1E293B] rounded-lg cursor-pointer whitespace-nowrap"
                      >
                        Inspect 7 Layers
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h2 className="font-serif text-2xl font-semibold text-[#1E293B]">
                  Recent Immutable Audit Trail
                </h2>
                <button
                  type="button"
                  onClick={() => setTab('safety')}
                  className="text-xs font-semibold text-[#8E6D2F] hover:text-[#1E293B] cursor-pointer"
                >
                  Full Safety Log →
                </button>
              </div>
              <div className="divide-y divide-slate-100 text-xs">
                {auditLogs.slice(0, 5).map((log) => (
                  <div key={log.id} className="py-3 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-semibold text-[#1E293B]">{log.action}</span>
                      <span className="text-slate-400 tabular-nums">{log.timestamp}</span>
                    </div>
                    <p className="text-slate-600">{log.target} — {log.details}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* TAB 2: 7-LAYER VERIFICATION DESK & OBITUARY QUEUE (S06–S07) */}
      {tab === 'verification' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Queue List */}
          <aside className="lg:col-span-4 bg-white border border-slate-200/90 rounded-2xl p-5 space-y-4">
            <div className="flex gap-1 p-1 bg-[#FAF9F6] rounded-lg border border-slate-200 text-xs">
              <button
                type="button"
                onClick={() => setQueueFilter('pending')}
                className={`flex-1 py-1.5 rounded-md font-semibold cursor-pointer ${
                  queueFilter === 'pending' ? 'bg-white text-[#1E293B] shadow-xs' : 'text-slate-600'
                }`}
              >
                Pending ({pendingObituaries.length})
              </button>
              <button
                type="button"
                onClick={() => setQueueFilter('verified')}
                className={`flex-1 py-1.5 rounded-md font-semibold cursor-pointer ${
                  queueFilter === 'verified' ? 'bg-white text-[#1E293B] shadow-xs' : 'text-slate-600'
                }`}
              >
                Live ({obituaries.length})
              </button>
              <button
                type="button"
                onClick={() => setQueueFilter('other')}
                className={`flex-1 py-1.5 rounded-md font-semibold cursor-pointer ${
                  queueFilter === 'other' ? 'bg-white text-[#1E293B] shadow-xs' : 'text-slate-600'
                }`}
              >
                Archive
              </button>
            </div>

            <div className="divide-y divide-slate-100 max-h-[640px] overflow-y-auto">
              {filteredQueue.length === 0 ? (
                <p className="py-8 text-xs text-slate-500 text-center">No notices in this bucket.</p>
              ) : (
                filteredQueue.map((ob) => {
                  const isSelected = selectedObituary?.id === ob.id;
                  return (
                    <button
                      key={ob.id}
                      type="button"
                      onClick={() => setSelectedObId(ob.id)}
                      className={`w-full text-left py-3.5 px-3 rounded-lg transition-colors cursor-pointer ${
                        isSelected ? 'bg-[#FAF9F6] ring-1 ring-[#B0893E]' : 'hover:bg-[#FAF9F6]/60'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-mono text-slate-500">
                          {ob.referenceId || ob.id}
                        </span>
                        <span
                          className={`font-semibold ${
                            ob.status === 'verified'
                              ? 'text-[#15803D]'
                              : ob.status === 'pending'
                                ? 'text-[#8E6D2F]'
                                : 'text-red-700'
                          }`}
                        >
                          {ob.status === 'verified'
                            ? 'Verified ✓'
                            : ob.status === 'pending'
                              ? 'Pending'
                              : ob.status}
                        </span>
                      </div>
                      <p className="mt-1 font-serif text-lg font-semibold text-[#1E293B]">
                        {ob.fullName}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {ob.houseName} · {ob.taluk}
                      </p>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          {/* 7-Layer Proof Inspector */}
          <section className="lg:col-span-8 bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 space-y-6">
            {!selectedObituary ? (
              <p className="text-sm text-slate-500">Select an obituary notice to inspect.</p>
            ) : (
              <>
                <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono text-slate-500">
                        {selectedObituary.referenceId || selectedObituary.id}
                      </span>
                      <span className="text-slate-300">·</span>
                      <span className="text-slate-600">
                        {getDistrictName(selectedObituary.district, language)} / {selectedObituary.taluk}
                      </span>
                    </div>
                    <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1E293B]">
                      {selectedObituary.fullName}
                    </h2>
                    <p className="text-sm font-medium text-[#8E6D2F]">
                      {selectedObituary.houseName} · {selectedObituary.institutionName}
                    </p>
                  </div>

                  {selectedObituary.status === 'verified' && (
                    <Link
                      to={`/obituary/${selectedObituary.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] underline underline-offset-4"
                    >
                      <span>Live on Public Directory</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>

                {/* Layers 1–4 Confidential Evidence */}
                {selectedObituary.verification ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    {/* Layer 1 */}
                    <div className="p-4 rounded-xl bg-[#FAF9F6] border border-slate-200/80 space-y-2">
                      <p className="font-semibold text-[#1E293B]">
                        Layer 1 · Submitter KYC & Live Selfie
                      </p>
                      <p className="text-slate-600">
                        Submitter: <strong>{selectedObituary.verification.submitterName}</strong> (
                        {selectedObituary.verification.submitterRelation})
                      </p>
                      <p className="text-slate-600">
                        ID: {selectedObituary.verification.kycIdType} ·{' '}
                        <span className="font-mono">{selectedObituary.verification.kycDocFileName}</span>
                      </p>
                      <div className="flex items-center gap-3 pt-1">
                        {selectedObituary.verification.liveSelfieDataUrl ? (
                          <img
                            src={selectedObituary.verification.liveSelfieDataUrl}
                            alt="Submitter live selfie"
                            className="w-16 h-16 rounded-lg object-cover border border-[#15803D]"
                          />
                        ) : (
                          <div className="w-16 h-16 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-[10px] text-slate-500 text-center px-1">
                            Selfie On File
                          </div>
                        )}
                        {selectedObituary.verification.kycDocPreviewUrl && (
                          <img
                            src={selectedObituary.verification.kycDocPreviewUrl}
                            alt="Uploaded KYC document"
                            className="w-20 h-16 rounded-lg object-cover border border-slate-200"
                          />
                        )}
                      </div>
                    </div>

                    {/* Layer 2 */}
                    <div className="p-4 rounded-xl bg-[#FAF9F6] border border-slate-200/80 space-y-1.5">
                      <p className="font-semibold text-[#1E293B]">
                        Layer 2 · Dual OTP & Digital Footprint
                      </p>
                      <p className="text-[#15803D] font-medium">
                        ✓ Submitter OTP: {selectedObituary.verification.submitterMobile}
                      </p>
                      <p className="text-[#15803D] font-medium">
                        ✓ Primary Family OTP: {selectedObituary.verification.primaryFamilyMobile}
                      </p>
                      <p className="text-slate-600 font-mono text-[11px] pt-1">
                        IP: {selectedObituary.verification.digitalFootprint.ipAddress}
                        <br />
                        Device: {selectedObituary.verification.digitalFootprint.deviceId}
                        <br />
                        GPS: {selectedObituary.verification.digitalFootprint.gpsCoords}
                      </p>
                    </div>

                    {/* Layer 3 */}
                    <div className="p-4 rounded-xl bg-[#1E293B] text-white space-y-2">
                      <p className="font-semibold text-[#E5C88B] flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5" />
                        <span>Layer 3 · Admin-Only Confidential Death Proof</span>
                      </p>
                      <p className="text-slate-200">{selectedObituary.verification.deathProofType}</p>
                      <p className="font-mono text-[11px] text-slate-300 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-[#E5C88B]" />
                        <span>{selectedObituary.verification.deathProofFileName}</span>
                      </p>
                      {selectedObituary.verification.deathProofPreviewUrl && (
                        <img
                          src={selectedObituary.verification.deathProofPreviewUrl}
                          alt="Confidential death proof preview"
                          className="mt-2 max-h-28 rounded border border-slate-600"
                        />
                      )}
                    </div>

                    {/* Layer 4 */}
                    <div className="p-4 rounded-xl bg-[#FAF9F6] border border-slate-200/80 space-y-2">
                      <p className="font-semibold text-[#1E293B]">
                        Layer 4 · Family Consent Link Status
                      </p>
                      <p className="text-slate-600">
                        Contact: <strong>{selectedObituary.verification.familyConsentContactName}</strong>
                      </p>
                      <p
                        className={`font-semibold ${
                          selectedObituary.verification.familyConsentStatus === 'Approved'
                            ? 'text-[#15803D]'
                            : 'text-[#8E6D2F]'
                        }`}
                      >
                        Status: {selectedObituary.verification.familyConsentStatus}
                        {selectedObituary.verification.familyConsentApprovedAt
                          ? ` (${selectedObituary.verification.familyConsentApprovedAt})`
                          : ''}
                      </p>
                      {selectedObituary.verification.familyConsentStatus !== 'Approved' && (
                        <button
                          type="button"
                          onClick={() => {
                            confirmFamilyConsent(
                              selectedObituary.verification!.referenceId,
                              selectedObituary.verification!.familyConsentContactName
                            );
                            notify('Family Consent confirmed via Admin desk.');
                          }}
                          className="text-[11px] font-semibold text-[#1E293B] underline cursor-pointer"
                        >
                          Mark Verbal Family Consent Confirmed
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 p-4 rounded-xl bg-[#FAF9F6]">
                    Pre-verified pilot seed record · Verified by {selectedObituary.verifiedBy}.
                  </p>
                )}

                {/* Layer 6: Direct Verification Call Logger + Publish Decision */}
                {selectedObituary.status !== 'verified' && (
                  <div className="pt-5 border-t border-slate-100 space-y-4">
                    <div className="p-4 rounded-xl bg-[#FAF9F6] border border-slate-200/80 space-y-3">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8E6D2F] flex items-center gap-1.5">
                        <PhoneCall className="w-3.5 h-3.5" />
                        <span>Layer 6 — Direct Verification Call Log</span>
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={callVerifiedBy}
                          onChange={(e) => setCallVerifiedBy(e.target.value)}
                          placeholder="Verified By (e.g., Parish Secretary, Ward Member)"
                          className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg"
                        />
                        <input
                          type="text"
                          value={callNotes}
                          onChange={(e) => setCallNotes(e.target.value)}
                          placeholder="Call note (e.g., Confirmed rites schedule with family)"
                          className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg"
                        />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            recordVerificationCall(
                              selectedObituary.id,
                              callVerifiedBy.trim() || 'Super Admin Verification Call',
                              callNotes.trim() || 'Confirmed authenticity over direct phone call.'
                            );
                            notify('Direct verification call logged to immutable audit trail.');
                          }}
                          className="px-3.5 py-2 text-xs font-semibold text-[#1E293B] bg-white border border-slate-300 hover:border-[#B0893E] rounded-lg cursor-pointer"
                        >
                          Record Verification Call
                        </button>

                        {selectedObituary.verification?.directCallDone && (
                          <span className="text-xs font-semibold text-[#15803D]">
                            ✓ Call Logged ({selectedObituary.verification.directCallVerifiedBy})
                          </span>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Admin Decision / Correction Note (Visible on Tracker)
                      </label>
                      <input
                        type="text"
                        value={decisionNotes}
                        onChange={(e) => setDecisionNotes(e.target.value)}
                        placeholder="Optional approval or correction instructions..."
                        className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          approveAndPublishObituary(
                            selectedObituary.id,
                            callVerifiedBy.trim() || 'Super Admin 7-Layer Desk',
                            decisionNotes.trim() || undefined
                          );
                          setDecisionNotes('');
                          notify(
                            `Approved & Published! ${selectedObituary.fullName} is now LIVE in the Public 14-District Directory with Verified ✓.`
                          );
                        }}
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors cursor-pointer"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>Approve & Publish (Verified ✓)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          rejectOrRequestCorrectionObituary(
                            selectedObituary.id,
                            'correction_requested',
                            decisionNotes.trim() || 'Please upload a clearer hospital/ward attestation.'
                          );
                          setDecisionNotes('');
                          notify('Correction requested and reflected on the Verification Tracker.');
                        }}
                        className="px-4 py-2.5 text-xs font-semibold text-[#8E6D2F] bg-[#FAF9F6] border border-[#B0893E]/50 hover:bg-[#F3EFE6] rounded-lg cursor-pointer"
                      >
                        Request Correction
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          rejectOrRequestCorrectionObituary(
                            selectedObituary.id,
                            'rejected',
                            decisionNotes.trim() || 'Unable to verify authenticity across Layers 1–6.'
                          );
                          setDecisionNotes('');
                          notify('Notice rejected and kept strictly hidden from public directory.');
                        }}
                        className="px-4 py-2.5 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 hover:bg-red-100 rounded-lg cursor-pointer"
                      >
                        Reject Notice
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      )}

      {/* TAB 3: AGENCY QUEUE & LAYER 5 DISTRICT JURISDICTION LOCKING (S08) */}
      {tab === 'agencies' && (
        <div className="space-y-8">
          {/* Pending Agency KYC Queue */}
          <section className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <Building2 className="w-5 h-5 text-[#B0893E]" />
              <h2 className="font-serif text-2xl font-semibold text-[#1E293B]">
                Pending Agency KYC Queue ({pendingAgencies.length})
              </h2>
            </div>

            {pendingAgencies.length === 0 ? (
              <p className="text-xs text-slate-500 py-3">No pending agency KYC applications.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pendingAgencies.map((ag) => (
                  <div
                    key={ag.id}
                    className="p-5 rounded-xl bg-[#FAF9F6] border border-slate-200/80 space-y-3"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono text-slate-500">{ag.kycLicenseRef}</span>
                      <span className="font-semibold text-[#8E6D2F]">Pending KYC</span>
                    </div>
                    <h3 className="font-serif text-xl font-semibold text-[#1E293B]">{ag.name}</h3>
                    <p className="text-xs text-slate-600">
                      Owner: <strong>{ag.ownerName}</strong> · GSTIN: <span className="font-mono">{ag.gstin}</span>
                    </p>
                    <p className="text-xs text-slate-600">
                      Requested Districts: {(ag.allowedDistricts ?? [ag.district]).join(', ')}
                    </p>
                    <div className="flex gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          approveAgencyKyc(ag.id, ag.allowedDistricts ?? [ag.district]);
                          notify(`${ag.name} approved with Verified Agency ✓ badge and published to Services Directory!`);
                        }}
                        className="px-4 py-2 text-xs font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg cursor-pointer"
                      >
                        Approve & Grant Verified Agency ✓
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          rejectAgencyKyc(ag.id);
                          notify(`${ag.name} KYC application rejected.`);
                        }}
                        className="px-3.5 py-2 text-xs font-semibold text-red-700 bg-white border border-red-200 rounded-lg cursor-pointer"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Active Agencies & Layer 5 Jurisdiction Matrix */}
          <section className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4">
            <div className="pb-3 border-b border-slate-100">
              <h2 className="font-serif text-2xl font-semibold text-[#1E293B]">
                Layer 5 — District Jurisdiction Locking per Agency
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Agencies can ONLY post family obituaries in the districts checked below. Unchecked districts are strictly blocked in the Agency Portal.
              </p>
            </div>

            <div className="divide-y divide-slate-100">
              {agencies.map((ag) => {
                const allowed = ag.allowedDistricts ?? [ag.district];
                return (
                  <div key={ag.id} className="py-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-semibold text-[#15803D]">
                            {ag.verified ? 'Verified Agency ✓' : 'Unverified'}
                          </span>
                          <span className="text-slate-300">·</span>
                          <span className="text-slate-500">Live Status: {ag.availability}</span>
                          <span className="text-slate-300">·</span>
                          <span className="font-mono text-slate-500">{ag.gstin}</span>
                        </div>
                        <h3 className="font-serif text-xl font-semibold text-[#1E293B] mt-0.5">
                          {ag.name}
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => updateAgencyJurisdiction(ag.id, allowed, !ag.verified)}
                        className="px-3 py-1.5 text-xs font-semibold text-[#1E293B] bg-[#FAF9F6] border border-slate-300 rounded-lg cursor-pointer"
                      >
                        {ag.verified ? 'Suspend Verified Seal' : 'Restore Verified Seal ✓'}
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {KERALA_DISTRICTS.map((dist) => {
                        const checked = allowed.includes(dist.id);
                        return (
                          <button
                            key={dist.id}
                            type="button"
                            onClick={() => handleToggleAgencyDistrict(ag.id, dist.id)}
                            className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer ${
                              checked
                                ? 'bg-[#1E293B] text-white border-[#1E293B]'
                                : 'bg-[#FAF9F6] text-slate-500 border-slate-200 hover:border-[#B0893E]'
                            }`}
                          >
                            {checked ? '✓ ' : ''}
                            {dist.en}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: GEOGRAPHY MASTER DATA (S02–S05) */}
      {tab === 'geography' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-5 bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#B0893E]" />
              <h2 className="font-serif text-2xl font-semibold text-[#1E293B]">
                Add Local Body / Institution
              </h2>
            </div>
            <form onSubmit={handleAddGeography} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">District (14)</label>
                <select
                  value={geoDistrict}
                  onChange={(e) => setGeoDistrict(e.target.value as DistrictId)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                >
                  {KERALA_DISTRICTS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.en} ({d.ml})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Taluk Name</label>
                <input
                  type="text"
                  required
                  value={geoTaluk}
                  onChange={(e) => setGeoTaluk(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Panchayat / Municipality *
                </label>
                <input
                  type="text"
                  required
                  value={geoLocalBody}
                  onChange={(e) => setGeoLocalBody(e.target.value)}
                  placeholder="e.g., Arpookara Grama Panchayat"
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Parish / Temple / Mahallu *
                </label>
                <input
                  type="text"
                  required
                  value={geoInstitution}
                  onChange={(e) => setGeoInstitution(e.target.value)}
                  placeholder="e.g., St. Jude Church, Arpookara"
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 text-xs font-semibold text-white bg-[#1E293B] hover:bg-[#334155] rounded-lg cursor-pointer"
              >
                Add to Kerala Master Registry
              </button>
            </form>
          </section>

          <section className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl p-6 space-y-5">
            <h2 className="font-serif text-2xl font-semibold text-[#1E293B]">
              14-District Master Directory Structure
            </h2>
            <div className="divide-y divide-slate-100 max-h-[520px] overflow-y-auto text-xs">
              {KERALA_DISTRICTS.map((d) => (
                <div key={d.id} className="py-3 flex items-start justify-between gap-4">
                  <div>
                    <p className="font-semibold text-sm text-[#1E293B]">
                      {d.en} · <span className="text-slate-500 font-normal">{d.ml}</span>
                    </p>
                    <p className="text-slate-600 mt-0.5">
                      Taluks ({d.taluks.length}): {d.taluks.map((tk) => tk.name).join(', ')}
                    </p>
                  </div>
                  <span
                    className={`font-semibold shrink-0 ${
                      d.isPilot ? 'text-[#15803D]' : 'text-slate-500'
                    }`}
                  >
                    {d.isPilot ? 'Pilot Active' : 'Ready'}
                  </span>
                </div>
              ))}
            </div>

            {customGeography.length > 0 && (
              <div className="pt-4 border-t border-slate-100 space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8E6D2F]">
                  Admin-Added Local Bodies ({customGeography.length})
                </h3>
                {customGeography.map((cg) => (
                  <div key={cg.id} className="text-xs text-slate-700">
                    <strong>{cg.district}</strong> / {cg.taluk} — {cg.localBody} · {cg.institutionName}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 5: MEMBERSHIP PLANS, COMMISSIONS & GST FINANCE (S09–S10) */}
      {tab === 'finance' && (
        <div className="space-y-8">
          {/* Membership Plans */}
          <section className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <Receipt className="w-5 h-5 text-[#B0893E]" />
              <h2 className="font-serif text-2xl font-semibold text-[#1E293B]">
                Agency Membership Plans & Early-Bird Discounts
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {membershipPlans.map((pl) => {
                const netPrice = pl.isTrial
                  ? 0
                  : Math.round(pl.basePriceInr * (1 - pl.discountPercent / 100));
                return (
                  <div
                    key={pl.id}
                    className="p-4 rounded-xl bg-[#FAF9F6] border border-slate-200/80 space-y-3 flex flex-col justify-between"
                  >
                    <div className="space-y-1">
                      <p className="text-[11px] font-semibold text-[#8E6D2F]">
                        Up to {pl.maxDistricts} District{pl.maxDistricts > 1 ? 's' : ''} · {pl.durationLabel}
                      </p>
                      <h3 className="font-serif text-lg font-semibold text-[#1E293B]">{pl.name}</h3>
                      <p className="font-serif text-2xl font-semibold text-[#1E293B] tabular-nums">
                        {pl.isTrial ? 'FREE (₹0)' : `₹${netPrice.toLocaleString('en-IN')}`}
                      </p>
                    </div>

                    {!pl.isTrial && (
                      <div className="pt-2 border-t border-slate-200/70 space-y-2 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-slate-500">Discount %</span>
                          <input
                            type="number"
                            min={0}
                            max={60}
                            value={pl.discountPercent}
                            onChange={(e) =>
                              updateMembershipPlan(pl.id, pl.basePriceInr, Number(e.target.value) || 0)
                            }
                            className="w-16 px-2 py-1 bg-white border border-slate-200 rounded text-right tabular-nums"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Newspaper Commissions & GST Invoices */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-5 bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-[#1E293B]">
                Newspaper Ad Desk Commissions
              </h2>
              <div className="divide-y divide-slate-100 text-xs">
                {newspaperCommissions.map((cfg) => (
                  <div key={cfg.newspaper} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[#1E293B]">{cfg.newspaper}</p>
                      <p className="text-slate-500">{cfg.deskEmail}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={5}
                        max={30}
                        value={cfg.commissionPercent}
                        onChange={(e) =>
                          updateNewspaperCommission(cfg.newspaper, Number(e.target.value) || 10)
                        }
                        className="w-14 px-2 py-1 bg-[#FAF9F6] border border-slate-200 rounded text-right tabular-nums font-semibold"
                      />
                      <span className="text-slate-500">%</span>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-slate-500 pt-2">
                Forwarded Newspaper Ad Orders Logged: <strong className="tabular-nums">{newspaperAds.length}</strong>
              </p>
            </section>

            <section className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-[#1E293B]">
                Automated GST Invoice Records ({gstInvoices.length})
              </h2>
              <div className="divide-y divide-slate-100 text-xs">
                {gstInvoices.map((inv) => (
                  <div key={inv.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-mono font-semibold text-[#1E293B]">{inv.invoiceNumber}</p>
                      <p className="text-slate-600">{inv.agencyName} · {inv.planName}</p>
                      <p className="text-slate-400">
                        {inv.paymentGateway} · Ref {inv.paymentRef}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-sm text-[#1E293B] tabular-nums">
                        ₹{inv.totalInr.toLocaleString('en-IN')}
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveInvoice(inv)}
                        className="px-3 py-1.5 text-xs font-semibold text-[#1E293B] bg-[#FAF9F6] border border-slate-300 hover:border-[#B0893E] rounded-lg cursor-pointer"
                      >
                        View GST Invoice
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* TAB 6: SAFETY, TAKEDOWNS & IMMUTABLE AUDIT LOGS (S14–S15) */}
      {tab === 'safety' && (
        <div className="space-y-8">
          <section className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <ShieldAlert className="w-5 h-5 text-red-700" />
              <h2 className="font-serif text-2xl font-semibold text-[#1E293B]">
                Public Fake Reports & Urgent Family Takedowns ({moderationReports.length})
              </h2>
            </div>

            {moderationReports.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">
                Zero active safety reports. Any Report Fake or Family Takedown submitted from Prompt 1 memorial pages appears here instantly for 1-click unpublish.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {moderationReports.map((rep) => (
                  <div
                    key={rep.id}
                    className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-semibold ${
                            rep.reportType === 'family_takedown' ? 'text-red-700' : 'text-[#8E6D2F]'
                          }`}
                        >
                          {rep.reportType === 'family_takedown'
                            ? 'URGENT FAMILY TAKEDOWN'
                            : 'REPORT FAKE FLAG'}
                        </span>
                        <span className="text-slate-300">·</span>
                        <span className="font-mono text-slate-500">{rep.id}</span>
                        <span className="text-slate-300">·</span>
                        <span className="font-semibold text-[#1E293B]">{rep.status}</span>
                      </div>
                      <p className="font-serif text-xl font-semibold text-[#1E293B]">
                        {rep.obituaryName}
                      </p>
                      <p className="text-slate-600">
                        Filed by {rep.reporterName} ({rep.relationshipOrRole}, {rep.reporterPhone}): “{rep.reason}”
                      </p>
                    </div>

                    {rep.status === 'Logged for Review' && (
                      <div className="flex flex-wrap gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            resolveModerationReport(rep.id, 'unpublish');
                            notify(`1-Click Unpublish executed for ${rep.obituaryName}. Removed from Public Directory.`);
                          }}
                          className="px-4 py-2 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg cursor-pointer"
                        >
                          1-Click Unpublish & Resolve
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            resolveModerationReport(rep.id, 'dismiss');
                            notify('Flag dismissed as verified authentic.');
                          }}
                          className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-[#FAF9F6] border border-slate-300 rounded-lg cursor-pointer"
                        >
                          Dismiss (Verified Safe)
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <ClipboardList className="w-5 h-5 text-[#B0893E]" />
              <h2 className="font-serif text-2xl font-semibold text-[#1E293B]">
                Immutable System Audit Log ({auditLogs.length})
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="py-2.5 pr-4 font-semibold">Timestamp</th>
                    <th className="py-2.5 pr-4 font-semibold">Actor</th>
                    <th className="py-2.5 pr-4 font-semibold">Action</th>
                    <th className="py-2.5 pr-4 font-semibold">Target</th>
                    <th className="py-2.5 font-semibold">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-3 pr-4 whitespace-nowrap tabular-nums text-slate-500">
                        {log.timestamp}
                      </td>
                      <td className="py-3 pr-4 font-medium text-[#1E293B] whitespace-nowrap">
                        {log.actorName}
                      </td>
                      <td className="py-3 pr-4 font-mono font-semibold text-[#8E6D2F] whitespace-nowrap">
                        {log.action}
                      </td>
                      <td className="py-3 pr-4 font-medium text-[#1E293B]">{log.target}</td>
                      <td className="py-3 text-slate-600">{log.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {activeInvoice && (
        <GstInvoiceModal invoice={activeInvoice} onClose={() => setActiveInvoice(null)} />
      )}
    </div>
  );
};
