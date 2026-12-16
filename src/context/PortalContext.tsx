import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { onValue, ref } from 'firebase/database';
import { rtdb } from '../firebase';
import {
  AdminConfig,
  AttendanceEntry,
  AuditLogEntry,
  CustomGeographyEntry,
  DemoUser,
  DistrictId,
  FuneralAgency,
  GstInvoice,
  Language,
  MembershipPlan,
  ModerationReport,
  NewspaperAdRequest,
  NewspaperCommissionConfig,
  NriCoordinationRequest,
  ObituaryRecord,
  RemembranceReminder,
  ServiceBooking,
  SiteMediaItem,
  TributeEntry,
  UserRole,
} from '../types/portal';
import { SEED_AGENCIES, SEED_OBITUARIES } from '../data/seedData';
import {
  DEMO_USERS,
  SEED_AUDIT_LOGS,
  SEED_BOOKINGS,
  SEED_GST_INVOICES,
  SEED_MEMBERSHIP_PLANS,
  SEED_NEWSPAPER_COMMISSIONS,
  SEED_PENDING_AGENCIES,
  SEED_PENDING_OBITUARIES,
} from '../data/prompt2SeedData';
import { INITIAL_ADMIN_CONFIG, INITIAL_SITE_MEDIA } from '../data/siteMediaSeed';
import { TRANSLATIONS, TranslationBundle } from '../data/translations';
import {
  deleteTributeFromRtdb,
  ensureRtdbSeeded,
  fromFirebaseAgency,
  fromFirebaseBooking,
  fromFirebaseNri,
  fromFirebaseObituary,
  fromFirebaseTribute,
  safeKey,
  updateObituaryFieldsInRtdb,
  writeAdminConfigToRtdb,
  writeAgencyToRtdb,
  writeAuditLogToRtdb,
  writeBookingToRtdb,
  writeModerationReportToRtdb,
  writeNriToRtdb,
  writeObituaryToRtdb,
  writeSecondaryNodeItem,
  writeSiteMediaToRtdb,
  writeTributeToRtdb,
  writeUserToRtdb,
} from '../services/firebaseSync';

const STORAGE_KEY = 'kerala_obituary_portal_state_v2';

interface PersistedPortalState {
  language: Language;
  obituaries: ObituaryRecord[];
  agencies: FuneralAgency[];
  users: DemoUser[];
  bookings: ServiceBooking[];
  nriRequests: NriCoordinationRequest[];
  newspaperAds: NewspaperAdRequest[];
  remembranceReminders: RemembranceReminder[];
  moderationReports: ModerationReport[];
  currentUser: DemoUser | null;
  membershipPlans: MembershipPlan[];
  gstInvoices: GstInvoice[];
  auditLogs: AuditLogEntry[];
  customGeography: CustomGeographyEntry[];
  newspaperCommissions: NewspaperCommissionConfig[];
  siteMedia: SiteMediaItem[];
  adminConfig: AdminConfig;
}

interface RegisterAgencyInput {
  name: string;
  companyType: string;
  ownerName: string;
  email: string;
  password: string;
  phone: string;
  whatsapp: string;
  district: DistrictId;
  taluk: string;
  categories: FuneralAgency['categories'];
  servicePackages: string;
  description: string;
  gstin: string;
  logoUrl?: string;
  proofDocUrl: string;
  allowedDistricts: DistrictId[];
}

interface RegisterUserInput {
  name: string;
  phone: string;
  email: string;
  password: string;
  location: string;
  district: DistrictId;
}

interface PortalContextValue extends Omit<PersistedPortalState, 'obituaries' | 'agencies'> {
  // Public filtered views (strictly Verified + Published only)
  obituaries: ObituaryRecord[];
  agencies: FuneralAgency[];
  // Unfiltered registries for Admin / Agency / Account / Tracker
  allObituaries: ObituaryRecord[];
  allAgencies: FuneralAgency[];
  t: TranslationBundle;
  firebaseConnected: boolean;
  setLanguage: (lang: Language) => void;
  getSiteMediaUrl: (key: string, fallback: string) => string;
  // Prompt 1 mutations
  addTribute: (obituaryId: string, tribute: Omit<TributeEntry, 'id' | 'createdAt'>) => TributeEntry;
  addAttendance: (obituaryId: string, entry: Omit<AttendanceEntry, 'id' | 'timestamp'>) => AttendanceEntry;
  addServiceBooking: (booking: Omit<ServiceBooking, 'id' | 'createdAt' | 'status'>) => ServiceBooking;
  addNriRequest: (req: Omit<NriCoordinationRequest, 'id' | 'createdAt'>) => NriCoordinationRequest;
  addNewspaperAd: (ad: Omit<NewspaperAdRequest, 'id' | 'createdAt'>) => NewspaperAdRequest;
  addRemembranceReminder: (rem: Omit<RemembranceReminder, 'id' | 'createdAt'>) => RemembranceReminder;
  addModerationReport: (rep: Omit<ModerationReport, 'id' | 'createdAt' | 'status'>) => ModerationReport;
  addObituary: (obituary: ObituaryRecord) => void;
  updateAgencyAvailability: (agencyId: string, availability: 'Available' | 'Busy') => void;
  // Prompt 2 + 3 Auth & Live Workflows
  loginAsRole: (role: UserRole, customIdentity?: Partial<DemoUser>) => DemoUser;
  loginUserAccount: (identifier: string, secret: string, isOtp?: boolean) => DemoUser | null;
  registerUserAccount: (input: RegisterUserInput) => DemoUser;
  loginAgencyAccount: (identifier: string, secret: string, isOtp?: boolean) => FuneralAgency | null;
  registerAgencyAccount: (input: RegisterAgencyInput) => FuneralAgency;
  logout: () => void;
  submitVerificationObituary: (record: ObituaryRecord) => ObituaryRecord;
  confirmFamilyConsent: (referenceId: string, approverName: string) => boolean;
  recordVerificationCall: (obituaryId: string, verifiedBy: string, notes: string) => void;
  approveAndPublishObituary: (obituaryId: string, verifiedByLabel: string, notes?: string) => void;
  rejectOrRequestCorrectionObituary: (
    obituaryId: string,
    decision: 'correction_requested' | 'rejected',
    notes: string
  ) => void;
  unpublishObituary: (obituaryId: string, reason: string, actorLabel?: string) => void;
  restoreObituary: (obituaryId: string) => void;
  updateObituaryDetails: (obituaryId: string, patch: Partial<ObituaryRecord>) => void;
  createVerifiedObituaryFromAdmin: (record: ObituaryRecord) => ObituaryRecord;
  moderateTribute: (obituaryId: string, tributeId: string, action: 'approve' | 'remove') => void;
  resolveModerationReport: (reportId: string, action: 'unpublish' | 'dismiss') => void;
  approveAgencyKyc: (agencyId: string, allowedDistricts: DistrictId[]) => void;
  rejectAgencyKyc: (agencyId: string) => void;
  updateAgencyJurisdiction: (agencyId: string, allowedDistricts: DistrictId[], verified: boolean) => void;
  updateBookingStatus: (bookingId: string, status: ServiceBooking['status']) => void;
  updateMembershipPlan: (planId: string, basePriceInr: number, discountPercent: number) => void;
  purchaseAgencyPlan: (params: {
    agencyId: string;
    planId: string;
    gateway: 'Razorpay' | 'Cashfree' | 'Early-Bird Trial';
    selectedDistricts: DistrictId[];
  }) => GstInvoice;
  addCustomGeography: (entry: Omit<CustomGeographyEntry, 'id' | 'addedAt'>) => void;
  updateNewspaperCommission: (
    newspaper: NewspaperAdRequest['newspaper'],
    commissionPercent: number
  ) => void;
  // Prompt 3 Site Media & Admin Config
  updateSiteMediaItem: (
    key: string,
    newUrl: string,
    mediaType?: 'image' | 'video',
    caption?: string
  ) => void;
  addSiteMediaItem: (item: Omit<SiteMediaItem, 'updatedAt'>) => void;
  resetSiteMediaItem: (key: string) => void;
  updateAdminConfig: (patch: Partial<AdminConfig>) => void;
}

function enrichSeedAgencies(list: FuneralAgency[]): FuneralAgency[] {
  return list.map((ag) => ({
    ...ag,
    approvalStatus: ag.approvalStatus ?? 'approved',
    allowedDistricts:
      ag.allowedDistricts && ag.allowedDistricts.length > 0
        ? ag.allowedDistricts
        : ag.id === 'ag-ekm-07'
          ? ['ernakulam', 'kottayam', 'thrissur', 'alappuzha']
          : [ag.district],
    gstin: ag.gstin ?? `32AAK${ag.id.slice(-2).toUpperCase()}8192K1Z4`,
    kycLicenseRef: ag.kycLicenseRef ?? `KL-VER-${ag.id.toUpperCase()}`,
    ownerName: ag.ownerName ?? 'Managing Coordinator',
    email: ag.email ?? `${ag.id.replace(/[^a-z0-9]/gi, '')}@keralafuneral.in`,
    password: ag.password ?? 'Agency@2026',
    activePlanId: ag.activePlanId ?? (ag.id === 'ag-ekm-07' ? 'plan-combo-5d' : 'plan-trial-3m'),
    planExpiresAt: ag.planExpiresAt ?? '2027-03-15',
  }));
}

function nowIstLabel(): string {
  const d = new Date();
  return `${d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })} ${d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })} IST`;
}

const initialAllObituaries: ObituaryRecord[] = [...SEED_PENDING_OBITUARIES, ...SEED_OBITUARIES];
const initialAllAgencies: FuneralAgency[] = [
  ...enrichSeedAgencies(SEED_AGENCIES),
  ...SEED_PENDING_AGENCIES,
];
const initialUsers: DemoUser[] = [
  { ...DEMO_USERS.family, password: 'Family@2026', location: 'Manchester, UK / Kottayam' },
  { ...DEMO_USERS.agency, password: 'Agency@2026', location: 'Kottayam' },
];

const defaultState: PersistedPortalState = {
  language: 'en',
  obituaries: initialAllObituaries,
  agencies: initialAllAgencies,
  users: initialUsers,
  bookings: SEED_BOOKINGS,
  nriRequests: [],
  newspaperAds: [],
  remembranceReminders: [],
  moderationReports: [],
  currentUser: null,
  membershipPlans: SEED_MEMBERSHIP_PLANS,
  gstInvoices: SEED_GST_INVOICES,
  auditLogs: SEED_AUDIT_LOGS,
  customGeography: [],
  newspaperCommissions: SEED_NEWSPAPER_COMMISSIONS,
  siteMedia: INITIAL_SITE_MEDIA,
  adminConfig: INITIAL_ADMIN_CONFIG,
};

function mergeMissingSeedObituaries(existing: ObituaryRecord[]): ObituaryRecord[] {
  const map = new Map<string, ObituaryRecord>();
  for (const item of existing) map.set(item.id, item);
  for (const seed of initialAllObituaries) {
    if (!map.has(seed.id)) {
      map.set(seed.id, seed);
    }
  }
  return Array.from(map.values());
}

function mergeMissingSiteMedia(existing: SiteMediaItem[]): SiteMediaItem[] {
  const map = new Map<string, SiteMediaItem>();
  for (const item of existing) map.set(item.key, item);
  for (const seed of INITIAL_SITE_MEDIA) {
    if (!map.has(seed.key)) {
      map.set(seed.key, seed);
    }
  }
  return Array.from(map.values());
}

function loadInitialState(): PersistedPortalState {
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ||
      window.localStorage.getItem('kerala_obituary_portal_state_v1');
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw) as Partial<PersistedPortalState>;

    const mergedObituaries =
      Array.isArray(parsed.obituaries) && parsed.obituaries.length > 0
        ? mergeMissingSeedObituaries(parsed.obituaries)
        : initialAllObituaries;

    let mergedAgencies: FuneralAgency[] =
      Array.isArray(parsed.agencies) && parsed.agencies.length >= 8
        ? enrichSeedAgencies(parsed.agencies)
        : initialAllAgencies;

    if (!mergedAgencies.some((a) => a.approvalStatus === 'pending') && !mergedAgencies.some((a) => a.id === 'ag-pend-01')) {
      mergedAgencies = [...mergedAgencies, ...SEED_PENDING_AGENCIES];
    }

    const sanitizedUser =
      parsed.currentUser && parsed.currentUser.role !== 'super_admin'
        ? parsed.currentUser
        : null;

    return {
      language: parsed.language === 'ml' || parsed.language === 'hi' ? parsed.language : 'en',
      obituaries: mergedObituaries,
      agencies: mergedAgencies,
      users: Array.isArray(parsed.users) && parsed.users.length > 0 ? parsed.users : initialUsers,
      bookings: Array.isArray(parsed.bookings) && parsed.bookings.length > 0 ? parsed.bookings : SEED_BOOKINGS,
      nriRequests: Array.isArray(parsed.nriRequests) ? parsed.nriRequests : [],
      newspaperAds: Array.isArray(parsed.newspaperAds) ? parsed.newspaperAds : [],
      remembranceReminders: Array.isArray(parsed.remembranceReminders) ? parsed.remembranceReminders : [],
      moderationReports: Array.isArray(parsed.moderationReports) ? parsed.moderationReports : [],
      currentUser: sanitizedUser,
      membershipPlans:
        Array.isArray(parsed.membershipPlans) && parsed.membershipPlans.length > 0
          ? parsed.membershipPlans
          : SEED_MEMBERSHIP_PLANS,
      gstInvoices:
        Array.isArray(parsed.gstInvoices) && parsed.gstInvoices.length > 0
          ? parsed.gstInvoices
          : SEED_GST_INVOICES,
      auditLogs:
        Array.isArray(parsed.auditLogs) && parsed.auditLogs.length > 0
          ? parsed.auditLogs
          : SEED_AUDIT_LOGS,
      customGeography: Array.isArray(parsed.customGeography) ? parsed.customGeography : [],
      newspaperCommissions:
        Array.isArray(parsed.newspaperCommissions) && parsed.newspaperCommissions.length > 0
          ? parsed.newspaperCommissions
          : SEED_NEWSPAPER_COMMISSIONS,
      siteMedia:
        Array.isArray(parsed.siteMedia) && parsed.siteMedia.length > 0
          ? mergeMissingSiteMedia(parsed.siteMedia)
          : INITIAL_SITE_MEDIA,
      adminConfig: parsed.adminConfig
        ? { ...INITIAL_ADMIN_CONFIG, ...parsed.adminConfig }
        : INITIAL_ADMIN_CONFIG,
    };
  } catch {
    return defaultState;
  }
}

const PortalContext = createContext<PortalContextValue | null>(null);

export const PortalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedPortalState>(loadInitialState);
  const [firebaseConnected, setFirebaseConnected] = useState(false);
  const tributesMapRef = useRef<Record<string, TributeEntry[]>>({});

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.lang = state.language;
  }, [state.language]);

  // Live Firebase Realtime Database Listeners + Automatic Seeding
  useEffect(() => {
    ensureRtdbSeeded({
      obituaries: initialAllObituaries,
      agencies: initialAllAgencies,
      siteMedia: INITIAL_SITE_MEDIA,
      adminConfig: INITIAL_ADMIN_CONFIG,
      bookings: SEED_BOOKINGS,
      membershipPlans: SEED_MEMBERSHIP_PLANS,
      gstInvoices: SEED_GST_INVOICES,
      auditLogs: SEED_AUDIT_LOGS,
      users: initialUsers,
    });

    const unsubs: Array<() => void> = [];

    // 1. /tributes/{obituaryId}/{tributeId}
    unsubs.push(
      onValue(ref(rtdb, 'tributes'), (snap) => {
        setFirebaseConnected(true);
        const val = snap.val() as Record<string, Record<string, Record<string, unknown>>> | null;
        if (!val) return;
        const nextMap: Record<string, TributeEntry[]> = {};
        for (const [obId, trGroup] of Object.entries(val)) {
          if (trGroup && typeof trGroup === 'object') {
            nextMap[obId] = Object.entries(trGroup)
              .map(([trId, raw]) => fromFirebaseTribute(trId, raw))
              .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
          }
        }
        tributesMapRef.current = nextMap;
        setState((prev) => ({
          ...prev,
          obituaries: prev.obituaries.map((ob) => ({
            ...ob,
            tributes: nextMap[safeKey(ob.id)] ?? nextMap[ob.id] ?? ob.tributes,
          })),
        }));
      })
    );

    // 2. /obituaries/{obituaryId}
    unsubs.push(
      onValue(ref(rtdb, 'obituaries'), (snap) => {
        setFirebaseConnected(true);
        const val = snap.val() as Record<string, Record<string, unknown>> | null;
        if (!val) return;
        const list = Object.entries(val)
          .map(([k, raw]) => fromFirebaseObituary(k, raw, tributesMapRef.current))
          .sort((a, b) => (b.createdAt || b.passingDate).localeCompare(a.createdAt || a.passingDate));
        if (list.length > 0) {
          setState((prev) => ({ ...prev, obituaries: list }));
        }
      })
    );

    // 3. /agencies/{agencyId}
    unsubs.push(
      onValue(ref(rtdb, 'agencies'), (snap) => {
        const val = snap.val() as Record<string, Record<string, unknown>> | null;
        if (!val) return;
        const list = Object.entries(val).map(([k, raw]) => fromFirebaseAgency(k, raw));
        if (list.length > 0) {
          setState((prev) => ({ ...prev, agencies: list }));
        }
      })
    );

    // 4. /users/{userId}
    unsubs.push(
      onValue(ref(rtdb, 'users'), (snap) => {
        const val = snap.val() as Record<string, Record<string, unknown>> | null;
        if (!val) return;
        const list: DemoUser[] = Object.entries(val).map(([k, raw]) => ({
          id: String(raw.id || k),
          name: String(raw.name || 'Family Member'),
          email: String(raw.email || ''),
          phone: String(raw.phone || ''),
          password: raw.password ? String(raw.password) : undefined,
          location: raw.location ? String(raw.location) : undefined,
          role: (raw.role as UserRole) || 'family',
          district: (raw.district as DistrictId) || 'kottayam',
          agencyId: raw.agency_id ? String(raw.agency_id) : undefined,
          createdAt: raw.created_at ? String(raw.created_at) : undefined,
        }));
        if (list.length > 0) {
          setState((prev) => ({ ...prev, users: list }));
        }
      })
    );

    // 5. /bookings/{bookingId}
    unsubs.push(
      onValue(ref(rtdb, 'bookings'), (snap) => {
        const val = snap.val() as Record<string, Record<string, unknown>> | null;
        if (!val) return;
        const list = Object.entries(val)
          .map(([k, raw]) => fromFirebaseBooking(k, raw))
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setState((prev) => ({ ...prev, bookings: list }));
      })
    );

    // 6. /nri_requests/{requestId}
    unsubs.push(
      onValue(ref(rtdb, 'nri_requests'), (snap) => {
        const val = snap.val() as Record<string, Record<string, unknown>> | null;
        if (!val) return;
        const list = Object.entries(val)
          .map(([k, raw]) => fromFirebaseNri(k, raw))
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setState((prev) => ({ ...prev, nriRequests: list }));
      })
    );

    // 7 & 8. /fake_reports & /takedown_requests
    const syncModerationFromRtdb = async () => {};
    void syncModerationFromRtdb;

    let latestFake: ModerationReport[] = [];
    let latestTakedown: ModerationReport[] = [];
    const mergeModeration = () => {
      const combined = [...latestTakedown, ...latestFake].sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt)
      );
      if (combined.length > 0) {
        setState((prev) => ({ ...prev, moderationReports: combined }));
      }
    };

    unsubs.push(
      onValue(ref(rtdb, 'fake_reports'), (snap) => {
        const val = snap.val() as Record<string, Record<string, unknown>> | null;
        latestFake = val
          ? Object.entries(val).map(([k, raw]) => ({
              id: String(raw.id || k),
              obituaryId: String(raw.obituary_id || ''),
              obituaryName: String(raw.obituary_name || ''),
              reportType: 'report_fake',
              reporterName: String(raw.reporter_name || ''),
              reporterPhone: String(raw.reporter_phone || ''),
              relationshipOrRole: String(raw.relationship_or_role || ''),
              reason: String(raw.reason || ''),
              createdAt: String(raw.created_at || new Date().toISOString()),
              status: (raw.status as ModerationReport['status']) || 'Logged for Review',
              resolvedAt: raw.resolved_at ? String(raw.resolved_at) : undefined,
              resolvedBy: raw.resolved_by ? String(raw.resolved_by) : undefined,
            }))
          : [];
        mergeModeration();
      })
    );

    unsubs.push(
      onValue(ref(rtdb, 'takedown_requests'), (snap) => {
        const val = snap.val() as Record<string, Record<string, unknown>> | null;
        latestTakedown = val
          ? Object.entries(val).map(([k, raw]) => ({
              id: String(raw.id || k),
              obituaryId: String(raw.obituary_id || ''),
              obituaryName: String(raw.obituary_name || ''),
              reportType: 'family_takedown',
              reporterName: String(raw.reporter_name || ''),
              reporterPhone: String(raw.reporter_phone || ''),
              relationshipOrRole: String(raw.relationship_or_role || ''),
              reason: String(raw.reason || ''),
              createdAt: String(raw.created_at || new Date().toISOString()),
              status: (raw.status as ModerationReport['status']) || 'Logged for Review',
              resolvedAt: raw.resolved_at ? String(raw.resolved_at) : undefined,
              resolvedBy: raw.resolved_by ? String(raw.resolved_by) : undefined,
            }))
          : [];
        mergeModeration();
      })
    );

    // 9. /verification_logs/{logId}
    unsubs.push(
      onValue(ref(rtdb, 'verification_logs'), (snap) => {
        const val = snap.val() as Record<string, Record<string, unknown>> | null;
        if (!val) return;
        const list: AuditLogEntry[] = Object.entries(val)
          .map(([k, raw]) => ({
            id: String(raw.id || k),
            timestamp: String(raw.timestamp || ''),
            actorName: String(raw.actor_name || ''),
            actorRole: (raw.actor_role as AuditLogEntry['actorRole']) || 'public',
            action: String(raw.action || ''),
            target: String(raw.target || ''),
            details: String(raw.details || ''),
          }))
          .reverse();
        if (list.length > 0) {
          setState((prev) => ({ ...prev, auditLogs: list }));
        }
      })
    );

    // 10. /site_media/{key}
    unsubs.push(
      onValue(ref(rtdb, 'site_media'), (snap) => {
        const val = snap.val() as Record<string, Record<string, unknown>> | null;
        if (!val) return;
        const list: SiteMediaItem[] = Object.entries(val).map(([k, raw]) => ({
          key: String(raw.key || k),
          label: String(raw.label || k),
          sectionTag: (raw.section_tag as SiteMediaItem['sectionTag']) || 'gallery',
          url: String(raw.url || ''),
          defaultUrl: String(raw.default_url || raw.url || ''),
          mediaType: raw.media_type === 'video' ? 'video' : 'image',
          linkedObituaryId: raw.linked_obituary_id ? String(raw.linked_obituary_id) : undefined,
          caption: raw.caption ? String(raw.caption) : undefined,
          updatedAt: String(raw.updated_at || new Date().toISOString()),
        }));
        if (list.length > 0) {
          setState((prev) => ({ ...prev, siteMedia: mergeMissingSiteMedia(list) }));
        }
      })
    );

    // 11. /admin_config
    unsubs.push(
      onValue(ref(rtdb, 'admin_config'), (snap) => {
        const raw = snap.val() as Record<string, unknown> | null;
        if (!raw) return;
        setState((prev) => ({
          ...prev,
          adminConfig: {
            username: String(raw.username || INITIAL_ADMIN_CONFIG.username),
            password: String(raw.password || INITIAL_ADMIN_CONFIG.password),
            helplinePhone: String(raw.helpline_phone || INITIAL_ADMIN_CONFIG.helplinePhone),
            nriHelplinePhone: String(raw.nri_helpline_phone || INITIAL_ADMIN_CONFIG.nriHelplinePhone),
            maintenanceBanner: raw.maintenance_banner ? String(raw.maintenance_banner) : '',
            singleDistrictPriceInr: Number(raw.single_district_price_inr) || INITIAL_ADMIN_CONFIG.singleDistrictPriceInr,
            combo5DistrictPriceInr: Number(raw.combo5_district_price_inr) || INITIAL_ADMIN_CONFIG.combo5DistrictPriceInr,
            allKeralaPriceInr: Number(raw.all_kerala_price_inr) || INITIAL_ADMIN_CONFIG.allKeralaPriceInr,
            trialMonths: Number(raw.trial_months) || INITIAL_ADMIN_CONFIG.trialMonths,
            updatedAt: String(raw.updated_at || new Date().toISOString()),
          },
        }));
      })
    );

    // Secondary collections
    unsubs.push(
      onValue(ref(rtdb, 'membership_plans'), (snap) => {
        const val = snap.val() as Record<string, MembershipPlan> | null;
        if (val) setState((prev) => ({ ...prev, membershipPlans: Object.values(val) }));
      })
    );
    unsubs.push(
      onValue(ref(rtdb, 'gst_invoices'), (snap) => {
        const val = snap.val() as Record<string, GstInvoice> | null;
        if (val) {
          setState((prev) => ({
            ...prev,
            gstInvoices: Object.values(val).sort((a, b) => b.issuedAt.localeCompare(a.issuedAt)),
          }));
        }
      })
    );
    unsubs.push(
      onValue(ref(rtdb, 'newspaper_ads'), (snap) => {
        const val = snap.val() as Record<string, NewspaperAdRequest> | null;
        if (val) setState((prev) => ({ ...prev, newspaperAds: Object.values(val) }));
      })
    );
    unsubs.push(
      onValue(ref(rtdb, 'remembrance_reminders'), (snap) => {
        const val = snap.val() as Record<string, RemembranceReminder> | null;
        if (val) setState((prev) => ({ ...prev, remembranceReminders: Object.values(val) }));
      })
    );
    unsubs.push(
      onValue(ref(rtdb, 'custom_geography'), (snap) => {
        const val = snap.val() as Record<string, CustomGeographyEntry> | null;
        if (val) setState((prev) => ({ ...prev, customGeography: Object.values(val) }));
      })
    );

    return () => {
      for (const unsub of unsubs) unsub();
    };
  }, []);

  const value = useMemo<PortalContextValue>(() => {
    const appendAudit = (
      prev: PersistedPortalState,
      entry: Omit<AuditLogEntry, 'id' | 'timestamp'>
    ): AuditLogEntry[] => {
      const created: AuditLogEntry = {
        ...entry,
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        timestamp: nowIstLabel(),
      };
      writeAuditLogToRtdb(created);
      return [created, ...prev.auditLogs];
    };

    const setLanguage = (language: Language) => {
      setState((prev) => ({ ...prev, language }));
    };

    const getSiteMediaUrl = (key: string, fallback: string): string => {
      const found = state.siteMedia.find((m) => m.key === key);
      return found?.url || fallback;
    };

    const addTribute = (obituaryId: string, tribute: Omit<TributeEntry, 'id' | 'createdAt'>): TributeEntry => {
      const created: TributeEntry = {
        ...tribute,
        isApproved: tribute.isApproved !== undefined ? tribute.isApproved : true,
        id: `tr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        obituaries: prev.obituaries.map((ob) =>
          ob.id === obituaryId ? { ...ob, tributes: [created, ...ob.tributes] } : ob
        ),
      }));
      writeTributeToRtdb(obituaryId, created);
      return created;
    };

    const addAttendance = (
      obituaryId: string,
      entry: Omit<AttendanceEntry, 'id' | 'timestamp'>
    ): AttendanceEntry => {
      const now = new Date();
      const timestamp = `${now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })} ${now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`;
      const created: AttendanceEntry = {
        ...entry,
        id: `att-${Date.now()}`,
        timestamp,
      };
      setState((prev) => {
        const nextObs = prev.obituaries.map((ob) =>
          ob.id === obituaryId ? { ...ob, attendanceRegister: [created, ...ob.attendanceRegister] } : ob
        );
        const updated = nextObs.find((o) => o.id === obituaryId);
        if (updated) {
          updateObituaryFieldsInRtdb(obituaryId, { attendance_register: updated.attendanceRegister });
        }
        return { ...prev, obituaries: nextObs };
      });
      return created;
    };

    const addServiceBooking = (
      booking: Omit<ServiceBooking, 'id' | 'createdAt' | 'status'>
    ): ServiceBooking => {
      const created: ServiceBooking = {
        ...booking,
        id: `BK-${Math.floor(100000 + Math.random() * 900000)}`,
        createdAt: new Date().toISOString(),
        status: 'Pending',
      };
      setState((prev) => ({
        ...prev,
        bookings: [created, ...prev.bookings],
        auditLogs: appendAudit(prev, {
          actorName: booking.requesterName,
          actorRole: prev.currentUser?.role ?? 'public',
          action: 'SERVICE_BOOKING_CREATED',
          target: `${created.id} (${booking.agencyName})`,
          details: `Booked ${booking.category} in ${booking.district}.`,
        }),
      }));
      writeBookingToRtdb(created);
      return created;
    };

    const addNriRequest = (
      req: Omit<NriCoordinationRequest, 'id' | 'createdAt'>
    ): NriCoordinationRequest => {
      const created: NriCoordinationRequest = {
        ...req,
        id: `NRI-${Math.floor(10000 + Math.random() * 90000)}`,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, nriRequests: [created, ...prev.nriRequests] }));
      writeNriToRtdb(created);
      return created;
    };

    const addNewspaperAd = (ad: Omit<NewspaperAdRequest, 'id' | 'createdAt'>): NewspaperAdRequest => {
      const created: NewspaperAdRequest = {
        ...ad,
        id: `AD-${Math.floor(10000 + Math.random() * 90000)}`,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, newspaperAds: [created, ...prev.newspaperAds] }));
      writeSecondaryNodeItem('newspaper_ads', created.id, created);
      return created;
    };

    const addRemembranceReminder = (
      rem: Omit<RemembranceReminder, 'id' | 'createdAt'>
    ): RemembranceReminder => {
      const created: RemembranceReminder = {
        ...rem,
        id: `REM-${Math.floor(10000 + Math.random() * 90000)}`,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        remembranceReminders: [created, ...prev.remembranceReminders],
      }));
      writeSecondaryNodeItem('remembrance_reminders', created.id, created);
      return created;
    };

    const addModerationReport = (
      rep: Omit<ModerationReport, 'id' | 'createdAt' | 'status'>
    ): ModerationReport => {
      const created: ModerationReport = {
        ...rep,
        id: `MOD-${Math.floor(10000 + Math.random() * 90000)}`,
        createdAt: new Date().toISOString(),
        status: 'Logged for Review',
      };
      setState((prev) => ({
        ...prev,
        moderationReports: [created, ...prev.moderationReports],
        auditLogs: appendAudit(prev, {
          actorName: rep.reporterName,
          actorRole: prev.currentUser?.role ?? 'public',
          action: rep.reportType === 'family_takedown' ? 'URGENT_FAMILY_TAKEDOWN_FLAG' : 'REPORT_FAKE_FLAGGED',
          target: `${rep.obituaryName} (${created.id})`,
          details: rep.reason,
        }),
      }));
      writeModerationReportToRtdb(created);
      return created;
    };

    const addObituary = (obituary: ObituaryRecord) => {
      setState((prev) => ({ ...prev, obituaries: [obituary, ...prev.obituaries] }));
      writeObituaryToRtdb(obituary);
    };

    const updateAgencyAvailability = (agencyId: string, availability: 'Available' | 'Busy') => {
      setState((prev) => {
        const nextAgencies = prev.agencies.map((ag) =>
          ag.id === agencyId ? { ...ag, availability, lastUpdated: 'Just now' } : ag
        );
        const updated = nextAgencies.find((a) => a.id === agencyId);
        if (updated) writeAgencyToRtdb(updated);
        return {
          ...prev,
          agencies: nextAgencies,
          auditLogs: appendAudit(prev, {
            actorName: updated?.name ?? prev.currentUser?.name ?? 'Agency Coordinator',
            actorRole: 'agency',
            action: 'AGENCY_AVAILABILITY_UPDATED',
            target: updated?.name ?? agencyId,
            details: `Live availability switched to ${availability} (synced to Firebase RTDB & Public Directory).`,
          }),
        };
      });
    };

    const loginAsRole = (role: UserRole, customIdentity?: Partial<DemoUser>): DemoUser => {
      const base = DEMO_USERS[role];
      const user: DemoUser = {
        ...base,
        ...customIdentity,
        role,
      };
      setState((prev) => ({
        ...prev,
        currentUser: role === 'super_admin' ? prev.currentUser : user,
        auditLogs: appendAudit(prev, {
          actorName: user.name,
          actorRole: role,
          action: 'ROLE_SESSION_STARTED',
          target: role.toUpperCase(),
          details: `Signed in (${user.phone || user.email}).`,
        }),
      }));
      return user;
    };

    const loginUserAccount = (identifier: string, secret: string, isOtp = false): DemoUser | null => {
      const cleanId = identifier.trim().toLowerCase();
      const matched = state.users.find(
        (u) =>
          u.role === 'family' &&
          (u.email.toLowerCase() === cleanId ||
            u.phone.replace(/\s+/g, '').toLowerCase() === cleanId.replace(/\s+/g, ''))
      );
      if (isOtp) {
        if (secret.trim() !== '123456') return null;
        const resolved = matched || {
          id: `usr-${Date.now()}`,
          role: 'family' as const,
          name: 'Family / NRI Member',
          email: cleanId.includes('@') ? cleanId : 'family@keralamemorial.in',
          phone: identifier.trim(),
          district: 'kottayam' as const,
          createdAt: new Date().toISOString(),
        };
        if (!matched) {
          setState((prev) => ({ ...prev, users: [resolved, ...prev.users] }));
          writeUserToRtdb(resolved);
        }
        return loginAsRole('family', resolved);
      }

      if (matched && (!matched.password || matched.password === secret.trim())) {
        return loginAsRole('family', matched);
      }
      if (!matched && secret.trim().length >= 4) {
        // Allow demo family login with clean fallback
        return loginAsRole('family', {
          email: cleanId.includes('@') ? identifier.trim() : DEMO_USERS.family.email,
          phone: cleanId.includes('@') ? DEMO_USERS.family.phone : identifier.trim(),
        });
      }
      return null;
    };

    const registerUserAccount = (input: RegisterUserInput): DemoUser => {
      const created: DemoUser = {
        id: `usr-${Date.now()}`,
        role: 'family',
        name: input.name.trim(),
        phone: input.phone.trim(),
        email: input.email.trim(),
        password: input.password,
        location: input.location.trim(),
        district: input.district,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        users: [created, ...prev.users],
        currentUser: created,
        auditLogs: appendAudit(prev, {
          actorName: created.name,
          actorRole: 'family',
          action: 'FAMILY_USER_REGISTERED',
          target: created.email || created.phone,
          details: `Registered new Family / NRI account (${created.location || created.district}).`,
        }),
      }));
      writeUserToRtdb(created);
      return created;
    };

    const loginAgencyAccount = (identifier: string, secret: string, isOtp = false): FuneralAgency | null => {
      const cleanId = identifier.trim().toLowerCase();
      const matched = state.agencies.find(
        (ag) =>
          (ag.email && ag.email.toLowerCase() === cleanId) ||
          ag.phone.replace(/\s+/g, '').toLowerCase() === cleanId.replace(/\s+/g, '')
      );
      if (isOtp) {
        if (secret.trim() !== '123456') return null;
        const target = matched || state.agencies[0];
        if (!target) return null;
        loginAsRole('agency', {
          agencyId: target.id,
          name: target.name,
          email: target.email || '',
          phone: target.phone,
          district: target.district,
        });
        return target;
      }

      if (matched && (!matched.password || matched.password === secret.trim())) {
        loginAsRole('agency', {
          agencyId: matched.id,
          name: matched.name,
          email: matched.email || '',
          phone: matched.phone,
          district: matched.district,
        });
        return matched;
      }
      return null;
    };

    const registerAgencyAccount = (input: RegisterAgencyInput): FuneralAgency => {
      const id = `ag-reg-${Date.now()}`;
      const newAgency: FuneralAgency = {
        id,
        name: input.name.trim(),
        companyType: input.companyType.trim(),
        ownerName: input.ownerName.trim(),
        email: input.email.trim(),
        password: input.password,
        phone: input.phone.trim(),
        whatsapp: input.whatsapp.replace(/[^0-9]/g, '') || input.phone.replace(/[^0-9]/g, ''),
        district: input.district,
        taluk: input.taluk.trim() || 'Main Taluk',
        categories: input.categories.length > 0 ? input.categories : ['ambulance_hearse'],
        servicePackages: input.servicePackages.trim(),
        rateSummary: input.servicePackages.trim() || 'Transparent itemized rates',
        description: input.description.trim(),
        responseTime: '20–30 mins',
        verified: false,
        approvalStatus: 'pending',
        availability: 'Available',
        lastUpdated: 'Just registered',
        allowedDistricts: input.allowedDistricts.length > 0 ? input.allowedDistricts : [input.district],
        gstin: input.gstin.trim() || 'Pending GSTIN',
        kycLicenseRef: `KL-REG-${Date.now().toString().slice(-6)}`,
        logoUrl: input.logoUrl,
        proofDocUrl: input.proofDocUrl,
        activePlanId: 'plan-trial-3m',
        membershipTier: 'plan-trial-3m',
        trialActive: true,
        planExpiresAt: '2027-03-15',
        createdAt: new Date().toISOString(),
      };

      const agencyUser: DemoUser = {
        id: `usr-${id}`,
        role: 'agency',
        name: newAgency.name,
        email: newAgency.email || '',
        phone: newAgency.phone,
        agencyId: newAgency.id,
        district: newAgency.district,
        createdAt: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        agencies: [newAgency, ...prev.agencies],
        currentUser: agencyUser,
        auditLogs: appendAudit(prev, {
          actorName: newAgency.ownerName || newAgency.name,
          actorRole: 'agency',
          action: 'AGENCY_SELF_REGISTERED',
          target: `${newAgency.name} (${newAgency.district})`,
          details: 'Uploaded Cloudinary business proof & registered for Super Admin KYC review.',
        }),
      }));
      writeAgencyToRtdb(newAgency);
      writeUserToRtdb(agencyUser);
      return newAgency;
    };

    const logout = () => {
      setState((prev) => ({ ...prev, currentUser: null }));
    };

    const submitVerificationObituary = (record: ObituaryRecord): ObituaryRecord => {
      const lockedRecord: ObituaryRecord = {
        ...record,
        verified: false,
        isPublished: false,
        status: 'pending',
        verifiedBy: 'Pending 7-Layer Verification',
        createdAt: record.createdAt || new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        obituaries: [lockedRecord, ...prev.obituaries],
        auditLogs: appendAudit(prev, {
          actorName: lockedRecord.verification?.submitterName ?? prev.currentUser?.name ?? 'Family Submitter',
          actorRole: lockedRecord.submittedByRole ?? 'family',
          action: 'OBITUARY_SUBMITTED_PENDING',
          target: `${lockedRecord.referenceId ?? lockedRecord.id} (${lockedRecord.fullName})`,
          details: `Queued as Pending Verification in ${lockedRecord.district}. Hidden from public directory until Super Admin approval.`,
        }),
      }));
      writeObituaryToRtdb(lockedRecord);
      return lockedRecord;
    };

    const confirmFamilyConsent = (referenceId: string, approverName: string): boolean => {
      let matchedRecord: ObituaryRecord | undefined;
      setState((prev) => {
        const nextObs = prev.obituaries.map((ob) => {
          if (ob.referenceId === referenceId || ob.verification?.referenceId === referenceId) {
            const updated: ObituaryRecord = {
              ...ob,
              verification: ob.verification
                ? {
                    ...ob.verification,
                    familyConsentStatus: 'Approved' as const,
                    familyConsentContactName: approverName || ob.verification.familyConsentContactName,
                    familyConsentApprovedAt: nowIstLabel(),
                  }
                : undefined,
            };
            matchedRecord = updated;
            return updated;
          }
          return ob;
        });
        if (!matchedRecord) return prev;
        writeObituaryToRtdb(matchedRecord);
        return {
          ...prev,
          obituaries: nextObs,
          auditLogs: appendAudit(prev, {
            actorName: approverName || 'Primary Family Member',
            actorRole: 'family',
            action: 'FAMILY_CONSENT_APPROVED',
            target: referenceId,
            details: 'Layer 4 One-Time Family Consent confirmed.',
          }),
        };
      });
      return Boolean(matchedRecord);
    };

    const recordVerificationCall = (obituaryId: string, verifiedBy: string, notes: string) => {
      setState((prev) => {
        const nextObs = prev.obituaries.map((ob) =>
          ob.id === obituaryId && ob.verification
            ? {
                ...ob,
                verification: {
                  ...ob.verification,
                  directCallDone: true,
                  directCallVerifiedBy: verifiedBy,
                  directCallNotes: notes,
                  directCallAt: nowIstLabel(),
                },
              }
            : ob
        );
        const targetOb = nextObs.find((o) => o.id === obituaryId);
        if (targetOb) writeObituaryToRtdb(targetOb);
        return {
          ...prev,
          obituaries: nextObs,
          auditLogs: appendAudit(prev, {
            actorName: 'Super Admin',
            actorRole: 'super_admin',
            action: 'DIRECT_VERIFICATION_CALL_LOGGED',
            target: targetOb ? `${targetOb.fullName} (${targetOb.referenceId ?? targetOb.id})` : obituaryId,
            details: `Confirmed via call with ${verifiedBy}: ${notes}`,
          }),
        };
      });
    };

    const approveAndPublishObituary = (obituaryId: string, verifiedByLabel: string, notes?: string) => {
      setState((prev) => {
        const nextObs = prev.obituaries.map((ob) =>
          ob.id === obituaryId
            ? {
                ...ob,
                status: 'verified' as const,
                verified: true,
                isPublished: true,
                verifiedBy: verifiedByLabel || ob.verification?.directCallVerifiedBy || 'Super Admin 7-Layer Desk',
                verification: ob.verification
                  ? {
                      ...ob.verification,
                      directCallDone: true,
                      adminDecisionNotes: notes || 'All 7 layers verified and approved for public memorial.',
                      approvedAt: nowIstLabel(),
                    }
                  : undefined,
              }
            : ob
        );
        const targetOb = nextObs.find((o) => o.id === obituaryId);
        if (targetOb) writeObituaryToRtdb(targetOb);
        return {
          ...prev,
          obituaries: nextObs,
          auditLogs: appendAudit(prev, {
            actorName: 'Super Admin',
            actorRole: 'super_admin',
            action: 'OBITUARY_APPROVED_PUBLISHED',
            target: targetOb ? `${targetOb.fullName} (${targetOb.referenceId ?? targetOb.id})` : obituaryId,
            details: `Published live to 14-District Public Directory with Verified ✓ seal (${verifiedByLabel}).`,
          }),
        };
      });
    };

    const rejectOrRequestCorrectionObituary = (
      obituaryId: string,
      decision: 'correction_requested' | 'rejected',
      notes: string
    ) => {
      setState((prev) => {
        const nextObs = prev.obituaries.map((ob) =>
          ob.id === obituaryId
            ? {
                ...ob,
                status: decision,
                verified: false,
                isPublished: false,
                verification: ob.verification
                  ? { ...ob.verification, adminDecisionNotes: notes }
                  : undefined,
              }
            : ob
        );
        const targetOb = nextObs.find((o) => o.id === obituaryId);
        if (targetOb) writeObituaryToRtdb(targetOb);
        return {
          ...prev,
          obituaries: nextObs,
          auditLogs: appendAudit(prev, {
            actorName: 'Super Admin',
            actorRole: 'super_admin',
            action: decision === 'rejected' ? 'OBITUARY_REJECTED' : 'OBITUARY_CORRECTION_REQUESTED',
            target: targetOb ? `${targetOb.fullName} (${targetOb.referenceId ?? targetOb.id})` : obituaryId,
            details: notes,
          }),
        };
      });
    };

    const unpublishObituary = (obituaryId: string, reason: string, actorLabel?: string) => {
      setState((prev) => {
        const nextObs = prev.obituaries.map((ob) =>
          ob.id === obituaryId
            ? { ...ob, status: 'takedown_requested' as const, verified: false, isPublished: false }
            : ob
        );
        const targetOb = nextObs.find((o) => o.id === obituaryId);
        if (targetOb) writeObituaryToRtdb(targetOb);
        return {
          ...prev,
          obituaries: nextObs,
          auditLogs: appendAudit(prev, {
            actorName: actorLabel ?? prev.currentUser?.name ?? 'Super Admin',
            actorRole: prev.currentUser?.role ?? 'family',
            action: 'INSTANT_UNPUBLISH_TAKEDOWN',
            target: targetOb ? `${targetOb.fullName} (${targetOb.slug})` : obituaryId,
            details: `Removed immediately from Public Directory. Reason: ${reason}`,
          }),
        };
      });
    };

    const restoreObituary = (obituaryId: string) => {
      setState((prev) => {
        const nextObs = prev.obituaries.map((ob) =>
          ob.id === obituaryId
            ? { ...ob, status: 'verified' as const, verified: true, isPublished: true }
            : ob
        );
        const targetOb = nextObs.find((o) => o.id === obituaryId);
        if (targetOb) writeObituaryToRtdb(targetOb);
        return {
          ...prev,
          obituaries: nextObs,
          auditLogs: appendAudit(prev, {
            actorName: 'Super Admin',
            actorRole: 'super_admin',
            action: 'OBITUARY_RESTORED_LIVE',
            target: targetOb ? targetOb.fullName : obituaryId,
            details: 'Restored to Verified & Published status via Super Admin Console.',
          }),
        };
      });
    };

    const updateObituaryDetails = (obituaryId: string, patch: Partial<ObituaryRecord>) => {
      setState((prev) => {
        const nextObs = prev.obituaries.map((ob) =>
          ob.id === obituaryId ? { ...ob, ...patch } : ob
        );
        const targetOb = nextObs.find((o) => o.id === obituaryId);
        if (targetOb) writeObituaryToRtdb(targetOb);

        // If photoUrl changed, also update matching siteMedia if any
        const nextMedia = patch.photoUrl
          ? prev.siteMedia.map((m) => {
              if (m.linkedObituaryId === obituaryId) {
                const updatedM = { ...m, url: patch.photoUrl!, updatedAt: new Date().toISOString() };
                writeSiteMediaToRtdb(updatedM);
                return updatedM;
              }
              return m;
            })
          : prev.siteMedia;

        return {
          ...prev,
          obituaries: nextObs,
          siteMedia: nextMedia,
          auditLogs: appendAudit(prev, {
            actorName: 'Super Admin',
            actorRole: 'super_admin',
            action: 'OBITUARY_DETAILS_UPDATED',
            target: targetOb?.fullName || obituaryId,
            details: 'Updated memorial details / Cloudinary photo directly from Super Admin Desk.',
          }),
        };
      });
    };

    const createVerifiedObituaryFromAdmin = (record: ObituaryRecord): ObituaryRecord => {
      const verifiedRecord: ObituaryRecord = {
        ...record,
        status: 'verified',
        verified: true,
        isPublished: true,
        createdAt: record.createdAt || new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        obituaries: [verifiedRecord, ...prev.obituaries],
        auditLogs: appendAudit(prev, {
          actorName: 'Super Admin',
          actorRole: 'super_admin',
          action: 'ADMIN_DIRECT_VERIFIED_PUBLISH',
          target: `${verifiedRecord.fullName} (${verifiedRecord.district})`,
          details: 'Created and published verified obituary directly from Hidden Super Admin Console.',
        }),
      }));
      writeObituaryToRtdb(verifiedRecord);
      return verifiedRecord;
    };

    const moderateTribute = (obituaryId: string, tributeId: string, action: 'approve' | 'remove') => {
      setState((prev) => {
        const nextObs = prev.obituaries.map((ob) => {
          if (ob.id !== obituaryId) return ob;
          if (action === 'remove') {
            return { ...ob, tributes: ob.tributes.filter((t) => t.id !== tributeId) };
          }
          const updatedTributes = ob.tributes.map((t) =>
            t.id === tributeId ? { ...t, isApproved: true } : t
          );
          const approvedTr = updatedTributes.find((t) => t.id === tributeId);
          if (approvedTr) writeTributeToRtdb(obituaryId, approvedTr);
          return { ...ob, tributes: updatedTributes };
        });

        if (action === 'remove') {
          deleteTributeFromRtdb(obituaryId, tributeId);
        }

        return {
          ...prev,
          obituaries: nextObs,
          auditLogs: appendAudit(prev, {
            actorName: 'Super Admin',
            actorRole: 'super_admin',
            action: action === 'remove' ? 'TRIBUTE_REMOVED' : 'TRIBUTE_APPROVED',
            target: `${obituaryId} / ${tributeId}`,
            details: `Tribute ${action === 'remove' ? 'removed from memorial wall' : 'approved'}.`,
          }),
        };
      });
    };

    const resolveModerationReport = (reportId: string, action: 'unpublish' | 'dismiss') => {
      setState((prev) => {
        const report = prev.moderationReports.find((r) => r.id === reportId);
        if (!report) return prev;
        const nextObituaries =
          action === 'unpublish'
            ? prev.obituaries.map((ob) => {
                if (ob.id !== report.obituaryId) return ob;
                const updated: ObituaryRecord = {
                  ...ob,
                  status: 'takedown_requested',
                  verified: false,
                  isPublished: false,
                };
                writeObituaryToRtdb(updated);
                return updated;
              })
            : prev.obituaries;

        const nextReports = prev.moderationReports.map((r) => {
          if (r.id !== reportId) return r;
          const updated: ModerationReport = {
            ...r,
            status: action === 'unpublish' ? 'Unpublished & Resolved' : 'Dismissed (Verified Safe)',
            resolvedAt: nowIstLabel(),
            resolvedBy: 'Super Admin',
          };
          writeModerationReportToRtdb(updated);
          return updated;
        });

        return {
          ...prev,
          obituaries: nextObituaries,
          moderationReports: nextReports,
          auditLogs: appendAudit(prev, {
            actorName: 'Super Admin',
            actorRole: 'super_admin',
            action: action === 'unpublish' ? 'SAFETY_TAKEDOWN_EXECUTED' : 'SAFETY_REPORT_DISMISSED',
            target: `${report.obituaryName} (${report.id})`,
            details:
              action === 'unpublish'
                ? 'Notice unpublished immediately from Public Directory upon safety/takedown review.'
                : 'Verified authentic after review; notice remains published.',
          }),
        };
      });
    };

    const approveAgencyKyc = (agencyId: string, allowedDistricts: DistrictId[]) => {
      setState((prev) => {
        const nextAgencies = prev.agencies.map((item) => {
          if (item.id !== agencyId) return item;
          const updated: FuneralAgency = {
            ...item,
            approvalStatus: 'approved',
            verified: true,
            allowedDistricts: allowedDistricts.length > 0 ? allowedDistricts : [item.district],
            lastUpdated: 'Just now',
          };
          writeAgencyToRtdb(updated);
          return updated;
        });
        const ag = nextAgencies.find((a) => a.id === agencyId);
        return {
          ...prev,
          agencies: nextAgencies,
          auditLogs: appendAudit(prev, {
            actorName: 'Super Admin',
            actorRole: 'super_admin',
            action: 'AGENCY_KYC_APPROVED',
            target: ag?.name ?? agencyId,
            details: `Granted Verified Agency ✓ & Layer 5 Jurisdiction: ${allowedDistricts.join(', ')}.`,
          }),
        };
      });
    };

    const rejectAgencyKyc = (agencyId: string) => {
      setState((prev) => {
        const nextAgencies = prev.agencies.map((item) => {
          if (item.id !== agencyId) return item;
          const updated: FuneralAgency = { ...item, approvalStatus: 'rejected', verified: false };
          writeAgencyToRtdb(updated);
          return updated;
        });
        const ag = nextAgencies.find((a) => a.id === agencyId);
        return {
          ...prev,
          agencies: nextAgencies,
          auditLogs: appendAudit(prev, {
            actorName: 'Super Admin',
            actorRole: 'super_admin',
            action: 'AGENCY_KYC_REJECTED',
            target: ag?.name ?? agencyId,
            details: 'Agency KYC application rejected pending valid license documentation.',
          }),
        };
      });
    };

    const updateAgencyJurisdiction = (
      agencyId: string,
      allowedDistricts: DistrictId[],
      verified: boolean
    ) => {
      setState((prev) => {
        const nextAgencies = prev.agencies.map((item) => {
          if (item.id !== agencyId) return item;
          const updated: FuneralAgency = {
            ...item,
            allowedDistricts: allowedDistricts.length > 0 ? allowedDistricts : [item.district],
            verified,
          };
          writeAgencyToRtdb(updated);
          return updated;
        });
        const ag = nextAgencies.find((a) => a.id === agencyId);
        return {
          ...prev,
          agencies: nextAgencies,
          auditLogs: appendAudit(prev, {
            actorName: 'Super Admin',
            actorRole: 'super_admin',
            action: 'LAYER5_JURISDICTION_UPDATED',
            target: ag?.name ?? agencyId,
            details: `Allowed districts locked to: ${allowedDistricts.join(', ')} · Verified seal: ${verified ? 'Active' : 'Suspended'}.`,
          }),
        };
      });
    };

    const updateBookingStatus = (bookingId: string, status: ServiceBooking['status']) => {
      setState((prev) => {
        const nextBookings = prev.bookings.map((b) => {
          if (b.id !== bookingId) return b;
          const updated = { ...b, status };
          writeBookingToRtdb(updated);
          return updated;
        });
        const bk = nextBookings.find((b) => b.id === bookingId);
        return {
          ...prev,
          bookings: nextBookings,
          auditLogs: appendAudit(prev, {
            actorName: prev.currentUser?.name ?? bk?.agencyName ?? 'Agency',
            actorRole: 'agency',
            action: `BOOKING_${status.toUpperCase()}`,
            target: `${bookingId} (${bk?.requesterName ?? ''})`,
            details: `Updated customer service booking status to ${status}.`,
          }),
        };
      });
    };

    const updateMembershipPlan = (planId: string, basePriceInr: number, discountPercent: number) => {
      setState((prev) => {
        const nextPlans = prev.membershipPlans.map((pl) => {
          if (pl.id !== planId) return pl;
          const updated = { ...pl, basePriceInr, discountPercent };
          writeSecondaryNodeItem('membership_plans', updated.id, updated);
          return updated;
        });
        return {
          ...prev,
          membershipPlans: nextPlans,
          auditLogs: appendAudit(prev, {
            actorName: 'Super Admin',
            actorRole: 'super_admin',
            action: 'MEMBERSHIP_PLAN_UPDATED',
            target: planId,
            details: `Updated base tariff to ₹${basePriceInr} with ${discountPercent}% discount.`,
          }),
        };
      });
    };

    const purchaseAgencyPlan = (params: {
      agencyId: string;
      planId: string;
      gateway: 'Razorpay' | 'Cashfree' | 'Early-Bird Trial';
      selectedDistricts: DistrictId[];
    }): GstInvoice => {
      const agency = state.agencies.find((a) => a.id === params.agencyId);
      const plan = state.membershipPlans.find((p) => p.id === params.planId) ?? state.membershipPlans[0];
      const netPrice = plan.isTrial
        ? 0
        : Math.round(plan.basePriceInr * (1 - plan.discountPercent / 100));
      const cgst = Math.round(netPrice * 0.09);
      const sgst = Math.round(netPrice * 0.09);
      const total = netPrice + cgst + sgst;

      const invoice: GstInvoice = {
        id: `inv-${Date.now()}`,
        invoiceNumber: `KM-GST-2026-${Math.floor(1000 + Math.random() * 8999)}`,
        agencyId: params.agencyId,
        agencyName: agency?.name ?? 'Verified Kerala Agency',
        agencyGstin: agency?.gstin ?? '32AAKCM8192K1Z4',
        planName: plan.name,
        paymentGateway: params.gateway,
        paymentRef:
          params.gateway === 'Early-Bird Trial'
            ? `TRIAL-PILOT-${Math.floor(10000 + Math.random() * 89999)}`
            : `${params.gateway === 'Razorpay' ? 'pay_Rzp' : 'cf_Pay'}_${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
        subtotalInr: netPrice,
        cgstInr: cgst,
        sgstInr: sgst,
        totalInr: total,
        issuedAt: new Date().toISOString(),
      };

      writeSecondaryNodeItem('gst_invoices', invoice.id, invoice);

      setState((prev) => {
        const nextAgencies = prev.agencies.map((ag) => {
          if (ag.id !== params.agencyId) return ag;
          const updated: FuneralAgency = {
            ...ag,
            activePlanId: plan.id,
            membershipTier: plan.id,
            trialActive: Boolean(plan.isTrial),
            allowedDistricts:
              params.selectedDistricts.length > 0
                ? params.selectedDistricts.slice(0, plan.maxDistricts)
                : ag.allowedDistricts,
            planExpiresAt: plan.isTrial ? '2027-03-15' : '2027-12-15',
          };
          writeAgencyToRtdb(updated);
          return updated;
        });

        return {
          ...prev,
          gstInvoices: [invoice, ...prev.gstInvoices],
          agencies: nextAgencies,
          auditLogs: appendAudit(prev, {
            actorName: agency?.name ?? 'Agency',
            actorRole: 'agency',
            action: 'MEMBERSHIP_CHECKOUT_GST_ISSUED',
            target: `${invoice.invoiceNumber} (${plan.name})`,
            details: `Completed ${params.gateway} checkout (Total ₹${total.toLocaleString('en-IN')}, incl. 18% GST).`,
          }),
        };
      });

      return invoice;
    };

    const addCustomGeography = (entry: Omit<CustomGeographyEntry, 'id' | 'addedAt'>) => {
      const created: CustomGeographyEntry = {
        ...entry,
        id: `geo-${Date.now()}`,
        addedAt: nowIstLabel(),
      };
      writeSecondaryNodeItem('custom_geography', created.id, created);
      setState((prev) => ({
        ...prev,
        customGeography: [created, ...prev.customGeography],
        auditLogs: appendAudit(prev, {
          actorName: 'Super Admin',
          actorRole: 'super_admin',
          action: 'GEOGRAPHY_MASTER_ADDED',
          target: `${entry.district} / ${entry.taluk}`,
          details: `Added ${entry.localBody} · ${entry.institutionName} to Kerala Geography Registry.`,
        }),
      }));
    };

    const updateNewspaperCommission = (
      newspaper: NewspaperAdRequest['newspaper'],
      commissionPercent: number
    ) => {
      setState((prev) => ({
        ...prev,
        newspaperCommissions: prev.newspaperCommissions.map((c) =>
          c.newspaper === newspaper ? { ...c, commissionPercent } : c
        ),
      }));
    };

    // --- Prompt 3: Site Media & Admin Config ---

    const updateSiteMediaItem = (
      key: string,
      newUrl: string,
      mediaType?: 'image' | 'video',
      caption?: string
    ) => {
      const nowIso = new Date().toISOString();
      setState((prev) => {
        let linkedObId: string | undefined;
        const nextMedia = prev.siteMedia.map((m) => {
          if (m.key !== key) return m;
          linkedObId = m.linkedObituaryId;
          const updated: SiteMediaItem = {
            ...m,
            url: newUrl,
            mediaType: mediaType ?? m.mediaType,
            caption: caption !== undefined ? caption : m.caption,
            updatedAt: nowIso,
          };
          writeSiteMediaToRtdb(updated);
          return updated;
        });

        const nextObs = linkedObId
          ? prev.obituaries.map((ob) => {
              if (ob.id !== linkedObId) return ob;
              const updatedOb = { ...ob, photoUrl: newUrl, posterUrl: newUrl };
              updateObituaryFieldsInRtdb(ob.id, { photo_url: newUrl, poster_url: newUrl });
              return updatedOb;
            })
          : prev.obituaries;

        return {
          ...prev,
          siteMedia: nextMedia,
          obituaries: nextObs,
          auditLogs: appendAudit(prev, {
            actorName: 'Super Admin',
            actorRole: 'super_admin',
            action: 'SITE_MEDIA_REPLACED_CLOUDINARY',
            target: key,
            details: `Updated site media asset via Cloudinary (${newUrl}).`,
          }),
        };
      });
    };

    const addSiteMediaItem = (item: Omit<SiteMediaItem, 'updatedAt'>) => {
      const created: SiteMediaItem = {
        ...item,
        updatedAt: new Date().toISOString(),
      };
      writeSiteMediaToRtdb(created);
      setState((prev) => ({
        ...prev,
        siteMedia: [created, ...prev.siteMedia],
        auditLogs: appendAudit(prev, {
          actorName: 'Super Admin',
          actorRole: 'super_admin',
          action: 'SITE_MEDIA_ADDED',
          target: created.label,
          details: `Added new ${created.mediaType} asset under ${created.sectionTag}.`,
        }),
      }));
    };

    const resetSiteMediaItem = (key: string) => {
      setState((prev) => {
        let linkedObId: string | undefined;
        let restoredUrl = '';
        const nextMedia = prev.siteMedia.map((m) => {
          if (m.key !== key) return m;
          linkedObId = m.linkedObituaryId;
          restoredUrl = m.defaultUrl;
          const updated = { ...m, url: m.defaultUrl, updatedAt: new Date().toISOString() };
          writeSiteMediaToRtdb(updated);
          return updated;
        });

        const nextObs =
          linkedObId && restoredUrl
            ? prev.obituaries.map((ob) => {
                if (ob.id !== linkedObId) return ob;
                updateObituaryFieldsInRtdb(ob.id, { photo_url: restoredUrl, poster_url: restoredUrl });
                return { ...ob, photoUrl: restoredUrl, posterUrl: restoredUrl };
              })
            : prev.obituaries;

        return {
          ...prev,
          siteMedia: nextMedia,
          obituaries: nextObs,
          auditLogs: appendAudit(prev, {
            actorName: 'Super Admin',
            actorRole: 'super_admin',
            action: 'SITE_MEDIA_RESET_DEFAULT',
            target: key,
            details: 'Restored default seeded site media URL.',
          }),
        };
      });
    };

    const updateAdminConfig = (patch: Partial<AdminConfig>) => {
      setState((prev) => {
        const nextCfg: AdminConfig = {
          ...prev.adminConfig,
          ...patch,
          updatedAt: new Date().toISOString(),
        };
        writeAdminConfigToRtdb(nextCfg);
        return {
          ...prev,
          adminConfig: nextCfg,
          auditLogs: appendAudit(prev, {
            actorName: 'Super Admin',
            actorRole: 'super_admin',
            action: 'ADMIN_CONFIG_UPDATED',
            target: 'Platform Master Settings',
            details: 'Updated helpline, membership pricing, or admin credentials in Firebase RTDB.',
          }),
        };
      });
    };

    // Strict public directory rules: ONLY verified & published notices appear publicly
    const publishedObituaries = state.obituaries.filter(
      (ob) => ob.status === 'verified' && ob.verified && ob.isPublished !== false
    );
    const approvedAgencies = state.agencies.filter(
      (ag) => ag.approvalStatus !== 'pending' && ag.approvalStatus !== 'rejected'
    );

    return {
      ...state,
      obituaries: publishedObituaries,
      agencies: approvedAgencies,
      allObituaries: state.obituaries,
      allAgencies: state.agencies,
      t: TRANSLATIONS[state.language],
      firebaseConnected,
      setLanguage,
      getSiteMediaUrl,
      addTribute,
      addAttendance,
      addServiceBooking,
      addNriRequest,
      addNewspaperAd,
      addRemembranceReminder,
      addModerationReport,
      addObituary,
      updateAgencyAvailability,
      loginAsRole,
      loginUserAccount,
      registerUserAccount,
      loginAgencyAccount,
      registerAgencyAccount,
      logout,
      submitVerificationObituary,
      confirmFamilyConsent,
      recordVerificationCall,
      approveAndPublishObituary,
      rejectOrRequestCorrectionObituary,
      unpublishObituary,
      restoreObituary,
      updateObituaryDetails,
      createVerifiedObituaryFromAdmin,
      moderateTribute,
      resolveModerationReport,
      approveAgencyKyc,
      rejectAgencyKyc,
      updateAgencyJurisdiction,
      updateBookingStatus,
      updateMembershipPlan,
      purchaseAgencyPlan,
      addCustomGeography,
      updateNewspaperCommission,
      updateSiteMediaItem,
      addSiteMediaItem,
      resetSiteMediaItem,
      updateAdminConfig,
    };
  }, [state, firebaseConnected]);

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
};

export function usePortal(): PortalContextValue {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used within PortalProvider');
  return ctx;
}
