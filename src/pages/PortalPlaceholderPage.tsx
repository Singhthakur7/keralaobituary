import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { usePortal } from '../context/PortalContext';

interface PortalPlaceholderPageProps {
  routeKey: 'submit-obituary' | 'login' | 'admin' | 'agency' | 'account';
}

const ROUTE_DETAILS: Record<
  PortalPlaceholderPageProps['routeKey'],
  { title: string; subtitle: string; phaseNote: string }
> = {
  'submit-obituary': {
    title: 'Submit an Obituary Notice',
    subtitle:
      'Guided multi-step submission wizard with Parish, Temple, Mahallu, or Family verification and instant QR memorial creation.',
    phaseNote:
      'Connected to the shared Kerala Memorial localStorage store — full multi-step submission wizard and document upload will be activated in Prompt 2.',
  },
  login: {
    title: 'Family, Agency & Verifier Sign In',
    subtitle:
      'Unified OTP and role-based access for grieving families, verified funeral agencies, parish/temple/mahallu verifiers, and district moderators.',
    phaseNote:
      'Role authentication and session routing will be wired in Prompt 2 using the shared PortalContext store.',
  },
  admin: {
    title: 'District Verification & Moderation Console',
    subtitle:
      'Review pending obituary submissions, verify local institutions, process Report Fake flags, and execute immediate Family Takedown requests.',
    phaseNote:
      'Already receiving live moderation reports and submissions from Prompt 1’s shared state store; interactive moderation actions will be wired in Prompt 2.',
  },
  agency: {
    title: 'Funeral Service Agency Dashboard',
    subtitle:
      'Toggle real-time Available / Busy dispatch status, respond to family service bookings, and manage transparent rate cards.',
    phaseNote:
      'Already connected to the shared agency list and incoming Service Bookings store; interactive dispatch management will be wired in Prompt 2.',
  },
  account: {
    title: 'My Family Memorial Account',
    subtitle:
      'Manage published obituaries, download QR plaques, review virtual attendance logs, and manage annual Sradham / Chatham reminders.',
    phaseNote:
      'Connected to your browser’s shared PortalContext store; personalized account management will be wired in Prompt 2.',
  },
};

export const PortalPlaceholderPage: React.FC<PortalPlaceholderPageProps> = ({ routeKey }) => {
  const {
    obituaries,
    agencies,
    bookings,
    nriRequests,
    newspaperAds,
    remembranceReminders,
    moderationReports,
    t,
  } = usePortal();

  const meta = ROUTE_DETAILS[routeKey];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#1E293B]"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>{t.nav.home}</span>
      </Link>

      <section className="bg-white border border-slate-200/90 rounded-2xl p-8 sm:p-10 space-y-6">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#15803D]">
          <ShieldCheck className="w-4 h-4" />
          <span>Shared Portal State Connected · Ready for Prompt 2</span>
        </div>

        <div>
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#1E293B]">
            {meta.title}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
            {meta.subtitle}
          </p>
        </div>

        <p className="p-4 rounded-xl bg-[#FAF9F6] border border-slate-200/80 text-xs sm:text-sm text-slate-700 leading-relaxed">
          {meta.phaseNote}
        </p>

        {/* Live Shared Store Snapshot */}
        <div className="pt-4 border-t border-slate-100">
          <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">
            Live Shared Store Summary
          </h2>
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-lg bg-[#FAF9F6] border border-slate-200/60">
              <dt className="text-xs text-slate-500">Verified Obituaries</dt>
              <dd className="mt-1 font-serif text-3xl font-semibold text-[#1E293B] tabular-nums">
                {obituaries.length}
              </dd>
            </div>
            <div className="p-4 rounded-lg bg-[#FAF9F6] border border-slate-200/60">
              <dt className="text-xs text-slate-500">Verified Agencies</dt>
              <dd className="mt-1 font-serif text-3xl font-semibold text-[#1E293B] tabular-nums">
                {agencies.length}
              </dd>
            </div>
            <div className="p-4 rounded-lg bg-[#FAF9F6] border border-slate-200/60">
              <dt className="text-xs text-slate-500">Service Bookings</dt>
              <dd className="mt-1 font-serif text-3xl font-semibold text-[#1E293B] tabular-nums">
                {bookings.length}
              </dd>
            </div>
            <div className="p-4 rounded-lg bg-[#FAF9F6] border border-slate-200/60">
              <dt className="text-xs text-slate-500">Moderation Reports</dt>
              <dd className="mt-1 font-serif text-3xl font-semibold text-[#1E293B] tabular-nums">
                {moderationReports.length}
              </dd>
            </div>
          </dl>
          <p className="mt-3 text-xs text-slate-500 tabular-nums">
            NRI Requests Logged: {nriRequests.length} · Newspaper Forwards: {newspaperAds.length} · Remembrance Reminders: {remembranceReminders.length}
          </p>
        </div>

        <div className="pt-2 flex flex-wrap gap-3">
          <Link
            to="/obituaries"
            className="px-4 py-2.5 text-xs font-semibold text-white bg-[#1E293B] hover:bg-[#334155] rounded-lg"
          >
            {t.nav.directory}
          </Link>
          <Link
            to="/funeral-services"
            className="px-4 py-2.5 text-xs font-semibold text-[#1E293B] bg-[#FAF9F6] border border-slate-300 hover:border-[#B0893E] rounded-lg"
          >
            {t.nav.services}
          </Link>
          <Link
            to="/nri-emergency"
            className="px-4 py-2.5 text-xs font-semibold text-[#1E293B] bg-[#FAF9F6] border border-slate-300 hover:border-[#B0893E] rounded-lg"
          >
            {t.nav.nriCare}
          </Link>
        </div>
      </section>
    </div>
  );
};
