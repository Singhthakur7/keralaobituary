import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Clock,
  ExternalLink,
  Lock,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { getDistrictName } from '../data/keralaLocations';
import { ObituaryRecord } from '../types/portal';

export const AccountDashboardPage: React.FC = () => {
  const {
    currentUser,
    loginAsRole,
    allObituaries,
    bookings,
    nriRequests,
    newspaperAds,
    remembranceReminders,
    language,
    unpublishObituary,
  } = usePortal();

  const [takedownTarget, setTakedownTarget] = useState<ObituaryRecord | null>(null);
  const [takedownReason, setTakedownReason] = useState('Family privacy preference');
  const [takedownMessage, setTakedownMessage] = useState<string | null>(null);

  // Privacy control toggles
  const [maskPhonePublicly, setMaskPhonePublicly] = useState(true);
  const [requireApprovalForPhotos, setRequireApprovalForPhotos] = useState(true);
  const [whatsappTributeAlerts, setWhatsappTributeAlerts] = useState(true);

  const familyObituaries = useMemo(() => {
    return allObituaries.filter(
      (ob) =>
        ob.id === 'ob-ktm-01' ||
        ob.submittedByUserId === (currentUser?.id || 'usr-family-01') ||
        ob.submittedByRole === 'family' ||
        Boolean(ob.referenceId)
    );
  }, [allObituaries, currentUser]);

  const handleConfirmTakedown = (e: React.FormEvent) => {
    e.preventDefault();
    if (!takedownTarget) return;
    unpublishObituary(
      takedownTarget.id,
      takedownReason.trim() || 'Instant Family Takedown triggered from Family Account',
      currentUser?.name || 'Dr. Kurian Thomas (Family Account)'
    );
    setTakedownMessage(
      `Instant Family Takedown completed for ${takedownTarget.fullName}. It has been immediately removed from the Public Directory and logged to the Audit Trail.`
    );
    setTakedownTarget(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <div className="pb-6 border-b border-slate-200/80 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#8E6D2F]">
            Family & NRI Member Sanctuary
          </p>
          <h1 className="mt-1 font-serif text-3xl sm:text-5xl font-semibold text-[#1E293B]">
            My Family Memorial Account
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Track submitted obituaries, manage bookings and NRI care requests, and exercise Instant Family Takedown privacy control.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {currentUser?.role !== 'family' && (
            <button
              type="button"
              onClick={() => loginAsRole('family')}
              className="px-4 py-2 text-xs font-semibold text-[#1E293B] bg-white border border-slate-300 hover:border-[#B0893E] rounded-lg cursor-pointer"
            >
              Switch to Demo Family Session
            </button>
          )}
          <Link
            to="/submit-obituary"
            className="px-4 py-2 text-xs font-semibold text-white bg-[#1E293B] hover:bg-[#334155] rounded-lg"
          >
            + Submit New Obituary
          </Link>
        </div>
      </div>

      {takedownMessage && (
        <div className="p-4 rounded-xl bg-white border border-[#15803D]/40 text-sm font-medium text-[#15803D]">
          {takedownMessage}
        </div>
      )}

      {/* My Submitted & Managed Obituaries */}
      <section className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1E293B]">
            Submitted & Family-Managed Obituaries
          </h2>
          <span className="text-xs font-semibold text-slate-500 tabular-nums">
            {familyObituaries.length} notices
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {familyObituaries.map((ob) => (
            <div
              key={ob.id}
              className="py-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {ob.status === 'verified' && (
                    <span className="inline-flex items-center gap-1 font-semibold text-[#15803D]">
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      Verified & Published ✓
                    </span>
                  )}
                  {ob.status === 'pending' && (
                    <span className="inline-flex items-center gap-1 font-semibold text-[#8E6D2F]">
                      <Clock className="w-3.5 h-3.5" />
                      Pending Verification (Private)
                    </span>
                  )}
                  {ob.status === 'takedown_requested' && (
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-500">
                      <ShieldAlert className="w-3.5 h-3.5" />
                      Unpublished (Family Takedown)
                    </span>
                  )}
                  {(ob.status === 'correction_requested' || ob.status === 'rejected') && (
                    <span className="font-semibold text-red-700">
                      {ob.status === 'rejected' ? 'Rejected' : 'Correction Requested'}
                    </span>
                  )}
                  {ob.referenceId && (
                    <>
                      <span className="text-slate-300" aria-hidden="true">·</span>
                      <span className="font-mono text-slate-500">{ob.referenceId}</span>
                    </>
                  )}
                </div>

                <h3 className="font-serif text-2xl font-semibold text-[#1E293B]">{ob.fullName}</h3>
                <p className="text-xs text-slate-600">
                  {ob.houseName} · {ob.taluk}, {getDistrictName(ob.district, language)} ·{' '}
                  {ob.institutionName}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {ob.referenceId && (
                  <Link
                    to={`/verification?ref=${ob.referenceId}`}
                    className="px-3.5 py-2 text-xs font-semibold text-[#1E293B] bg-[#FAF9F6] border border-slate-200 hover:border-[#B0893E] rounded-lg"
                  >
                    Track 7 Layers
                  </Link>
                )}

                {ob.status === 'verified' && (
                  <>
                    <Link
                      to={`/obituary/${ob.slug}`}
                      className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-semibold text-[#1E293B] bg-[#FAF9F6] border border-slate-200 hover:border-[#B0893E] rounded-lg"
                    >
                      <span>Open Memorial</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => setTakedownTarget(ob)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 hover:bg-red-100 rounded-lg cursor-pointer"
                    >
                      <ShieldAlert className="w-3.5 h-3.5" />
                      <span>Instant Family Takedown</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Bookings & NRI Requests Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="font-serif text-2xl font-semibold text-[#1E293B]">
              My Service Bookings
            </h2>
            <Link to="/funeral-services" className="text-xs font-semibold text-[#8E6D2F] hover:text-[#1E293B]">
              Book Service →
            </Link>
          </div>

          {bookings.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">No funeral service bookings yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 text-xs">
              {bookings.map((bk) => (
                <div key={bk.id} className="py-3.5 flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-[#1E293B]">{bk.agencyName}</p>
                    <p className="text-slate-500 mt-0.5">
                      Ref {bk.id} · {bk.preferredTime}
                    </p>
                    <p className="text-slate-600 mt-0.5">{bk.address}</p>
                  </div>
                  <span
                    className={`font-semibold shrink-0 ${
                      bk.status === 'Accepted' || bk.status === 'Completed' || bk.status === 'Confirmed'
                        ? 'text-[#15803D]'
                        : bk.status === 'Rejected'
                          ? 'text-red-700'
                          : 'text-[#8E6D2F]'
                    }`}
                  >
                    {bk.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="font-serif text-2xl font-semibold text-[#1E293B]">
              NRI Care & Newspaper Forwards
            </h2>
            <Link to="/nri-emergency" className="text-xs font-semibold text-[#8E6D2F] hover:text-[#1E293B]">
              NRI Desk →
            </Link>
          </div>

          {nriRequests.length === 0 && newspaperAds.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">
              No NRI emergency requests or newspaper forwards logged yet. Requests submitted via the NRI Care page appear here immediately.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 text-xs">
              {nriRequests.map((req) => (
                <div key={req.id} className="py-3">
                  <p className="font-semibold text-[#1E293B]">
                    NRI Desk · {req.id} ({req.country})
                  </p>
                  <p className="text-slate-600 mt-0.5">{req.assistanceNeeded}</p>
                </div>
              ))}
              {newspaperAds.map((ad) => (
                <div key={ad.id} className="py-3 flex justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[#1E293B]">
                      {ad.newspaper} · {ad.edition}
                    </p>
                    <p className="text-slate-500">{ad.deceasedName}</p>
                  </div>
                  <span className="font-semibold text-[#1E293B] tabular-nums">
                    ₹{ad.estimatedTariffInr.toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Account Privacy Controls & Reminders */}
      <section className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <Lock className="w-5 h-5 text-[#B0893E]" />
          <h2 className="font-serif text-2xl font-semibold text-[#1E293B]">
            Family Privacy & Remembrance Controls
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <label className="p-4 rounded-xl bg-[#FAF9F6] border border-slate-200/80 flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={maskPhonePublicly}
              onChange={(e) => setMaskPhonePublicly(e.target.checked)}
              className="accent-[#15803D] mt-0.5"
            />
            <span>
              <strong className="text-[#1E293B] block">Mask Family Phone Numbers</strong>
              Never expose submitter or family mobile numbers on public memorials.
            </span>
          </label>

          <label className="p-4 rounded-xl bg-[#FAF9F6] border border-slate-200/80 flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={requireApprovalForPhotos}
              onChange={(e) => setRequireApprovalForPhotos(e.target.checked)}
              className="accent-[#15803D] mt-0.5"
            />
            <span>
              <strong className="text-[#1E293B] block">Lock Death Proof Strictly Admin-Only</strong>
              Permanent privacy seal ensuring hospital/ward proofs remain hidden.
            </span>
          </label>

          <label className="p-4 rounded-xl bg-[#FAF9F6] border border-slate-200/80 flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={whatsappTributeAlerts}
              onChange={(e) => setWhatsappTributeAlerts(e.target.checked)}
              className="accent-[#15803D] mt-0.5"
            />
            <span>
              <strong className="text-[#1E293B] block">Tribute & Sradham Reminders</strong>
              Active annual reminders scheduled: <strong className="tabular-nums">{remembranceReminders.length}</strong>
            </span>
          </label>
        </div>
      </section>

      {/* Instant Family Takedown Modal */}
      {takedownTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#1E293B]/65 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4 border border-slate-200">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 text-red-700">
                <ShieldCheck className="w-5 h-5" />
                <h3 className="font-serif text-2xl font-semibold text-[#1E293B]">
                  Confirm Instant Family Takedown
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setTakedownTarget(null)}
                className="p-1 text-slate-400 hover:text-[#1E293B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              This will <strong>immediately unpublish</strong> the obituary for{' '}
              <strong>{takedownTarget.fullName}</strong> from the Public 14-District Directory and archive an immutable record in the Super Admin safety log.
            </p>
            <form onSubmit={handleConfirmTakedown} className="space-y-3">
              <input
                type="text"
                required
                value={takedownReason}
                onChange={(e) => setTakedownReason(e.target.value)}
                placeholder="Reason for family takedown"
                className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setTakedownTarget(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg cursor-pointer"
                >
                  Unpublish Immediately
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
