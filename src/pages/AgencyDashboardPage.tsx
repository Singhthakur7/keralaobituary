import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  CreditCard,
  Lock,
  ShieldCheck,
  X,
  FileCheck,
  CalendarCheck,
  Receipt,
  ExternalLink,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { KERALA_DISTRICTS, getDistrictName } from '../data/keralaLocations';
import { DistrictId, FaithTradition, GstInvoice, MembershipPlan, ObituaryRecord } from '../types/portal';
import { GstInvoiceModal } from '../components/GstInvoiceModal';
import { uploadToCloudinary } from '../utils/cloudinary';

type AgencyTab = 'profile_availability' | 'bookings' | 'post_obituary' | 'membership';

export const AgencyDashboardPage: React.FC = () => {
  const {
    currentUser,
    loginAsRole,
    agencies,
    allAgencies,
    bookings,
    membershipPlans,
    gstInvoices,
    language,
    updateAgencyAvailability,
    updateBookingStatus,
    submitVerificationObituary,
    purchaseAgencyPlan,
  } = usePortal();

  const [selectedAgencyId, setSelectedAgencyId] = useState<string>(
    currentUser?.agencyId || agencies[0]?.id || 'ag-ktm-01'
  );
  const [tab, setTab] = useState<AgencyTab>('profile_availability');
  const [banner, setBanner] = useState<string | null>(null);

  // District-Scoped Obituary Posting (Layer 5 Lock)
  const [obName, setObName] = useState('');
  const [obHouse, setObHouse] = useState('');
  const [obAge, setObAge] = useState('75');
  const [obFaith, setObFaith] = useState<FaithTradition>('christian');
  const [obDistrict, setObDistrict] = useState<DistrictId>('kottayam');
  const [obTaluk, setObTaluk] = useState('Kottayam');
  const [obInstitution, setObInstitution] = useState('Local Parish / Temple / Mahallu');
  const [obFamilyMobile, setObFamilyMobile] = useState('+91 98470 55110');
  const [obPhotoUrl, setObPhotoUrl] = useState<string | undefined>(undefined);
  const [obProofFile, setObProofFile] = useState('');
  const [obProofUrl, setObProofUrl] = useState<string | undefined>(undefined);
  const [obUploading, setObUploading] = useState(false);
  const [postedRef, setPostedRef] = useState<string | null>(null);

  // Razorpay / Cashfree Membership Checkout Modal
  const [checkoutPlan, setCheckoutPlan] = useState<MembershipPlan | null>(null);
  const [gateway, setGateway] = useState<'Razorpay' | 'Cashfree'>('Razorpay');
  const [payMethod, setPayMethod] = useState<'UPI' | 'Card' | 'NetBanking'>('UPI');
  const [upiId, setUpiId] = useState('karunyahearse@okhdfcbank');
  const [checkoutDistricts, setCheckoutDistricts] = useState<DistrictId[]>(['kottayam']);
  const [issuedInvoice, setIssuedInvoice] = useState<GstInvoice | null>(null);

  const activeAgency = useMemo(
    () =>
      allAgencies.find((a) => a.id === (currentUser?.agencyId || selectedAgencyId)) ||
      allAgencies.find((a) => a.id === selectedAgencyId) ||
      agencies[0],
    [allAgencies, agencies, currentUser, selectedAgencyId]
  );

  const allowedDistricts: DistrictId[] = useMemo(
    () => activeAgency?.allowedDistricts ?? (activeAgency ? [activeAgency.district] : ['kottayam']),
    [activeAgency]
  );

  const agencyBookings = useMemo(() => {
    if (!activeAgency) return bookings;
    const mine = bookings.filter((b) => b.agencyId === activeAgency.id);
    return mine.length > 0 ? mine : bookings;
  }, [bookings, activeAgency]);

  const agencyInvoices = useMemo(
    () => gstInvoices.filter((inv) => inv.agencyId === activeAgency?.id),
    [gstInvoices, activeAgency]
  );

  const isDistrictAllowed = allowedDistricts.includes(obDistrict);

  const selectedDistObj = useMemo(
    () => KERALA_DISTRICTS.find((d) => d.id === obDistrict) ?? KERALA_DISTRICTS[4],
    [obDistrict]
  );

  const showNotice = (msg: string) => {
    setBanner(msg);
    setTimeout(() => setBanner(null), 5000);
  };

  const handleAgencyPostObituary = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAgency || !isDistrictAllowed) return;
    if (!obName.trim() || !obHouse.trim()) return;

    const refId = `KM-AGY-2612-${Math.floor(1000 + Math.random() * 8999)}`;
    const slug =
      `${obName}-${obHouse}-${obTaluk}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') + `-${Math.floor(100 + Math.random() * 899)}`;

    const record: ObituaryRecord = {
      id: `ob-agy-${Date.now()}`,
      slug,
      fullName: obName.trim(),
      houseName: obHouse.trim(),
      age: Number(obAge) || 75,
      birthDate: '1951',
      passingDate: '2026-12-15',
      district: obDistrict,
      taluk: obTaluk,
      localBody: selectedDistObj.taluks[0]?.localBodies[0] || obTaluk,
      institutionName: obInstitution.trim() || 'Local Community Institution',
      institutionType: obFaith === 'christian' ? 'Parish' : obFaith === 'hindu' ? 'Temple' : obFaith === 'muslim' ? 'Mahallu' : 'Civic',
      faith: obFaith,
      verified: false,
      verifiedBy: `Submitted by Verified Agency: ${activeAgency.name}`,
      photoUrl: obPhotoUrl,
      portraitInitials: obName.trim().slice(0, 2).toUpperCase(),
      biography: `Submitted via authorized district partner ${activeAgency.name} on behalf of the ${obHouse.trim()} family.`,
      publicViewing: {
        dateLabel: '16 December 2026',
        timeLabel: '09:00 AM – 01:00 PM IST',
        location: `${obHouse.trim()}, ${obTaluk}`,
      },
      finalRites: {
        dateLabel: '16 December 2026',
        timeLabel: '02:30 PM IST',
        ceremonyName: 'Final Rites & Service',
        venueName: obInstitution.trim() || `${obTaluk} Memorial Grounds`,
        venueAddress: `${obTaluk}, ${selectedDistObj.en}, Kerala`,
        mapsQuery: `${obInstitution} ${obTaluk} Kerala`,
      },
      familyTree: [{ relation: 'Primary Family Contact', name: `${obHouse.trim()} Family` }],
      liveStream: {
        enabled: false,
        isPrivate: false,
        rtmpStreamTitle: `${obName.trim()} Memorial`,
        scheduledTime: '16 Dec 2026',
        cameraAngles: ['Main'],
      },
      tributes: [],
      attendanceRegister: [],
      remembranceDate: '15 December',
      status: 'pending',
      referenceId: refId,
      submittedByRole: 'agency',
      submittedByAgencyId: activeAgency.id,
      verification: {
        referenceId: refId,
        submittedAt: new Date().toISOString(),
        submitterName: activeAgency.name,
        submitterRelation: 'Verified Funeral Agency Coordinator',
        kycIdType: 'Masked Aadhaar',
        kycDocFileName: `agency_kyc_${activeAgency.kycLicenseRef || activeAgency.id}.pdf`,
        kycCaptured: true,
        submitterMobile: activeAgency.phone,
        submitterOtpVerified: true,
        primaryFamilyMobile: obFamilyMobile.trim(),
        primaryFamilyOtpVerified: true,
        digitalFootprint: {
          ipAddress: '117.203.149.12',
          deviceId: `KM-AGY-${activeAgency.id.toUpperCase()}`,
          gpsCoords: `9.5916° N, 76.5222° E (${selectedDistObj.en} Verified Agency Hub)`,
          capturedAt: 'Just now',
        },
        deathProofType: 'Hospital Death / Discharge Summary',
        deathProofFileName: obProofFile || 'family_signed_hospital_summary.pdf',
        deathProofPreviewUrl: obProofUrl,
        deathProofUploaded: true,
        familyConsentToken: `CONSENT-${refId.slice(-4)}`,
        familyConsentContactName: `${obHouse.trim()} Family Contact`,
        familyConsentStatus: 'Pending',
        agencyJurisdictionChecked: true,
        agencyNameIfApplicable: activeAgency.name,
        directCallDone: false,
      },
    };

    submitVerificationObituary(record);
    setPostedRef(refId);
    setObName('');
    setObHouse('');
    setObPhotoUrl(undefined);
    setObProofFile('');
    setObProofUrl(undefined);
    showNotice(`Queued notice ${refId} under Layer 5 Approved Jurisdiction (${selectedDistObj.en}). Hidden until verification desk approves.`);
  };

  const openCheckout = (plan: MembershipPlan) => {
    setCheckoutPlan(plan);
    setCheckoutDistricts(allowedDistricts.slice(0, plan.maxDistricts));
  };

  const toggleCheckoutDistrict = (id: DistrictId) => {
    if (!checkoutPlan) return;
    setCheckoutDistricts((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((d) => d !== id) : prev;
      }
      if (prev.length >= checkoutPlan.maxDistricts) return prev;
      return [...prev, id];
    });
  };

  const handleCompletePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAgency || !checkoutPlan) return;
    const invoice = purchaseAgencyPlan({
      agencyId: activeAgency.id,
      planId: checkoutPlan.id,
      gateway: checkoutPlan.isTrial ? 'Early-Bird Trial' : gateway,
      selectedDistricts: checkoutDistricts,
    });
    setCheckoutPlan(null);
    setIssuedInvoice(invoice);
    showNotice(`Plan "${checkoutPlan.name}" activated! Automated GST Invoice ${invoice.invoiceNumber} generated.`);
  };

  if (!activeAgency) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
      {/* Header */}
      <div className="pb-6 border-b border-slate-200/80 flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-start gap-4">
          {activeAgency.logoUrl && (
            <img
              src={activeAgency.logoUrl}
              alt={`${activeAgency.name} logo`}
              className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0 mt-1"
            />
          )}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#8E6D2F]">
              Agency & Event Company Portal · A01–A15
            </p>
            <h1 className="mt-1 font-serif text-3xl sm:text-5xl font-semibold text-[#1E293B]">
              {activeAgency.name}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
              <span
                className={`inline-flex items-center gap-1 font-semibold ${
                  activeAgency.verified ? 'text-[#15803D]' : 'text-[#8E6D2F]'
                }`}
              >
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                {activeAgency.verified ? 'Verified Agency ✓' : 'KYC Verification Pending'}
              </span>
              <span className="text-slate-300">·</span>
              <span className="text-slate-600">
                Layer 5 Approved Districts:{' '}
                <strong className="text-[#1E293B]">
                  {allowedDistricts.map((d) => getDistrictName(d, language)).join(', ')}
                </strong>
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Switch active agency"
            value={activeAgency.id}
            onChange={(e) => setSelectedAgencyId(e.target.value)}
            className="px-3 py-2 text-xs font-medium bg-white border border-slate-300 rounded-lg"
          >
            {allAgencies.map((ag) => (
              <option key={ag.id} value={ag.id}>
                {ag.name} ({ag.district})
              </option>
            ))}
          </select>

          {currentUser?.role !== 'agency' && (
            <button
              type="button"
              onClick={() => loginAsRole('agency', { agencyId: activeAgency.id, name: activeAgency.name })}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-[#1E293B] rounded-lg cursor-pointer"
            >
              Activate Agency Session
            </button>
          )}
        </div>
      </div>

      {activeAgency.approvalStatus === 'pending' && (
        <div className="p-4 rounded-xl bg-[#F3EFE6] border border-[#B0893E]/40 text-xs sm:text-sm text-[#1E293B]">
          <strong>KYC Verification In Review:</strong> Your agency profile and business proof document are synced with Firebase RTDB and queued for verification. Once approved, your listing will appear live on the Public Services Directory with the Verified Agency ✓ seal.
        </div>
      )}

      {/* Prominent 1-Click Live Availability Strip */}
      <section className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            1-Click Live Directory Availability (Syncs Instantly to Public Services Directory)
          </p>
          <p className="mt-1 text-sm text-[#1E293B]">
            Current Public Status:{' '}
            <strong
              className={
                activeAgency.availability === 'Available' ? 'text-[#15803D]' : 'text-[#9A6B26]'
              }
            >
              {activeAgency.availability === 'Available' ? 'Available Now' : 'Currently Busy'}
            </strong>{' '}
            <span className="text-xs text-slate-500">· Updated {activeAgency.lastUpdated}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              updateAgencyAvailability(activeAgency.id, 'Available');
              showNotice(`${activeAgency.name} is now marked AVAILABLE on the Public Funeral Services Directory.`);
            }}
            className={`px-4 py-2.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
              activeAgency.availability === 'Available'
                ? 'bg-[#15803D] text-white border-[#15803D]'
                : 'bg-[#FAF9F6] text-slate-700 border-slate-300 hover:border-[#15803D]'
            }`}
          >
            Set Available Now
          </button>

          <button
            type="button"
            onClick={() => {
              updateAgencyAvailability(activeAgency.id, 'Busy');
              showNotice(`${activeAgency.name} is now marked BUSY on the Public Funeral Services Directory.`);
            }}
            className={`px-4 py-2.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
              activeAgency.availability === 'Busy'
                ? 'bg-[#9A6B26] text-white border-[#9A6B26]'
                : 'bg-[#FAF9F6] text-slate-700 border-slate-300 hover:border-[#9A6B26]'
            }`}
          >
            Set Currently Busy
          </button>

          <Link
            to="/funeral-services"
            className="inline-flex items-center gap-1 px-3.5 py-2.5 text-xs font-semibold text-[#1E293B] bg-[#FAF9F6] border border-slate-200 hover:border-[#B0893E] rounded-lg whitespace-nowrap"
          >
            <span>Verify on Public Page</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {banner && (
        <div className="p-4 rounded-xl bg-white border border-[#15803D]/50 text-sm font-medium text-[#15803D]">
          {banner}
        </div>
      )}

      {/* Agency Workspace Tabs */}
      <div
        role="tablist"
        aria-label="Agency portal tabs"
        className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200/80"
      >
        {[
          { id: 'profile_availability' as AgencyTab, label: 'Profile & KYC Status' },
          { id: 'bookings' as AgencyTab, label: `Booking Inbox (${agencyBookings.length})` },
          { id: 'post_obituary' as AgencyTab, label: 'District-Scoped Obituary Posting (Layer 5)' },
          { id: 'membership' as AgencyTab, label: 'Membership Plans & GST Billing' },
        ].map((item) => (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={`px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              tab === item.id
                ? 'bg-[#1E293B] text-white'
                : 'text-slate-600 hover:text-[#1E293B] hover:bg-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB 1: PROFILE & KYC */}
      {tab === 'profile_availability' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-[#1E293B]">
              Agency Profile & Verified Credentials
            </h2>
            <dl className="divide-y divide-slate-100 text-sm">
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-slate-500">Registered Agency Name</dt>
                <dd className="font-semibold text-[#1E293B] text-right">{activeAgency.name}</dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-slate-500">Primary Hub</dt>
                <dd className="font-medium text-[#1E293B]">
                  {activeAgency.taluk}, {getDistrictName(activeAgency.district, language)}
                </dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-slate-500">GSTIN</dt>
                <dd className="font-mono text-xs text-[#1E293B]">{activeAgency.gstin}</dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-slate-500">KYC License Reference</dt>
                <dd className="font-mono text-xs text-[#1E293B]">{activeAgency.kycLicenseRef}</dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-slate-500">Transparent Rate Card</dt>
                <dd className="text-xs text-slate-700 text-right max-w-sm">{activeAgency.rateSummary}</dd>
              </div>
            </dl>
          </section>

          <section className="lg:col-span-5 bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-[#B0893E]" />
              <h2 className="font-serif text-2xl font-semibold text-[#1E293B]">
                Layer 5 Jurisdiction Scope
              </h2>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Your agency is authorized to post family obituaries and accept verified referrals in the districts below. To expand across Kerala, upgrade your membership plan or request Super Admin unlock.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {allowedDistricts.map((d) => (
                <span
                  key={d}
                  className="px-3 py-1.5 text-xs font-semibold text-[#15803D] bg-[#FAF9F6] border border-[#15803D]/35 rounded-lg"
                >
                  ✓ {getDistrictName(d, language)}
                </span>
              ))}
            </div>
            <p className="text-xs text-slate-500 pt-2">
              Plan Valid Until: <strong className="tabular-nums">{activeAgency.planExpiresAt}</strong>
            </p>
          </section>
        </div>
      )}

      {/* TAB 2: BOOKING INBOX */}
      {tab === 'bookings' && (
        <section className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1E293B] flex items-center gap-2">
              <CalendarCheck className="w-5 h-5 text-[#B0893E]" />
              <span>Customer Service Booking Inbox</span>
            </h2>
            <span className="text-xs font-semibold text-slate-500 tabular-nums">
              {agencyBookings.length} requests
            </span>
          </div>

          {agencyBookings.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              No customer bookings received yet. Bookings submitted from Prompt 1’s Funeral Services Directory appear here immediately.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {agencyBookings.map((bk) => (
                <article
                  key={bk.id}
                  className="py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-semibold text-[#1E293B]">{bk.id}</span>
                      <span className="text-slate-300">·</span>
                      <span className="font-semibold text-[#8E6D2F]">{bk.agencyName}</span>
                      <span className="text-slate-300">·</span>
                      <span
                        className={`font-semibold ${
                          bk.status === 'Accepted' || bk.status === 'Completed'
                            ? 'text-[#15803D]'
                            : bk.status === 'Rejected'
                              ? 'text-red-700'
                              : 'text-[#8E6D2F]'
                        }`}
                      >
                        {bk.status}
                      </span>
                    </div>
                    <p className="font-serif text-xl font-semibold text-[#1E293B]">
                      {bk.requesterName} ({bk.phone})
                    </p>
                    <p className="text-slate-600">
                      {bk.address} · Preferred Time: <strong>{bk.preferredTime}</strong>
                    </p>
                    {bk.notes && <p className="text-slate-500">Notes: {bk.notes}</p>}
                  </div>

                  <div className="flex flex-wrap gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        updateBookingStatus(bk.id, 'Accepted');
                        showNotice(`Booking ${bk.id} accepted.`);
                      }}
                      className="px-3.5 py-2 text-xs font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg cursor-pointer"
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        updateBookingStatus(bk.id, 'Completed');
                        showNotice(`Booking ${bk.id} marked Completed.`);
                      }}
                      className="px-3.5 py-2 text-xs font-semibold text-white bg-[#1E293B] hover:bg-[#334155] rounded-lg cursor-pointer"
                    >
                      Mark Completed
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        updateBookingStatus(bk.id, 'Rejected');
                        showNotice(`Booking ${bk.id} rejected.`);
                      }}
                      className="px-3.5 py-2 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg cursor-pointer"
                    >
                      Reject
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 3: DISTRICT-SCOPED OBITUARY POSTING (LAYER 5 LOCK) */}
      {tab === 'post_obituary' && (
        <section className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="pb-4 border-b border-slate-100">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1E293B]">
              District-Scoped Obituary Posting (Layer 5 Lock)
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Submit family-authorized notices within your approved Kerala districts. Unapproved districts are strictly blocked by Layer 5 enforcement.
            </p>
          </div>

          <form onSubmit={handleAgencyPostObituary} className="space-y-5 max-w-3xl">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Target District (Layer 5 Checked) *
                </label>
                <select
                  value={obDistrict}
                  onChange={(e) => {
                    const nextDist = e.target.value as DistrictId;
                    setObDistrict(nextDist);
                    const found = KERALA_DISTRICTS.find((d) => d.id === nextDist);
                    if (found?.taluks[0]) setObTaluk(found.taluks[0].name);
                  }}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                >
                  {KERALA_DISTRICTS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.en} {allowedDistricts.includes(d.id) ? '(Authorized ✓)' : '(Locked)'}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Taluk</label>
                <select
                  value={obTaluk}
                  onChange={(e) => setObTaluk(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                >
                  {selectedDistObj.taluks.map((tk) => (
                    <option key={tk.name} value={tk.name}>
                      {tk.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {!isDistrictAllowed && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-3 text-xs text-red-900">
                <Lock className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">
                    Layer 5 District Jurisdiction Lock Active — Posting Blocked
                  </p>
                  <p className="mt-1">
                    <strong>{activeAgency.name}</strong> is only authorized for{' '}
                    <strong>{allowedDistricts.join(', ')}</strong>. You cannot post notices in{' '}
                    <strong>{selectedDistObj.en}</strong> unless Super Admin unlocks it or you upgrade to a Multi-District Annual Combo Plan.
                  </p>
                  <button
                    type="button"
                    onClick={() => setTab('membership')}
                    className="mt-2 font-semibold underline cursor-pointer"
                  >
                    Upgrade to Multi-District Plan →
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Deceased Full Name *</label>
                <input
                  type="text"
                  required
                  value={obName}
                  onChange={(e) => setObName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">House Name (Veettu Peru) *</label>
                <input
                  type="text"
                  required
                  value={obHouse}
                  onChange={(e) => setObHouse(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Age</label>
                <input
                  type="number"
                  value={obAge}
                  onChange={(e) => setObAge(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Faith Tradition</label>
                <select
                  value={obFaith}
                  onChange={(e) => setObFaith(e.target.value as FaithTradition)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                >
                  <option value="christian">Christian</option>
                  <option value="hindu">Hindu</option>
                  <option value="muslim">Muslim</option>
                  <option value="secular">Secular</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Parish / Temple / Mahallu
                </label>
                <input
                  type="text"
                  value={obInstitution}
                  onChange={(e) => setObInstitution(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Primary Family Mobile *
                </label>
                <input
                  type="tel"
                  required
                  value={obFamilyMobile}
                  onChange={(e) => setObFamilyMobile(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Deceased Portrait Photo (Cloudinary)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    setObUploading(true);
                    try {
                      const res = await uploadToCloudinary(f);
                      setObPhotoUrl(res.secure_url);
                    } finally {
                      setObUploading(false);
                    }
                  }}
                  className="block text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-slate-300 file:text-xs file:font-semibold file:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Confidential Hospital / Ward Attestation Upload (Cloudinary)
                </label>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    setObProofFile(f.name);
                    setObUploading(true);
                    try {
                      const res = await uploadToCloudinary(f);
                      setObProofUrl(res.secure_url);
                    } finally {
                      setObUploading(false);
                    }
                  }}
                  className="block text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-slate-300 file:text-xs file:font-semibold file:bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={!isDistrictAllowed || obUploading}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1E293B] hover:bg-[#334155] rounded-lg cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <FileCheck className="w-4 h-4" />
              <span>{obUploading ? 'Uploading Proof to Cloudinary...' : 'Queue Family Obituary for Verification'}</span>
            </button>

            {postedRef && (
              <p className="text-xs font-medium text-[#15803D]">
                Submitted as Pending Verification ({postedRef}).{' '}
                <Link to={`/verification?ref=${postedRef}`} className="underline">
                  Track in 7-Layer Tracker →
                </Link>
              </p>
            )}
          </form>
        </section>
      )}

      {/* TAB 4: MEMBERSHIP CHECKOUT & AUTOMATED GST INVOICES */}
      {tab === 'membership' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {membershipPlans.map((plan) => {
              const net = plan.isTrial
                ? 0
                : Math.round(plan.basePriceInr * (1 - plan.discountPercent / 100));
              const isCurrent = activeAgency.activePlanId === plan.id;
              return (
                <article
                  key={plan.id}
                  className={`bg-white rounded-2xl p-6 border flex flex-col justify-between space-y-5 ${
                    isCurrent ? 'border-[#B0893E] ring-1 ring-[#B0893E]/30' : 'border-slate-200/90'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-[11px] font-semibold">
                      <span className="text-[#8E6D2F]">{plan.durationLabel}</span>
                      {isCurrent && <span className="text-[#15803D]">Current Plan</span>}
                    </div>
                    <h3 className="font-serif text-2xl font-semibold text-[#1E293B] leading-snug">
                      {plan.name}
                    </h3>
                    <div>
                      <span className="font-serif text-3xl font-semibold text-[#1E293B] tabular-nums">
                        {plan.isTrial ? '₹0' : `₹${net.toLocaleString('en-IN')}`}
                      </span>
                      {!plan.isTrial && (
                        <span className="ml-2 text-xs text-slate-400 line-through tabular-nums">
                          ₹{plan.basePriceInr.toLocaleString('en-IN')}
                        </span>
                      )}
                      {!plan.isTrial && (
                        <p className="text-[11px] text-slate-500 mt-0.5">+ 18% GST · Automated GST Invoice</p>
                      )}
                    </div>

                    <ul className="space-y-2 pt-2 border-t border-slate-100 text-xs text-slate-600">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-[#15803D] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => openCheckout(plan)}
                    className="w-full py-2.5 text-xs font-semibold text-white bg-[#1E293B] hover:bg-[#334155] rounded-lg cursor-pointer"
                  >
                    {plan.isTrial ? 'Activate 3-Month Free Trial' : 'Checkout via Razorpay / Cashfree'}
                  </button>
                </article>
              );
            })}
          </div>

          {/* Agency's Past GST Invoices */}
          <section className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <Receipt className="w-5 h-5 text-[#B0893E]" />
              <h2 className="font-serif text-2xl font-semibold text-[#1E293B]">
                Automated GST Invoices ({agencyInvoices.length})
              </h2>
            </div>

            {agencyInvoices.length === 0 ? (
              <p className="text-xs text-slate-500 py-3">
                Complete a trial activation or paid plan checkout above to generate your instant GST tax invoice.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 text-xs">
                {agencyInvoices.map((inv) => (
                  <div key={inv.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-mono font-semibold text-[#1E293B]">{inv.invoiceNumber}</p>
                      <p className="text-slate-600">
                        {inv.planName} · {inv.paymentGateway} ({inv.paymentRef})
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-sm text-[#1E293B] tabular-nums">
                        ₹{inv.totalInr.toLocaleString('en-IN')}
                      </span>
                      <button
                        type="button"
                        onClick={() => setIssuedInvoice(inv)}
                        className="px-3 py-1.5 text-xs font-semibold text-[#1E293B] bg-[#FAF9F6] border border-slate-300 rounded-lg cursor-pointer"
                      >
                        Print / Download GST Invoice
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Realistic Razorpay / Cashfree Checkout Modal */}
      {checkoutPlan && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#1E293B]/65 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-7 space-y-5 border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8E6D2F]">
                  Secure Partner Billing · Automated GST Invoice
                </p>
                <h3 className="mt-0.5 font-serif text-2xl font-semibold text-[#1E293B]">
                  {checkoutPlan.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutPlan(null)}
                className="p-1 text-slate-400 hover:text-[#1E293B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCompletePayment} className="space-y-5">
              {/* Select Districts up to Plan Cap */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-2">
                  Select Authorized Districts ({checkoutDistricts.length} / {checkoutPlan.maxDistricts} max)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {KERALA_DISTRICTS.map((d) => {
                    const active = checkoutDistricts.includes(d.id);
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => toggleCheckoutDistrict(d.id)}
                        className={`px-2.5 py-1 text-[11px] font-medium rounded-md border cursor-pointer ${
                          active
                            ? 'bg-[#1E293B] text-white border-[#1E293B]'
                            : 'bg-[#FAF9F6] text-slate-600 border-slate-200'
                        }`}
                      >
                        {active ? '✓ ' : ''}
                        {d.en}
                      </button>
                    );
                  })}
                </div>
              </div>

              {!checkoutPlan.isTrial && (
                <>
                  <div>
                    <span className="block text-xs font-semibold text-slate-600 mb-2">
                      Payment Gateway
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {(['Razorpay', 'Cashfree'] as const).map((gw) => (
                        <button
                          key={gw}
                          type="button"
                          onClick={() => setGateway(gw)}
                          className={`py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
                            gateway === gw
                              ? 'bg-[#1E293B] text-white border-[#1E293B]'
                              : 'bg-[#FAF9F6] text-slate-700 border-slate-200'
                          }`}
                        >
                          {gw} Secure Checkout
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#FAF9F6] border border-slate-200/80 space-y-3">
                    <div className="flex gap-2 text-xs">
                      {(['UPI', 'Card', 'NetBanking'] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setPayMethod(m)}
                          className={`px-3 py-1.5 rounded-md font-semibold cursor-pointer ${
                            payMethod === m ? 'bg-white text-[#1E293B] shadow-xs' : 'text-slate-600'
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                    {payMethod === 'UPI' ? (
                      <input
                        type="text"
                        required
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="youragency@okhdfcbank"
                        className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                      />
                    ) : (
                      <p className="text-xs text-slate-600 flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-[#B0893E]" />
                        <span>Demo {gateway} {payMethod} authorization ready for instant GST invoice test.</span>
                      </p>
                    )}
                  </div>
                </>
              )}

              {/* Tax Breakdown */}
              {(() => {
                const sub = checkoutPlan.isTrial
                  ? 0
                  : Math.round(checkoutPlan.basePriceInr * (1 - checkoutPlan.discountPercent / 100));
                const gst = Math.round(sub * 0.18);
                const total = sub + gst;
                return (
                  <div className="p-4 rounded-xl bg-[#FAF9F6] border border-slate-200/80 text-xs space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Plan Fee</span>
                      <span className="tabular-nums font-medium">₹{sub.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">GST (CGST 9% + SGST 9%)</span>
                      <span className="tabular-nums font-medium">₹{gst.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-semibold text-[#1E293B]">
                      <span>Total Payable</span>
                      <span className="tabular-nums">₹{total.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                );
              })()}

              <button
                type="submit"
                className="w-full py-3 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {checkoutPlan.isTrial
                    ? 'Confirm Trial & Generate Invoice'
                    : `Pay via ${gateway} & Issue GST Invoice`}
                </span>
              </button>
            </form>
          </div>
        </div>
      )}

      {issuedInvoice && (
        <GstInvoiceModal invoice={issuedInvoice} onClose={() => setIssuedInvoice(null)} />
      )}
    </div>
  );
};
