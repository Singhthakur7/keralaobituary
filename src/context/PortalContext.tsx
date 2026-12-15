import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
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
import { TRANSLATIONS, TranslationBundle } from '../data/translations';

const STORAGE_KEY = 'kerala_obituary_portal_state_v1';

interface PersistedPortalState {
  language: Language;
  obituaries: ObituaryRecord[];
  agencies: FuneralAgency[];
  bookings: ServiceBooking[];
  nriRequests: NriCoordinationRequest[];
  newspaperAds: NewspaperAdRequest[];
  remembranceReminders: RemembranceReminder[];
  moderationReports: ModerationReport[];
  // Prompt 2 state
  currentUser: DemoUser | null;
  membershipPlans: MembershipPlan[];
  gstInvoices: GstInvoice[];
  auditLogs: AuditLogEntry[];
  customGeography: CustomGeographyEntry[];
  newspaperCommissions: NewspaperCommissionConfig[];
}

interface PortalContextValue extends Omit<PersistedPortalState, 'obituaries' | 'agencies'> {
  // Public filtered views (100% locked compatibility with Prompt 1 pages)
  obituaries: ObituaryRecord[];
  agencies: FuneralAgency[];
  // Full unfiltered registries for Admin / Agency / Account / Verification Tracker
  allObituaries: ObituaryRecord[];
  allAgencies: FuneralAgency[];
  t: TranslationBundle;
  setLanguage: (lang: Language) => void;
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
  // Prompt 2 auth & workflows
  loginAsRole: (role: UserRole, customIdentity?: Partial<DemoUser>) => DemoUser;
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
  resolveModerationReport: (
    reportId: string,
    action: 'unpublish' | 'dismiss'
  ) => void;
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

const defaultState: PersistedPortalState = {
  language: 'en',
  obituaries: initialAllObituaries,
  agencies: initialAllAgencies,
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
};

function loadInitialState(): PersistedPortalState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw) as Partial<PersistedPortalState>;

    let mergedObituaries: ObituaryRecord[] =
      Array.isArray(parsed.obituaries) && parsed.obituaries.length >= 8
        ? parsed.obituaries
        : initialAllObituaries;

    // Ensure at least the demo pending verification case exists when upgrading from Prompt 1 localStorage
    const hasAnyPendingSeed = mergedObituaries.some((o) => o.id === 'ob-pend-01');
    if (!hasAnyPendingSeed && !mergedObituaries.some((o) => o.referenceId)) {
      mergedObituaries = [...SEED_PENDING_OBITUARIES, ...mergedObituaries];
    }

    let mergedAgencies: FuneralAgency[] =
      Array.isArray(parsed.agencies) && parsed.agencies.length >= 8
        ? enrichSeedAgencies(parsed.agencies)
        : initialAllAgencies;

    if (!mergedAgencies.some((a) => a.approvalStatus === 'pending') && !mergedAgencies.some((a) => a.id === 'ag-pend-01')) {
      mergedAgencies = [...mergedAgencies, ...SEED_PENDING_AGENCIES];
    }

    return {
      language: parsed.language === 'ml' || parsed.language === 'hi' ? parsed.language : 'en',
      obituaries: mergedObituaries,
      agencies: mergedAgencies,
      bookings: Array.isArray(parsed.bookings) && parsed.bookings.length > 0 ? parsed.bookings : SEED_BOOKINGS,
      nriRequests: Array.isArray(parsed.nriRequests) ? parsed.nriRequests : [],
      newspaperAds: Array.isArray(parsed.newspaperAds) ? parsed.newspaperAds : [],
      remembranceReminders: Array.isArray(parsed.remembranceReminders) ? parsed.remembranceReminders : [],
      moderationReports: Array.isArray(parsed.moderationReports) ? parsed.moderationReports : [],
      currentUser: parsed.currentUser ?? null,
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
    };
  } catch {
    return defaultState;
  }
}

const PortalContext = createContext<PortalContextValue | null>(null);

export const PortalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedPortalState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors if large images/audio are stored
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.lang = state.language;
  }, [state.language]);

  const value = useMemo<PortalContextValue>(() => {
    const appendAudit = (
      prev: PersistedPortalState,
      entry: Omit<AuditLogEntry, 'id' | 'timestamp'>
    ): AuditLogEntry[] => [
      {
        ...entry,
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        timestamp: nowIstLabel(),
      },
      ...prev.auditLogs,
    ];

    const setLanguage = (language: Language) => {
      setState((prev) => ({ ...prev, language }));
    };

    const addTribute = (obituaryId: string, tribute: Omit<TributeEntry, 'id' | 'createdAt'>): TributeEntry => {
      const created: TributeEntry = {
        ...tribute,
        id: `tr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        obituaries: prev.obituaries.map((ob) =>
          ob.id === obituaryId ? { ...ob, tributes: [created, ...ob.tributes] } : ob
        ),
      }));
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
      setState((prev) => ({
        ...prev,
        obituaries: prev.obituaries.map((ob) =>
          ob.id === obituaryId ? { ...ob, attendanceRegister: [created, ...ob.attendanceRegister] } : ob
        ),
      }));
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
      return created;
    };

    const addNewspaperAd = (ad: Omit<NewspaperAdRequest, 'id' | 'createdAt'>): NewspaperAdRequest => {
      const created: NewspaperAdRequest = {
        ...ad,
        id: `AD-${Math.floor(10000 + Math.random() * 90000)}`,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, newspaperAds: [created, ...prev.newspaperAds] }));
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
      return created;
    };

    const addObituary = (obituary: ObituaryRecord) => {
      setState((prev) => ({ ...prev, obituaries: [obituary, ...prev.obituaries] }));
    };

    const updateAgencyAvailability = (agencyId: string, availability: 'Available' | 'Busy') => {
      setState((prev) => {
        const agency = prev.agencies.find((a) => a.id === agencyId);
        return {
          ...prev,
          agencies: prev.agencies.map((ag) =>
            ag.id === agencyId ? { ...ag, availability, lastUpdated: 'Just now' } : ag
          ),
          auditLogs: appendAudit(prev, {
            actorName: agency?.name ?? prev.currentUser?.name ?? 'Agency Coordinator',
            actorRole: 'agency',
            action: 'AGENCY_AVAILABILITY_UPDATED',
            target: agency?.name ?? agencyId,
            details: `Live availability switched to ${availability} (immediately synced to Public Services Directory).`,
          }),
        };
      });
    };

    // --- Prompt 2 Auth & Workflows ---

    const loginAsRole = (role: UserRole, customIdentity?: Partial<DemoUser>): DemoUser => {
      const base = DEMO_USERS[role];
      const user: DemoUser = {
        ...base,
        ...customIdentity,
        role,
      };
      setState((prev) => ({
        ...prev,
        currentUser: user,
        auditLogs: appendAudit(prev, {
          actorName: user.name,
          actorRole: role,
          action: 'ROLE_SESSION_STARTED',
          target: role.toUpperCase(),
          details: `Signed in via Unified Portal (${user.phone}).`,
        }),
      }));
      return user;
    };

    const logout = () => {
      setState((prev) => ({ ...prev, currentUser: null }));
    };

    const submitVerificationObituary = (record: ObituaryRecord): ObituaryRecord => {
      const lockedRecord: ObituaryRecord = {
        ...record,
        verified: false,
        status: 'pending',
        verifiedBy: 'Pending 7-Layer Verification',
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
      return lockedRecord;
    };

    const confirmFamilyConsent = (referenceId: string, approverName: string): boolean => {
      let matched = false;
      setState((prev) => {
        const nextObs = prev.obituaries.map((ob) => {
          if (ob.referenceId === referenceId || ob.verification?.referenceId === referenceId) {
            matched = true;
            return {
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
          }
          return ob;
        });
        if (!matched) return prev;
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
      return matched;
    };

    const recordVerificationCall = (obituaryId: string, verifiedBy: string, notes: string) => {
      setState((prev) => {
        const targetOb = prev.obituaries.find((o) => o.id === obituaryId);
        return {
          ...prev,
          obituaries: prev.obituaries.map((ob) =>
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
          ),
          auditLogs: appendAudit(prev, {
            actorName: prev.currentUser?.name ?? 'Super Admin',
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
        const targetOb = prev.obituaries.find((o) => o.id === obituaryId);
        return {
          ...prev,
          obituaries: prev.obituaries.map((ob) =>
            ob.id === obituaryId
              ? {
                  ...ob,
                  status: 'verified',
                  verified: true,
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
          ),
          auditLogs: appendAudit(prev, {
            actorName: prev.currentUser?.name ?? 'Super Admin',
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
        const targetOb = prev.obituaries.find((o) => o.id === obituaryId);
        return {
          ...prev,
          obituaries: prev.obituaries.map((ob) =>
            ob.id === obituaryId
              ? {
                  ...ob,
                  status: decision,
                  verified: false,
                  verification: ob.verification
                    ? {
                        ...ob.verification,
                        adminDecisionNotes: notes,
                      }
                    : undefined,
                }
              : ob
          ),
          auditLogs: appendAudit(prev, {
            actorName: prev.currentUser?.name ?? 'Super Admin',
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
        const targetOb = prev.obituaries.find((o) => o.id === obituaryId);
        return {
          ...prev,
          obituaries: prev.obituaries.map((ob) =>
            ob.id === obituaryId ? { ...ob, status: 'takedown_requested', verified: false } : ob
          ),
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

    const resolveModerationReport = (reportId: string, action: 'unpublish' | 'dismiss') => {
      setState((prev) => {
        const report = prev.moderationReports.find((r) => r.id === reportId);
        if (!report) return prev;
        const nextObituaries =
          action === 'unpublish'
            ? prev.obituaries.map((ob) =>
                ob.id === report.obituaryId ? { ...ob, status: 'takedown_requested' as const, verified: false } : ob
              )
            : prev.obituaries;

        return {
          ...prev,
          obituaries: nextObituaries,
          moderationReports: prev.moderationReports.map((r) =>
            r.id === reportId
              ? {
                  ...r,
                  status: action === 'unpublish' ? 'Unpublished & Resolved' : 'Dismissed (Verified Safe)',
                  resolvedAt: nowIstLabel(),
                  resolvedBy: prev.currentUser?.name ?? 'Super Admin',
                }
              : r
          ),
          auditLogs: appendAudit(prev, {
            actorName: prev.currentUser?.name ?? 'Super Admin',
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
        const ag = prev.agencies.find((a) => a.id === agencyId);
        return {
          ...prev,
          agencies: prev.agencies.map((item) =>
            item.id === agencyId
              ? {
                  ...item,
                  approvalStatus: 'approved',
                  verified: true,
                  allowedDistricts: allowedDistricts.length > 0 ? allowedDistricts : [item.district],
                  lastUpdated: 'Just now',
                }
              : item
          ),
          auditLogs: appendAudit(prev, {
            actorName: prev.currentUser?.name ?? 'Super Admin',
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
        const ag = prev.agencies.find((a) => a.id === agencyId);
        return {
          ...prev,
          agencies: prev.agencies.map((item) =>
            item.id === agencyId ? { ...item, approvalStatus: 'rejected', verified: false } : item
          ),
          auditLogs: appendAudit(prev, {
            actorName: prev.currentUser?.name ?? 'Super Admin',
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
        const ag = prev.agencies.find((a) => a.id === agencyId);
        return {
          ...prev,
          agencies: prev.agencies.map((item) =>
            item.id === agencyId
              ? {
                  ...item,
                  allowedDistricts: allowedDistricts.length > 0 ? allowedDistricts : [item.district],
                  verified,
                }
              : item
          ),
          auditLogs: appendAudit(prev, {
            actorName: prev.currentUser?.name ?? 'Super Admin',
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
        const bk = prev.bookings.find((b) => b.id === bookingId);
        return {
          ...prev,
          bookings: prev.bookings.map((b) => (b.id === bookingId ? { ...b, status } : b)),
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
      setState((prev) => ({
        ...prev,
        membershipPlans: prev.membershipPlans.map((pl) =>
          pl.id === planId ? { ...pl, basePriceInr, discountPercent } : pl
        ),
        auditLogs: appendAudit(prev, {
          actorName: prev.currentUser?.name ?? 'Super Admin',
          actorRole: 'super_admin',
          action: 'MEMBERSHIP_PLAN_UPDATED',
          target: planId,
          details: `Updated base tariff to ₹${basePriceInr} with ${discountPercent}% discount.`,
        }),
      }));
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

      setState((prev) => ({
        ...prev,
        gstInvoices: [invoice, ...prev.gstInvoices],
        agencies: prev.agencies.map((ag) =>
          ag.id === params.agencyId
            ? {
                ...ag,
                activePlanId: plan.id,
                allowedDistricts:
                  params.selectedDistricts.length > 0
                    ? params.selectedDistricts.slice(0, plan.maxDistricts)
                    : ag.allowedDistricts,
                planExpiresAt: plan.isTrial ? '2027-03-15' : '2027-12-15',
              }
            : ag
        ),
        auditLogs: appendAudit(prev, {
          actorName: agency?.name ?? 'Agency',
          actorRole: 'agency',
          action: 'MEMBERSHIP_CHECKOUT_GST_ISSUED',
          target: `${invoice.invoiceNumber} (${plan.name})`,
          details: `Completed ${params.gateway} checkout (Total ₹${total.toLocaleString('en-IN')}, incl. 18% GST). Districts: ${params.selectedDistricts.join(', ')}.`,
        }),
      }));

      return invoice;
    };

    const addCustomGeography = (entry: Omit<CustomGeographyEntry, 'id' | 'addedAt'>) => {
      const created: CustomGeographyEntry = {
        ...entry,
        id: `geo-${Date.now()}`,
        addedAt: nowIstLabel(),
      };
      setState((prev) => ({
        ...prev,
        customGeography: [created, ...prev.customGeography],
        auditLogs: appendAudit(prev, {
          actorName: prev.currentUser?.name ?? 'Super Admin',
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

    const publishedObituaries = state.obituaries.filter((ob) => ob.status === 'verified');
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
      setLanguage,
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
      logout,
      submitVerificationObituary,
      confirmFamilyConsent,
      recordVerificationCall,
      approveAndPublishObituary,
      rejectOrRequestCorrectionObituary,
      unpublishObituary,
      resolveModerationReport,
      approveAgencyKyc,
      rejectAgencyKyc,
      updateAgencyJurisdiction,
      updateBookingStatus,
      updateMembershipPlan,
      purchaseAgencyPlan,
      addCustomGeography,
      updateNewspaperCommission,
    };
  }, [state]);

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
};

export function usePortal(): PortalContextValue {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used within PortalProvider');
  return ctx;
}
