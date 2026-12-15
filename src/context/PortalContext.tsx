import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  AttendanceEntry,
  FuneralAgency,
  Language,
  ModerationReport,
  NewspaperAdRequest,
  NriCoordinationRequest,
  ObituaryRecord,
  RemembranceReminder,
  ServiceBooking,
  TributeEntry,
} from '../types/portal';
import { SEED_AGENCIES, SEED_OBITUARIES } from '../data/seedData';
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
}

interface PortalContextValue extends PersistedPortalState {
  t: TranslationBundle;
  setLanguage: (lang: Language) => void;
  addTribute: (obituaryId: string, tribute: Omit<TributeEntry, 'id' | 'createdAt'>) => TributeEntry;
  addAttendance: (obituaryId: string, entry: Omit<AttendanceEntry, 'id' | 'timestamp'>) => AttendanceEntry;
  addServiceBooking: (booking: Omit<ServiceBooking, 'id' | 'createdAt' | 'status'>) => ServiceBooking;
  addNriRequest: (req: Omit<NriCoordinationRequest, 'id' | 'createdAt'>) => NriCoordinationRequest;
  addNewspaperAd: (ad: Omit<NewspaperAdRequest, 'id' | 'createdAt'>) => NewspaperAdRequest;
  addRemembranceReminder: (rem: Omit<RemembranceReminder, 'id' | 'createdAt'>) => RemembranceReminder;
  addModerationReport: (rep: Omit<ModerationReport, 'id' | 'createdAt' | 'status'>) => ModerationReport;
  addObituary: (obituary: ObituaryRecord) => void;
  updateAgencyAvailability: (agencyId: string, availability: 'Available' | 'Busy') => void;
}

const defaultState: PersistedPortalState = {
  language: 'en',
  obituaries: SEED_OBITUARIES,
  agencies: SEED_AGENCIES,
  bookings: [],
  nriRequests: [],
  newspaperAds: [],
  remembranceReminders: [],
  moderationReports: [],
};

function loadInitialState(): PersistedPortalState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw) as Partial<PersistedPortalState>;
    return {
      language: parsed.language === 'ml' || parsed.language === 'hi' ? parsed.language : 'en',
      obituaries: Array.isArray(parsed.obituaries) && parsed.obituaries.length >= 8 ? parsed.obituaries : SEED_OBITUARIES,
      agencies: Array.isArray(parsed.agencies) && parsed.agencies.length >= 8 ? parsed.agencies : SEED_AGENCIES,
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
      nriRequests: Array.isArray(parsed.nriRequests) ? parsed.nriRequests : [],
      newspaperAds: Array.isArray(parsed.newspaperAds) ? parsed.newspaperAds : [],
      remembranceReminders: Array.isArray(parsed.remembranceReminders) ? parsed.remembranceReminders : [],
      moderationReports: Array.isArray(parsed.moderationReports) ? parsed.moderationReports : [],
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
      // Ignore storage quota warnings if large audio notes exceed quota
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.lang = state.language;
  }, [state.language]);

  const value = useMemo<PortalContextValue>(() => {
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
        status: 'Confirmed',
      };
      setState((prev) => ({ ...prev, bookings: [created, ...prev.bookings] }));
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
      }));
      return created;
    };

    const addObituary = (obituary: ObituaryRecord) => {
      setState((prev) => ({ ...prev, obituaries: [obituary, ...prev.obituaries] }));
    };

    const updateAgencyAvailability = (agencyId: string, availability: 'Available' | 'Busy') => {
      setState((prev) => ({
        ...prev,
        agencies: prev.agencies.map((ag) =>
          ag.id === agencyId ? { ...ag, availability, lastUpdated: 'Just now' } : ag
        ),
      }));
    };

    return {
      ...state,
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
    };
  }, [state]);

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
};

export function usePortal(): PortalContextValue {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used within PortalProvider');
  return ctx;
}
