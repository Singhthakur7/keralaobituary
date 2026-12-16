import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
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
  Image as ImageIcon,
  Plus,
  RotateCcw,
  Upload,
  Edit3,
  LogOut,
  Globe2,
  Settings,
  MessageSquare,
  Trash2,
  X,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { KERALA_DISTRICTS, getDistrictName } from '../data/keralaLocations';
import {
  DistrictId,
  FaithTradition,
  GstInvoice,
  ObituaryRecord,
  SiteMediaItem,
  TributeEntry,
} from '../types/portal';
import { GstInvoiceModal } from '../components/GstInvoiceModal';
import { uploadToCloudinary } from '../utils/cloudinary';

type AdminTab =
  | 'overview'
  | 'verification'
  | 'site_media'
  | 'agencies'
  | 'geography'
  | 'finance'
  | 'safety'
  | 'operations';

const ADMIN_SESSION_KEY = 'km_hidden_admin_auth';

export const AdminDashboardPage: React.FC = () => {
  const {
    language,
    firebaseConnected,
    allObituaries,
    obituaries,
    allAgencies,
    agencies,
    bookings,
    nriRequests,
    newspaperAds,
    moderationReports,
    membershipPlans,
    gstInvoices,
    auditLogs,
    customGeography,
    newspaperCommissions,
    siteMedia,
    adminConfig,
    recordVerificationCall,
    approveAndPublishObituary,
    rejectOrRequestCorrectionObituary,
    unpublishObituary,
    restoreObituary,
    updateObituaryDetails,
    createVerifiedObituaryFromAdmin,
    moderateTribute,
    confirmFamilyConsent,
    approveAgencyKyc,
    rejectAgencyKyc,
    updateAgencyJurisdiction,
    updateBookingStatus,
    updateMembershipPlan,
    updateNewspaperCommission,
    addCustomGeography,
    resolveModerationReport,
    updateSiteMediaItem,
    addSiteMediaItem,
    resetSiteMediaItem,
    updateAdminConfig,
  } = usePortal();

  // Hidden Admin Gate State (never exposed in public login)
  const [isAdminAuthed, setIsAdminAuthed] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [queueFilter, setQueueFilter] = useState<'pending' | 'verified' | 'takedown' | 'other'>('pending');
  const [selectedObId, setSelectedObId] = useState<string>('');
  const [callVerifiedBy, setCallVerifiedBy] = useState('Parish Secretary / Ward Member');
  const [callNotes, setCallNotes] = useState('');
  const [decisionNotes, setDecisionNotes] = useState('');
  const [actionBanner, setActionBanner] = useState<string | null>(null);

  // Replace deceased photo + edit obituary state
  const [photoUploadProgress, setPhotoUploadProgress] = useState<number | null>(null);
  const [editingObId, setEditingObId] = useState<string | null>(null);
  const [editFullName, setEditFullName] = useState('');
  const [editHouseName, setEditHouseName] = useState('');
  const [editAge, setEditAge] = useState('');
  const [editInstitution, setEditInstitution] = useState('');
  const [editBiography, setEditBiography] = useState('');
  const [editViewingLoc, setEditViewingLoc] = useState('');
  const [editRitesTime, setEditRitesTime] = useState('');

  // Add New Verified Obituary Modal State
  const [showAddObModal, setShowAddObModal] = useState(false);
  const [newObName, setNewObName] = useState('');
  const [newObHouse, setNewObHouse] = useState('');
  const [newObAge, setNewObAge] = useState('76');
  const [newObDistrict, setNewObDistrict] = useState<DistrictId>('kottayam');
  const [newObTaluk, setNewObTaluk] = useState('Kottayam');
  const [newObLocalBody, setNewObLocalBody] = useState('Kottayam Municipality');
  const [newObFaith, setNewObFaith] = useState<FaithTradition>('christian');
  const [newObInstitution, setNewObInstitution] = useState('');
  const [newObViewing, setNewObViewing] = useState('Residence, 09:00 AM – 01:00 PM IST');
  const [newObRites, setNewObRites] = useState('16 December 2026 · 03:00 PM IST');
  const [newObBio, setNewObBio] = useState('');
  const [newObPhotoUrl, setNewObPhotoUrl] = useState('');
  const [newObUploading, setNewObUploading] = useState(false);

  // Site Media Manager State
  const [mediaProgressByKey, setMediaProgressByKey] = useState<Record<string, number>>({});
  const [manualUrlEditKey, setManualUrlEditKey] = useState<string | null>(null);
  const [manualUrlValue, setManualUrlValue] = useState('');
  const [newMediaKey, setNewMediaKey] = useState('');
  const [newMediaLabel, setNewMediaLabel] = useState('');
  const [newMediaSection, setNewMediaSection] = useState<SiteMediaItem['sectionTag']>('gallery');
  const [newMediaType, setNewMediaType] = useState<'image' | 'video'>('image');
  const [newMediaUrl, setNewMediaUrl] = useState('');
  const [newMediaCaption, setNewMediaCaption] = useState('');
  const [newMediaUploading, setNewMediaUploading] = useState(false);

  // Geography form
  const [geoDistrict, setGeoDistrict] = useState<DistrictId>('kottayam');
  const [geoTaluk, setGeoTaluk] = useState('Kottayam');
  const [geoLocalBody, setGeoLocalBody] = useState('');
  const [geoInstitution, setGeoInstitution] = useState('');

  // Master Settings form
  const [cfgHelpline, setCfgHelpline] = useState(adminConfig.helplinePhone);
  const [cfgNriHelpline, setCfgNriHelpline] = useState(adminConfig.nriHelplinePhone);
  const [cfgBanner, setCfgBanner] = useState(adminConfig.maintenanceBanner || '');
  const [cfgSinglePrice, setCfgSinglePrice] = useState(String(adminConfig.singleDistrictPriceInr));
  const [cfgComboPrice, setCfgComboPrice] = useState(String(adminConfig.combo5DistrictPriceInr));
  const [cfgAllKeralaPrice, setCfgAllKeralaPrice] = useState(String(adminConfig.allKeralaPriceInr));
  const [cfgTrialMonths, setCfgTrialMonths] = useState(String(adminConfig.trialMonths));
  const [cfgAdminUser, setCfgAdminUser] = useState(adminConfig.username);
  const [cfgAdminPass, setCfgAdminPass] = useState(adminConfig.password);

  // Invoice Modal
  const [activeInvoice, setActiveInvoice] = useState<GstInvoice | null>(null);

  const pendingObituaries = useMemo(
    () => allObituaries.filter((o) => o.status === 'pending'),
    [allObituaries]
  );
  const takedownObituaries = useMemo(
    () => allObituaries.filter((o) => o.status === 'takedown_requested'),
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

  const allTributesWithOb = useMemo(() => {
    const rows: Array<{ obId: string; obName: string; tribute: TributeEntry }> = [];
    for (const ob of allObituaries) {
      for (const tr of ob.tributes || []) {
        rows.push({ obId: ob.id, obName: ob.fullName, tribute: tr });
      }
    }
    return rows.sort((a, b) => b.tribute.createdAt.localeCompare(a.tribute.createdAt));
  }, [allObituaries]);

  const districtBreakdown = useMemo(() => {
    return KERALA_DISTRICTS.map((d) => ({
      ...d,
      liveCount: allObituaries.filter(
        (o) => o.district === d.id && o.status === 'verified' && o.isPublished !== false
      ).length,
      pendingCount: allObituaries.filter((o) => o.district === d.id && o.status === 'pending').length,
      agencyCount: agencies.filter((a) => (a.allowedDistricts ?? [a.district]).includes(d.id)).length,
    }));
  }, [allObituaries, agencies]);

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
    if (queueFilter === 'verified') {
      return allObituaries.filter((o) => o.status === 'verified' && o.isPublished !== false);
    }
    if (queueFilter === 'takedown') {
      return allObituaries.filter((o) => o.status === 'takedown_requested');
    }
    return allObituaries.filter(
      (o) => o.status === 'correction_requested' || o.status === 'rejected'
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

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    if (
      loginUsername.trim() === adminConfig.username &&
      loginPassword === adminConfig.password
    ) {
      try {
        window.sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
      } catch {
        // Ignore session storage blocks
      }
      setIsAdminAuthed(true);
      setLoginPassword('');
    } else {
      setLoginError('Invalid Super Admin credentials. Access denied.');
    }
  };

  const handleAdminSignOut = () => {
    try {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // Ignore
    }
    setIsAdminAuthed(false);
  };

  const startEditingObituary = (ob: ObituaryRecord) => {
    setEditingObId(ob.id);
    setEditFullName(ob.fullName);
    setEditHouseName(ob.houseName);
    setEditAge(String(ob.age));
    setEditInstitution(ob.institutionName);
    setEditBiography(ob.biography);
    setEditViewingLoc(ob.publicViewing.location);
    setEditRitesTime(ob.finalRites.timeLabel);
  };

  const handleSaveObituaryEdits = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedObituary || editingObId !== selectedObituary.id) return;
    updateObituaryDetails(selectedObituary.id, {
      fullName: editFullName.trim() || selectedObituary.fullName,
      houseName: editHouseName.trim() || selectedObituary.houseName,
      age: Number(editAge) || selectedObituary.age,
      institutionName: editInstitution.trim() || selectedObituary.institutionName,
      biography: editBiography.trim() || selectedObituary.biography,
      publicViewing: {
        ...selectedObituary.publicViewing,
        location: editViewingLoc.trim() || selectedObituary.publicViewing.location,
      },
      finalRites: {
        ...selectedObituary.finalRites,
        timeLabel: editRitesTime.trim() || selectedObituary.finalRites.timeLabel,
      },
    });
    setEditingObId(null);
    notify(`Saved updated memorial details for ${editFullName} to Firebase RTDB.`);
  };

  const handleReplaceObituaryPhoto = async (obId: string, file: File) => {
    setPhotoUploadProgress(10);
    try {
      const res = await uploadToCloudinary(file, (pct) => setPhotoUploadProgress(pct));
      updateObituaryDetails(obId, { photoUrl: res.secure_url, posterUrl: res.secure_url });
      notify('Deceased memorial photo replaced via Cloudinary and synced live to Public Directory.');
    } catch {
      notify('Cloudinary photo upload failed. Please retry.');
    } finally {
      setPhotoUploadProgress(null);
    }
  };

  const handleCreateVerifiedObituary = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newObName.trim() || !newObHouse.trim()) return;
    const distObj = KERALA_DISTRICTS.find((d) => d.id === newObDistrict) || KERALA_DISTRICTS[4];
    const refId = `KM-ADM-2612-${Math.floor(1000 + Math.random() * 8999)}`;
    const slug =
      `${newObName}-${newObHouse}-${newObTaluk}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') + `-${Math.floor(100 + Math.random() * 899)}`;

    const record: ObituaryRecord = {
      id: `ob-adm-${Date.now()}`,
      slug,
      fullName: newObName.trim(),
      houseName: newObHouse.trim(),
      age: Number(newObAge) || 75,
      birthDate: `${2026 - (Number(newObAge) || 75)}`,
      passingDate: new Date().toISOString().slice(0, 10),
      district: newObDistrict,
      taluk: newObTaluk.trim() || distObj.taluks[0]?.name || 'Main Taluk',
      localBody: newObLocalBody.trim() || distObj.taluks[0]?.localBodies[0] || 'Local Panchayat',
      institutionName: newObInstitution.trim() || 'Community Memorial Ground',
      institutionType:
        newObFaith === 'christian'
          ? 'Parish'
          : newObFaith === 'hindu'
            ? 'Temple'
            : newObFaith === 'muslim'
              ? 'Mahallu'
              : 'Civic',
      faith: newObFaith,
      verified: true,
      isPublished: true,
      verifiedBy: 'Super Admin Direct Verified Entry',
      photoUrl: newObPhotoUrl || undefined,
      posterUrl: newObPhotoUrl || undefined,
      qrPlaqueId: `QR-${refId}`,
      portraitInitials: newObName.trim().slice(0, 2).toUpperCase(),
      biography:
        newObBio.trim() ||
        `Remembering ${newObName.trim()} (${newObHouse.trim()}), peacefully laid to rest in ${distObj.en}.`,
      publicViewing: {
        dateLabel: '16 December 2026',
        timeLabel: newObViewing.trim() || '09:00 AM – 01:00 PM IST',
        location: `${newObHouse.trim()}, ${newObTaluk}`,
      },
      finalRites: {
        dateLabel: '16 December 2026',
        timeLabel: newObRites.trim() || '03:00 PM IST',
        ceremonyName: 'Final Rites & Prayer Service',
        venueName: newObInstitution.trim() || `${newObTaluk} Memorial Grounds`,
        venueAddress: `${newObTaluk}, ${distObj.en}, Kerala`,
        mapsQuery: `${newObInstitution || newObTaluk} ${distObj.en} Kerala`,
      },
      familyTree: [{ relation: 'Family', name: `${newObHouse.trim()} Family` }],
      liveStream: {
        enabled: false,
        isPrivate: false,
        rtmpStreamTitle: `${newObName.trim()} Memorial Service`,
        scheduledTime: newObRites.trim() || '16 Dec 2026',
        cameraAngles: ['Main'],
      },
      tributes: [],
      attendanceRegister: [],
      remembranceDate: '16 December',
      status: 'verified',
      referenceId: refId,
      submittedByRole: 'super_admin',
      createdAt: new Date().toISOString(),
    };

    createVerifiedObituaryFromAdmin(record);
    setShowAddObModal(false);
    setNewObName('');
    setNewObHouse('');
    setNewObInstitution('');
    setNewObBio('');
    setNewObPhotoUrl('');
    notify(`Created and published verified obituary for ${record.fullName} in ${distObj.en}.`);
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

  const handleReplaceSiteMediaFile = async (item: SiteMediaItem, file: File) => {
    setMediaProgressByKey((prev) => ({ ...prev, [item.key]: 5 }));
    try {
      const res = await uploadToCloudinary(file, (pct) =>
        setMediaProgressByKey((prev) => ({ ...prev, [item.key]: pct }))
      );
      const detectedType: 'image' | 'video' =
        res.resource_type === 'video' || file.type.startsWith('video/') ? 'video' : 'image';
      updateSiteMediaItem(item.key, res.secure_url, detectedType);
      notify(`Updated "${item.label}" via Cloudinary and pushed live to Firebase RTDB.`);
    } catch {
      notify(`Failed to upload replacement media for "${item.label}".`);
    } finally {
      setMediaProgressByKey((prev) => {
        const next = { ...prev };
        delete next[item.key];
        return next;
      });
    }
  };

  const handleAddSiteMedia = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMediaLabel.trim() || !newMediaUrl.trim()) return;
    const safeId =
      (newMediaKey.trim() || newMediaLabel.trim())
        .toLowerCase()
        .replace(/[^a-z0-9_]+/g, '_')
        .replace(/(^_|_$)/g, '') || `media_${Date.now()}`;

    addSiteMediaItem({
      key: safeId,
      label: newMediaLabel.trim(),
      sectionTag: newMediaSection,
      url: newMediaUrl.trim(),
      defaultUrl: newMediaUrl.trim(),
      mediaType: newMediaType,
      caption: newMediaCaption.trim() || undefined,
    });
    setNewMediaKey('');
    setNewMediaLabel('');
    setNewMediaUrl('');
    setNewMediaCaption('');
    notify(`Added new site media asset "${newMediaLabel.trim()}" to Firebase /site_media.`);
  };

  const handleSaveMasterSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateAdminConfig({
      helplinePhone: cfgHelpline.trim(),
      nriHelplinePhone: cfgNriHelpline.trim(),
      maintenanceBanner: cfgBanner.trim(),
      singleDistrictPriceInr: Number(cfgSinglePrice) || adminConfig.singleDistrictPriceInr,
      combo5DistrictPriceInr: Number(cfgComboPrice) || adminConfig.combo5DistrictPriceInr,
      allKeralaPriceInr: Number(cfgAllKeralaPrice) || adminConfig.allKeralaPriceInr,
      trialMonths: Number(cfgTrialMonths) || adminConfig.trialMonths,
      username: cfgAdminUser.trim() || adminConfig.username,
      password: cfgAdminPass.trim() || adminConfig.password,
    });
    notify('Master Portal Settings & Helplines saved to Firebase /admin_config.');
  };

  // --- HIDDEN ADMIN AUTH GATE ---
  if (!isAdminAuthed) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 sm:py-24">
        <section className="bg-white border border-slate-200/90 rounded-2xl p-7 sm:p-9 space-y-6 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8E6D2F]">
              <Lock className="w-4 h-4" />
              <span>Restricted Operations Console</span>
            </div>
            <span
              className={`text-[11px] font-semibold ${
                firebaseConnected ? 'text-[#15803D]' : 'text-slate-400'
              }`}
            >
              {firebaseConnected ? '● RTDB Connected' : '○ Connecting'}
            </span>
          </div>

          <div>
            <h1 className="font-serif text-3xl font-semibold text-[#1E293B]">
              Super Admin Sign In
            </h1>
            <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
              Authorized Kerala verification & operations desk only. Enter your administrator credentials to unlock 7-layer proofs, agency KYC approvals, and live media controls.
            </p>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Admin Username
              </label>
              <input
                type="text"
                required
                autoComplete="username"
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                placeholder="Enter admin username"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg focus:outline-none focus:border-[#B0893E]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Admin Password
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg focus:outline-none focus:border-[#B0893E]"
              />
            </div>

            {loginError && (
              <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3 text-sm font-semibold text-white bg-[#1E293B] hover:bg-[#334155] rounded-lg transition-colors cursor-pointer"
            >
              Unlock Operations Console
            </button>
          </form>
        </section>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; count?: number }[] = [
    { id: 'overview', label: 'Overview (S01)' },
    { id: 'verification', label: '7-Layer Desk (S06–S07)', count: pendingObituaries.length },
    { id: 'site_media', label: 'Site Media (Cloudinary)', count: siteMedia.length },
    { id: 'agencies', label: 'Agencies & Layer 5 (S08)', count: pendingAgencies.length },
    { id: 'geography', label: 'Geography (S02–S05)' },
    { id: 'finance', label: 'Plans & GST Finance' },
    {
      id: 'safety',
      label: 'Tributes & Safety',
      count: openReports.length + takedownObituaries.length,
    },
    { id: 'operations', label: 'Bookings, NRI & Settings', count: nriRequests.length },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
      {/* Header */}
      <div className="pb-6 border-b border-slate-200/80 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#8E6D2F]">
              Hidden Super Admin Command Console · S01–S16
            </p>
            <span
              className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                firebaseConnected
                  ? 'text-[#15803D] bg-[#15803D]/5 border-[#15803D]/30'
                  : 'text-slate-500 bg-white border-slate-200'
              }`}
            >
              {firebaseConnected ? '● Firebase RTDB Live' : '○ Offline / Syncing'}
            </span>
          </div>
          <h1 className="mt-1 font-serif text-3xl sm:text-5xl font-semibold text-[#1E293B]">
            Kerala Verification & Operations Desk
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Verify 7-layer notices, manage Cloudinary site/obituary photos, review agency business KYC proofs, enforce 14-district jurisdiction locks, and control portal settings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/obituaries"
            className="px-4 py-2 text-xs font-semibold text-[#1E293B] bg-white border border-slate-300 hover:border-[#B0893E] rounded-lg"
          >
            View Live Public Directory →
          </Link>
          <button
            type="button"
            onClick={handleAdminSignOut}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-red-700 bg-white border border-red-200 hover:bg-red-50 rounded-lg cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out Console</span>
          </button>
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
          <dl className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3.5">
            <div className="bg-white border border-slate-200/90 rounded-xl p-4">
              <dt className="text-[11px] font-medium text-slate-500">Pending Obituaries</dt>
              <dd className="mt-1.5 font-serif text-3xl font-semibold text-[#B0893E] tabular-nums">
                {pendingObituaries.length}
              </dd>
            </div>
            <div className="bg-white border border-slate-200/90 rounded-xl p-4">
              <dt className="text-[11px] font-medium text-slate-500">Verified Live</dt>
              <dd className="mt-1.5 font-serif text-3xl font-semibold text-[#15803D] tabular-nums">
                {obituaries.length}
              </dd>
            </div>
            <div className="bg-white border border-slate-200/90 rounded-xl p-4">
              <dt className="text-[11px] font-medium text-slate-500">Pending Agency KYC</dt>
              <dd className="mt-1.5 font-serif text-3xl font-semibold text-[#1E293B] tabular-nums">
                {pendingAgencies.length}
              </dd>
            </div>
            <div className="bg-white border border-slate-200/90 rounded-xl p-4">
              <dt className="text-[11px] font-medium text-slate-500">Active Agencies</dt>
              <dd className="mt-1.5 font-serif text-3xl font-semibold text-[#15803D] tabular-nums">
                {agencies.length}
              </dd>
            </div>
            <div className="bg-white border border-slate-200/90 rounded-xl p-4">
              <dt className="text-[11px] font-medium text-slate-500">Bookings & NRI</dt>
              <dd className="mt-1.5 font-serif text-3xl font-semibold text-[#1E293B] tabular-nums">
                {bookings.length + nriRequests.length}
              </dd>
            </div>
            <div className="bg-white border border-slate-200/90 rounded-xl p-4">
              <dt className="text-[11px] font-medium text-slate-500">Editable Media</dt>
              <dd className="mt-1.5 font-serif text-3xl font-semibold text-[#1E293B] tabular-nums">
                {siteMedia.length}
              </dd>
            </div>
            <div className="bg-white border border-slate-200/90 rounded-xl p-4">
              <dt className="text-[11px] font-medium text-slate-500">Platform Revenue</dt>
              <dd className="mt-1.5 font-serif text-2xl font-semibold text-[#1E293B] tabular-nums">
                ₹{totalRevenueInr.toLocaleString('en-IN')}
              </dd>
            </div>
            <div className="bg-white border border-slate-200/90 rounded-xl p-4">
              <dt className="text-[11px] font-medium text-slate-500">Safety Flags</dt>
              <dd className="mt-1.5 font-serif text-3xl font-semibold text-red-700 tabular-nums">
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

          {/* 14-District Breakdown */}
          <section className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <h2 className="font-serif text-2xl font-semibold text-[#1E293B]">
                14-District Kerala Operations Breakdown
              </h2>
              <button
                type="button"
                onClick={() => setTab('site_media')}
                className="text-xs font-semibold text-[#8E6D2F] hover:text-[#1E293B] cursor-pointer"
              >
                Manage Site Photos & Media →
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
              {districtBreakdown.map((d) => (
                <div
                  key={d.id}
                  className="p-3 rounded-xl bg-[#FAF9F6] border border-slate-200/80 space-y-1 text-xs"
                >
                  <p className="font-semibold text-[#1E293B] truncate">{d.en}</p>
                  <p className="text-[11px] text-slate-500">
                    Live: <strong className="text-[#15803D] tabular-nums">{d.liveCount}</strong> · Pend:{' '}
                    <strong className="text-[#8E6D2F] tabular-nums">{d.pendingCount}</strong>
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Agencies: <strong className="tabular-nums">{d.agencyCount}</strong>
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: 7-LAYER VERIFICATION DESK & OBITUARY QUEUE (S06–S07) */}
      {tab === 'verification' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-600">
              Inspect 7-layer evidence, edit memorial copy, replace deceased photos via Cloudinary, takedown/restore notices, or publish new verified notices directly.
            </p>
            <button
              type="button"
              onClick={() => setShowAddObModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1E293B] hover:bg-[#334155] rounded-lg cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Verified Obituary</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Queue List */}
            <aside className="lg:col-span-4 bg-white border border-slate-200/90 rounded-2xl p-5 space-y-4">
              <div className="grid grid-cols-4 gap-1 p-1 bg-[#FAF9F6] rounded-lg border border-slate-200 text-[11px]">
                <button
                  type="button"
                  onClick={() => setQueueFilter('pending')}
                  className={`py-1.5 rounded-md font-semibold cursor-pointer ${
                    queueFilter === 'pending' ? 'bg-white text-[#1E293B] shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Pending ({pendingObituaries.length})
                </button>
                <button
                  type="button"
                  onClick={() => setQueueFilter('verified')}
                  className={`py-1.5 rounded-md font-semibold cursor-pointer ${
                    queueFilter === 'verified' ? 'bg-white text-[#1E293B] shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Live ({obituaries.length})
                </button>
                <button
                  type="button"
                  onClick={() => setQueueFilter('takedown')}
                  className={`py-1.5 rounded-md font-semibold cursor-pointer ${
                    queueFilter === 'takedown' ? 'bg-white text-[#1E293B] shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Takedown ({takedownObituaries.length})
                </button>
                <button
                  type="button"
                  onClick={() => setQueueFilter('other')}
                  className={`py-1.5 rounded-md font-semibold cursor-pointer ${
                    queueFilter === 'other' ? 'bg-white text-[#1E293B] shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Archive
                </button>
              </div>

              <div className="divide-y divide-slate-100 max-h-[680px] overflow-y-auto">
                {filteredQueue.length === 0 ? (
                  <p className="py-8 text-xs text-slate-500 text-center">No notices in this bucket.</p>
                ) : (
                  filteredQueue.map((ob) => {
                    const isSelected = selectedObituary?.id === ob.id;
                    return (
                      <button
                        key={ob.id}
                        type="button"
                        onClick={() => {
                          setSelectedObId(ob.id);
                          setEditingObId(null);
                        }}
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

            {/* 7-Layer Proof Inspector & Photo/Edit Controls */}
            <section className="lg:col-span-8 bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 space-y-6">
              {!selectedObituary ? (
                <p className="text-sm text-slate-500">Select an obituary notice to inspect.</p>
              ) : (
                <>
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-100">
                    <div className="flex items-start gap-4">
                      {selectedObituary.photoUrl ? (
                        <img
                          src={selectedObituary.photoUrl}
                          alt={selectedObituary.fullName}
                          className="w-16 h-20 rounded-lg object-cover border border-slate-200 shrink-0"
                        />
                      ) : (
                        <div className="w-16 h-20 rounded-lg bg-[#FAF9F6] border border-slate-200 flex items-center justify-center font-serif text-lg font-semibold text-[#8E6D2F] shrink-0">
                          {selectedObituary.portraitInitials}
                        </div>
                      )}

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
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {selectedObituary.status === 'verified' && (
                        <Link
                          to={`/obituary/${selectedObituary.slug}`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] underline underline-offset-4 mr-2"
                        >
                          <span>Live on Public Directory</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          editingObId === selectedObituary.id
                            ? setEditingObId(null)
                            : startEditingObituary(selectedObituary)
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1E293B] bg-[#FAF9F6] border border-slate-300 hover:border-[#B0893E] rounded-lg cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>{editingObId === selectedObituary.id ? 'Close Editor' : 'Edit Details'}</span>
                      </button>

                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1E293B] bg-[#FAF9F6] border border-slate-300 hover:border-[#B0893E] rounded-lg cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>
                          {photoUploadProgress !== null
                            ? `Uploading ${photoUploadProgress}%`
                            : 'Replace Photo'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleReplaceObituaryPhoto(selectedObituary.id, f);
                          }}
                        />
                      </label>

                      {selectedObituary.status === 'verified' && selectedObituary.isPublished !== false && (
                        <button
                          type="button"
                          onClick={() => {
                            unpublishObituary(
                              selectedObituary.id,
                              'Manual Super Admin takedown from Verification Desk.',
                              'Super Admin'
                            );
                            notify(`${selectedObituary.fullName} taken down immediately from public directory.`);
                          }}
                          className="px-3 py-1.5 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 hover:bg-red-100 rounded-lg cursor-pointer"
                        >
                          Instant Takedown
                        </button>
                      )}

                      {(selectedObituary.status === 'takedown_requested' ||
                        selectedObituary.status === 'rejected') && (
                        <button
                          type="button"
                          onClick={() => {
                            restoreObituary(selectedObituary.id);
                            notify(`${selectedObituary.fullName} restored live to Public Directory.`);
                          }}
                          className="px-3 py-1.5 text-xs font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg cursor-pointer"
                        >
                          Restore Live (Verified ✓)
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Inline Obituary Details Editor */}
                  {editingObId === selectedObituary.id && (
                    <form
                      onSubmit={handleSaveObituaryEdits}
                      className="p-4 rounded-xl bg-[#FAF9F6] border border-[#B0893E]/40 space-y-3 text-xs"
                    >
                      <p className="font-semibold uppercase tracking-wider text-[#8E6D2F]">
                        Edit Obituary Fields (Syncs Immediately to Firebase RTDB)
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input
                          type="text"
                          value={editFullName}
                          onChange={(e) => setEditFullName(e.target.value)}
                          placeholder="Full Name"
                          className="px-3 py-2 bg-white border border-slate-200 rounded-lg"
                        />
                        <input
                          type="text"
                          value={editHouseName}
                          onChange={(e) => setEditHouseName(e.target.value)}
                          placeholder="House Name (Veettu Peru)"
                          className="px-3 py-2 bg-white border border-slate-200 rounded-lg"
                        />
                        <input
                          type="number"
                          value={editAge}
                          onChange={(e) => setEditAge(e.target.value)}
                          placeholder="Age"
                          className="px-3 py-2 bg-white border border-slate-200 rounded-lg"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input
                          type="text"
                          value={editInstitution}
                          onChange={(e) => setEditInstitution(e.target.value)}
                          placeholder="Parish / Temple / Mahallu"
                          className="px-3 py-2 bg-white border border-slate-200 rounded-lg"
                        />
                        <input
                          type="text"
                          value={editViewingLoc}
                          onChange={(e) => setEditViewingLoc(e.target.value)}
                          placeholder="Public Viewing Location"
                          className="px-3 py-2 bg-white border border-slate-200 rounded-lg"
                        />
                        <input
                          type="text"
                          value={editRitesTime}
                          onChange={(e) => setEditRitesTime(e.target.value)}
                          placeholder="Final Rites Time"
                          className="px-3 py-2 bg-white border border-slate-200 rounded-lg"
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={editBiography}
                        onChange={(e) => setEditBiography(e.target.value)}
                        placeholder="Life biography / obituary tribute note"
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg"
                      />
                      <div className="flex gap-2">
                        <button
                          type="submit"
                          className="px-4 py-2 font-semibold text-white bg-[#1E293B] rounded-lg cursor-pointer"
                        >
                          Save Details to Firebase
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingObId(null)}
                          className="px-4 py-2 font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}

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
                            <a
                              href={selectedObituary.verification.liveSelfieDataUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Open full-size Cloudinary Live Selfie"
                            >
                              <img
                                src={selectedObituary.verification.liveSelfieDataUrl}
                                alt="Submitter live selfie"
                                className="w-16 h-16 rounded-lg object-cover border border-[#15803D]"
                              />
                            </a>
                          ) : (
                            <div className="w-16 h-16 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-[10px] text-slate-500 text-center px-1">
                              Selfie On File
                            </div>
                          )}
                          {selectedObituary.verification.kycDocPreviewUrl && (
                            <a
                              href={selectedObituary.verification.kycDocPreviewUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#1E293B] underline"
                            >
                              <img
                                src={selectedObituary.verification.kycDocPreviewUrl}
                                alt="Uploaded KYC document"
                                className="w-20 h-16 rounded-lg object-cover border border-slate-200"
                              />
                            </a>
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
                          <div className="space-y-1.5 pt-1">
                            <img
                              src={selectedObituary.verification.deathProofPreviewUrl}
                              alt="Confidential death proof preview"
                              className="max-h-28 rounded border border-slate-600"
                            />
                            <a
                              href={selectedObituary.verification.deathProofPreviewUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] text-[#E5C88B] underline"
                            >
                              <span>Open Full Cloudinary Document</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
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
                      Verified memorial record · Verified by {selectedObituary.verifiedBy}.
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
        </div>
      )}

      {/* TAB 3: SITE PHOTOS & HARDCODED MEDIA MANAGER (CLOUDINARY -> RTDB) */}
      {tab === 'site_media' && (
        <div className="space-y-8">
          <section className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1E293B] flex items-center gap-2">
                  <ImageIcon className="w-6 h-6 text-[#B0893E]" />
                  <span>Database-Editable Site Photos, Attached Memorials & Videos</span>
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Every seeded hero photo, attached obituary poster/portrait, and gallery visual is stored in Firebase{' '}
                  <code className="font-mono">/site_media</code>. Upload a replacement photo or video via Cloudinary or reset to the seeded original anytime.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {siteMedia.map((item) => {
                const progress = mediaProgressByKey[item.key];
                const isModified = Boolean(item.defaultUrl && item.url !== item.defaultUrl);

                return (
                  <article
                    key={item.key}
                    className="rounded-xl bg-[#FAF9F6] border border-slate-200/90 overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-[4/3] bg-slate-100 relative overflow-hidden">
                        {item.mediaType === 'video' ? (
                          <video
                            src={item.url}
                            controls
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <img
                            src={item.url}
                            alt={item.label}
                            className="w-full h-full object-cover"
                          />
                        )}
                        <span className="absolute top-2.5 left-2.5 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider bg-[#1E293B]/85 text-white rounded">
                          {item.sectionTag.replace('_', ' ')}
                        </span>
                        {isModified && (
                          <span className="absolute top-2.5 right-2.5 px-2 py-0.5 text-[10px] font-semibold bg-[#15803D] text-white rounded">
                            Cloudinary Live
                          </span>
                        )}
                      </div>

                      <div className="p-4 space-y-1.5">
                        <h3 className="font-serif text-lg font-semibold text-[#1E293B] leading-snug">
                          {item.label}
                        </h3>
                        <p className="text-[11px] font-mono text-slate-500 break-all">
                          key: {item.key}
                          {item.linkedObituaryId ? ` · ob: ${item.linkedObituaryId}` : ''}
                        </p>
                        {item.caption && (
                          <p className="text-xs text-slate-600 line-clamp-2">{item.caption}</p>
                        )}
                      </div>
                    </div>

                    <div className="px-4 pb-4 pt-2 border-t border-slate-200/70 space-y-2.5">
                      {manualUrlEditKey === item.key ? (
                        <div className="space-y-2">
                          <input
                            type="url"
                            value={manualUrlValue}
                            onChange={(e) => setManualUrlValue(e.target.value)}
                            placeholder="https://res.cloudinary.com/..."
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                          />
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                if (manualUrlValue.trim()) {
                                  updateSiteMediaItem(item.key, manualUrlValue.trim());
                                  notify(`Updated media URL for "${item.label}".`);
                                }
                                setManualUrlEditKey(null);
                              }}
                              className="px-3 py-1 text-[11px] font-semibold text-white bg-[#1E293B] rounded cursor-pointer"
                            >
                              Save URL
                            </button>
                            <button
                              type="button"
                              onClick={() => setManualUrlEditKey(null)}
                              className="px-2.5 py-1 text-[11px] text-slate-600 bg-white border border-slate-200 rounded cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#1E293B] hover:bg-[#334155] rounded-lg cursor-pointer">
                            <Upload className="w-3.5 h-3.5" />
                            <span>
                              {progress !== undefined
                                ? `Uploading ${progress}%`
                                : 'Replace Photo / Video'}
                            </span>
                            <input
                              type="file"
                              accept="image/*,video/*"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) handleReplaceSiteMediaFile(item, f);
                              }}
                            />
                          </label>

                          <button
                            type="button"
                            onClick={() => {
                              setManualUrlEditKey(item.key);
                              setManualUrlValue(item.url);
                            }}
                            className="px-2.5 py-2 text-[11px] font-semibold text-[#1E293B] bg-white border border-slate-300 hover:border-[#B0893E] rounded-lg cursor-pointer"
                          >
                            URL
                          </button>

                          {isModified && (
                            <button
                              type="button"
                              onClick={() => {
                                resetSiteMediaItem(item.key);
                                notify(`Restored seeded default photo for "${item.label}".`);
                              }}
                              title="Reset to seeded default"
                              className="p-2 text-slate-600 bg-white border border-slate-300 hover:text-[#1E293B] rounded-lg cursor-pointer"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Add New Site Media Asset */}
          <section className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4">
            <h3 className="font-serif text-2xl font-semibold text-[#1E293B]">
              Add New Site Media Asset to Firebase
            </h3>
            <form onSubmit={handleAddSiteMedia} className="grid grid-cols-1 md:grid-cols-6 gap-3 items-end text-xs">
              <div className="md:col-span-2">
                <label className="block font-semibold text-slate-600 mb-1">Display Label *</label>
                <input
                  type="text"
                  required
                  value={newMediaLabel}
                  onChange={(e) => setNewMediaLabel(e.target.value)}
                  placeholder="e.g., Kottayam Tribute Banner"
                  className="w-full px-3 py-2 bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Unique Key</label>
                <input
                  type="text"
                  value={newMediaKey}
                  onChange={(e) => setNewMediaKey(e.target.value)}
                  placeholder="optional_slug"
                  className="w-full px-3 py-2 bg-[#FAF9F6] border border-slate-200 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Section Tag</label>
                <select
                  value={newMediaSection}
                  onChange={(e) => setNewMediaSection(e.target.value as SiteMediaItem['sectionTag'])}
                  className="w-full px-3 py-2 bg-[#FAF9F6] border border-slate-200 rounded-lg"
                >
                  <option value="gallery">Gallery</option>
                  <option value="hero">Hero</option>
                  <option value="banner">Banner</option>
                  <option value="service">Service</option>
                  <option value="obituary_memorial">Obituary Memorial</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Type</label>
                <select
                  value={newMediaType}
                  onChange={(e) => setNewMediaType(e.target.value as 'image' | 'video')}
                  className="w-full px-3 py-2 bg-[#FAF9F6] border border-slate-200 rounded-lg"
                >
                  <option value="image">Photo</option>
                  <option value="video">Video</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Upload File (Cloudinary)</label>
                <label className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-[#FAF9F6] border border-slate-300 rounded-lg font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{newMediaUploading ? 'Uploading...' : 'Select File'}</span>
                  <input
                    type="file"
                    accept="image/*,video/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      setNewMediaUploading(true);
                      try {
                        const res = await uploadToCloudinary(f);
                        setNewMediaUrl(res.secure_url);
                        if (res.resource_type === 'video' || f.type.startsWith('video/')) {
                          setNewMediaType('video');
                        }
                      } finally {
                        setNewMediaUploading(false);
                      }
                    }}
                  />
                </label>
              </div>

              <div className="md:col-span-3">
                <label className="block font-semibold text-slate-600 mb-1">Media URL *</label>
                <input
                  type="text"
                  required
                  value={newMediaUrl}
                  onChange={(e) => setNewMediaUrl(e.target.value)}
                  placeholder="https://res.cloudinary.com/..."
                  className="w-full px-3 py-2 bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block font-semibold text-slate-600 mb-1">Caption</label>
                <input
                  type="text"
                  value={newMediaCaption}
                  onChange={(e) => setNewMediaCaption(e.target.value)}
                  placeholder="Short description..."
                  className="w-full px-3 py-2 bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
              </div>
              <button
                type="submit"
                disabled={newMediaUploading}
                className="py-2 px-4 font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg cursor-pointer"
              >
                Save Asset
              </button>
            </form>
          </section>
        </div>
      )}

      {/* TAB 4: AGENCY QUEUE & LAYER 5 DISTRICT JURISDICTION LOCKING (S08) */}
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

                    <div className="flex items-center gap-3">
                      {ag.logoUrl && (
                        <img
                          src={ag.logoUrl}
                          alt={`${ag.name} logo`}
                          className="w-12 h-12 rounded-lg object-cover border border-slate-200"
                        />
                      )}
                      <div>
                        <h3 className="font-serif text-xl font-semibold text-[#1E293B]">{ag.name}</h3>
                        {ag.companyType && (
                          <p className="text-[11px] text-slate-500">{ag.companyType}</p>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-slate-600">
                      Owner: <strong>{ag.ownerName}</strong> · GSTIN:{' '}
                      <span className="font-mono">{ag.gstin}</span>
                    </p>
                    <p className="text-xs text-slate-600">
                      Contact: {ag.phone} {ag.email ? `· ${ag.email}` : ''}
                    </p>
                    <p className="text-xs text-slate-600">
                      Requested Districts: {(ag.allowedDistricts ?? [ag.district]).join(', ')}
                    </p>
                    {ag.servicePackages && (
                      <p className="text-xs text-slate-600">Packages: {ag.servicePackages}</p>
                    )}

                    {ag.proofDocUrl && (
                      <div className="p-3 rounded-lg bg-white border border-slate-200 space-y-2">
                        <p className="text-[11px] font-semibold text-[#1E293B] flex items-center gap-1.5">
                          <Lock className="w-3.5 h-3.5 text-[#8E6D2F]" />
                          <span>Confidential Agency Business Proof (Cloudinary)</span>
                        </p>
                        <a
                          href={ag.proofDocUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D] underline"
                        >
                          <span>Inspect License / GST / Proof Document</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    )}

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
                      <div className="flex items-center gap-3">
                        {ag.logoUrl && (
                          <img
                            src={ag.logoUrl}
                            alt={ag.name}
                            className="w-10 h-10 rounded-lg object-cover border border-slate-200"
                          />
                        )}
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
                      </div>

                      <div className="flex items-center gap-2">
                        {ag.proofDocUrl && (
                          <a
                            href={ag.proofDocUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 text-xs font-semibold text-[#8E6D2F] bg-[#FAF9F6] border border-slate-200 rounded-lg"
                          >
                            View Proof Doc
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => updateAgencyJurisdiction(ag.id, allowed, !ag.verified)}
                          className="px-3 py-1.5 text-xs font-semibold text-[#1E293B] bg-[#FAF9F6] border border-slate-300 rounded-lg cursor-pointer"
                        >
                          {ag.verified ? 'Suspend Verified Seal' : 'Restore Verified Seal ✓'}
                        </button>
                      </div>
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

      {/* TAB 5: GEOGRAPHY MASTER DATA (S02–S05) */}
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

      {/* TAB 6: MEMBERSHIP PLANS, COMMISSIONS & GST FINANCE (S09–S10) */}
      {tab === 'finance' && (
        <div className="space-y-8">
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

      {/* TAB 7: TRIBUTES, SAFETY, TAKEDOWNS & IMMUTABLE AUDIT LOGS (S14–S15) */}
      {tab === 'safety' && (
        <div className="space-y-8">
          {/* Tribute & Media Moderation */}
          <section className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <MessageSquare className="w-5 h-5 text-[#B0893E]" />
              <h2 className="font-serif text-2xl font-semibold text-[#1E293B]">
                Condolence, Voice & Photo/Video Tribute Moderation ({allTributesWithOb.length})
              </h2>
            </div>

            {allTributesWithOb.length === 0 ? (
              <p className="text-xs text-slate-500 py-3">No tributes recorded yet.</p>
            ) : (
              <div className="divide-y divide-slate-100 max-h-[420px] overflow-y-auto">
                {allTributesWithOb.map(({ obId, obName, tribute }) => (
                  <div
                    key={`${obId}-${tribute.id}`}
                    className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-[#1E293B]">{tribute.authorName}</span>
                        <span className="text-slate-400">({tribute.relationship}, {tribute.authorLocation})</span>
                        <span className="text-slate-300">·</span>
                        <span className="font-medium text-[#8E6D2F]">Memorial: {obName}</span>
                        <span
                          className={`font-semibold ${
                            tribute.isApproved === false ? 'text-red-700' : 'text-[#15803D]'
                          }`}
                        >
                          {tribute.isApproved === false ? 'Hidden' : 'Published'}
                        </span>
                      </div>
                      <p className="text-slate-700">“{tribute.message}”</p>
                      {tribute.mediaUrl && (
                        <div className="pt-1">
                          {tribute.mediaType === 'video' ? (
                            <video src={tribute.mediaUrl} controls className="max-h-32 rounded border border-slate-200" />
                          ) : (
                            <img src={tribute.mediaUrl} alt="Tribute attachment" className="max-h-28 rounded border border-slate-200" />
                          )}
                        </div>
                      )}
                      {tribute.audioDataUrl && (
                        <audio controls src={tribute.audioDataUrl} className="h-8 mt-1" />
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {tribute.isApproved === false && (
                        <button
                          type="button"
                          onClick={() => {
                            moderateTribute(obId, tribute.id, 'approve');
                            notify('Tribute approved and restored to public memorial wall.');
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 font-semibold text-white bg-[#15803D] rounded-lg cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Approve</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          moderateTribute(obId, tribute.id, 'remove');
                          notify('Tribute permanently removed from Firebase RTDB.');
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <ShieldAlert className="w-5 h-5 text-red-700" />
              <h2 className="font-serif text-2xl font-semibold text-[#1E293B]">
                Public Fake Reports & Urgent Family Takedowns ({moderationReports.length})
              </h2>
            </div>

            {moderationReports.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">
                Zero active safety reports. Any Report Fake or Family Takedown submitted from public memorial pages appears here instantly for 1-click unpublish.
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

      {/* TAB 8: BOOKINGS, NRI EMERGENCY REQUESTS & MASTER SETTINGS */}
      {tab === 'operations' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Bookings */}
            <section className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-[#1E293B]">
                Live Service Bookings ({bookings.length})
              </h2>
              <div className="divide-y divide-slate-100 max-h-[420px] overflow-y-auto text-xs">
                {bookings.map((bk) => (
                  <div key={bk.id} className="py-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-semibold text-[#1E293B]">{bk.id}</span>
                      <select
                        value={bk.status}
                        onChange={(e) => {
                          updateBookingStatus(
                            bk.id,
                            e.target.value as typeof bk.status
                          );
                          notify(`Updated booking ${bk.id} to ${e.target.value}.`);
                        }}
                        className="px-2 py-1 bg-[#FAF9F6] border border-slate-200 rounded font-semibold"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Accepted">Accepted</option>
                        <option value="Completed">Completed</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </div>
                    <p className="font-semibold text-sm text-[#1E293B]">
                      {bk.requesterName} ({bk.phone}) → {bk.agencyName}
                    </p>
                    <p className="text-slate-600">
                      {bk.address} · {bk.preferredTime}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* NRI Emergency Requests */}
            <section className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Globe2 className="w-5 h-5 text-[#B0893E]" />
                <h2 className="font-serif text-2xl font-semibold text-[#1E293B]">
                  NRI Emergency Coordination Queue ({nriRequests.length})
                </h2>
              </div>
              {nriRequests.length === 0 ? (
                <p className="text-xs text-slate-500 py-4">
                  No NRI repatriation or emergency coordination requests logged yet.
                </p>
              ) : (
                <div className="divide-y divide-slate-100 max-h-[420px] overflow-y-auto text-xs">
                  {nriRequests.map((req) => (
                    <div key={req.id} className="py-3.5 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-semibold text-[#1E293B]">{req.id}</span>
                        <span className="font-semibold text-red-700">{req.urgency}</span>
                      </div>
                      <p className="font-semibold text-sm text-[#1E293B]">
                        {req.callerName} ({req.country}) · {req.phoneWhatsapp}
                      </p>
                      <p className="text-slate-600">
                        District: <strong>{req.district}</strong> · Deceased: {req.deceasedName}
                      </p>
                      <p className="text-slate-500">{req.assistanceNeeded}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Master Portal Settings (/admin_config) */}
          <section className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <Settings className="w-5 h-5 text-[#B0893E]" />
              <h2 className="font-serif text-2xl font-semibold text-[#1E293B]">
                Master Helplines, Pricing & Admin Console Credentials
              </h2>
            </div>

            <form onSubmit={handleSaveMasterSettings} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    24x7 Kerala Emergency Helpline
                  </label>
                  <input
                    type="text"
                    value={cfgHelpline}
                    onChange={(e) => setCfgHelpline(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    NRI WhatsApp Helpline
                  </label>
                  <input
                    type="text"
                    value={cfgNriHelpline}
                    onChange={(e) => setCfgNriHelpline(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Free Agency Trial (Months)
                  </label>
                  <input
                    type="number"
                    value={cfgTrialMonths}
                    onChange={(e) => setCfgTrialMonths(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Single District Annual Price (₹)
                  </label>
                  <input
                    type="number"
                    value={cfgSinglePrice}
                    onChange={(e) => setCfgSinglePrice(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    5-District Combo Price (₹)
                  </label>
                  <input
                    type="number"
                    value={cfgComboPrice}
                    onChange={(e) => setCfgComboPrice(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    All 14 Districts Kerala Price (₹)
                  </label>
                  <input
                    type="number"
                    value={cfgAllKeralaPrice}
                    onChange={(e) => setCfgAllKeralaPrice(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Hidden Admin Username
                  </label>
                  <input
                    type="text"
                    value={cfgAdminUser}
                    onChange={(e) => setCfgAdminUser(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Hidden Admin Password
                  </label>
                  <input
                    type="password"
                    value={cfgAdminPass}
                    onChange={(e) => setCfgAdminPass(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Optional Emergency Notice Banner
                  </label>
                  <input
                    type="text"
                    value={cfgBanner}
                    onChange={(e) => setCfgBanner(e.target.value)}
                    placeholder="Leave blank if inactive"
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1E293B] hover:bg-[#334155] rounded-lg cursor-pointer"
              >
                Save Master Settings to Firebase RTDB
              </button>
            </form>
          </section>
        </div>
      )}

      {/* Modal: Add Verified Obituary Directly from Admin */}
      {showAddObModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#1E293B]/65 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-7 space-y-5 border border-slate-200 max-h-[92vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8E6D2F]">
                  Super Admin Direct Verified Entry
                </p>
                <h3 className="font-serif text-2xl font-semibold text-[#1E293B]">
                  Publish New Verified Obituary
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddObModal(false)}
                className="p-1 text-slate-400 hover:text-[#1E293B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateVerifiedObituary} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-600 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={newObName}
                    onChange={(e) => setNewObName(e.target.value)}
                    placeholder="e.g., Sri. Kurian Thomas"
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Age *</label>
                  <input
                    type="number"
                    required
                    value={newObAge}
                    onChange={(e) => setNewObAge(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    House Name (Veettu Peru) *
                  </label>
                  <input
                    type="text"
                    required
                    value={newObHouse}
                    onChange={(e) => setNewObHouse(e.target.value)}
                    placeholder="e.g., Kallupurackal"
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Faith Tradition</label>
                  <select
                    value={newObFaith}
                    onChange={(e) => setNewObFaith(e.target.value as FaithTradition)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                  >
                    <option value="christian">Christian</option>
                    <option value="hindu">Hindu</option>
                    <option value="muslim">Muslim</option>
                    <option value="secular">Secular</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">District (14)</label>
                  <select
                    value={newObDistrict}
                    onChange={(e) => {
                      const d = e.target.value as DistrictId;
                      setNewObDistrict(d);
                      const dist = KERALA_DISTRICTS.find((x) => x.id === d);
                      if (dist?.taluks[0]) {
                        setNewObTaluk(dist.taluks[0].name);
                        setNewObLocalBody(dist.taluks[0].localBodies[0] || dist.taluks[0].name);
                      }
                    }}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                  >
                    {KERALA_DISTRICTS.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.en}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Taluk</label>
                  <input
                    type="text"
                    value={newObTaluk}
                    onChange={(e) => setNewObTaluk(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Local Body</label>
                  <input
                    type="text"
                    value={newObLocalBody}
                    onChange={(e) => setNewObLocalBody(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Parish / Temple / Mahallu / Funeral Venue
                </label>
                <input
                  type="text"
                  value={newObInstitution}
                  onChange={(e) => setNewObInstitution(e.target.value)}
                  placeholder="e.g., St. George Church, Nakkuthadi"
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Viewing Schedule</label>
                  <input
                    type="text"
                    value={newObViewing}
                    onChange={(e) => setNewObViewing(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Funeral / Rites Time</label>
                  <input
                    type="text"
                    value={newObRites}
                    onChange={(e) => setNewObRites(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Memorial Portrait / Poster Photo (Cloudinary Upload)
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      setNewObUploading(true);
                      try {
                        const res = await uploadToCloudinary(f);
                        setNewObPhotoUrl(res.secure_url);
                      } finally {
                        setNewObUploading(false);
                      }
                    }}
                    className="text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-slate-300 file:text-xs file:font-semibold file:bg-[#FAF9F6]"
                  />
                  {newObUploading && <span className="text-[#8E6D2F] font-semibold">Uploading...</span>}
                  {newObPhotoUrl && <span className="text-[#15803D] font-semibold">✓ Photo Ready</span>}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">Life Tribute Note</label>
                <textarea
                  rows={2}
                  value={newObBio}
                  onChange={(e) => setNewObBio(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
              </div>

              <button
                type="submit"
                disabled={newObUploading}
                className="w-full py-2.5 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg cursor-pointer disabled:opacity-50"
              >
                Publish Verified Obituary Live
              </button>
            </form>
          </div>
        </div>
      )}

      {activeInvoice && (
        <GstInvoiceModal invoice={activeInvoice} onClose={() => setActiveInvoice(null)} />
      )}
    </div>
  );
};
