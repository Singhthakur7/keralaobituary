import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, ShieldCheck } from 'lucide-react';
import { usePortal } from '../context/PortalContext';

export const FamilyConsentPage: React.FC = () => {
  const { refId } = useParams<{ refId: string }>();
  const { allObituaries, confirmFamilyConsent } = usePortal();

  const record = allObituaries.find(
    (o) => o.referenceId === refId || o.verification?.referenceId === refId
  );

  const [approverName, setApproverName] = useState(
    record?.verification?.familyConsentContactName || ''
  );
  const [confirmed, setConfirmed] = useState(
    record?.verification?.familyConsentStatus === 'Approved'
  );

  if (!record || !record.verification) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-serif text-3xl font-semibold text-[#1E293B]">
          Consent Link Expired or Invalid
        </h1>
        <Link
          to="/verification"
          className="inline-block px-4 py-2.5 text-xs font-semibold text-white bg-[#1E293B] rounded-lg"
        >
          Go to Verification Tracker
        </Link>
      </div>
    );
  }

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!refId || !approverName.trim()) return;
    const ok = confirmFamilyConsent(refId, approverName.trim());
    if (ok) setConfirmed(true);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="bg-white border border-slate-200/90 rounded-2xl p-7 sm:p-10 space-y-6">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#8E6D2F] uppercase tracking-wider">
          <ShieldCheck className="w-4 h-4" />
          <span>Layer 4 · One-Time Family Consent Confirmation</span>
        </div>

        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#1E293B]">
            Confirm Obituary Notice Consent
          </h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            A family member ({record.verification.submitterName}, {record.verification.submitterRelation}) has submitted an obituary notice for <strong>{record.fullName}</strong> ({record.houseName}, {record.taluk}).
          </p>
        </div>

        <dl className="p-4 rounded-xl bg-[#FAF9F6] border border-slate-200/70 space-y-2 text-xs">
          <div className="flex justify-between gap-2">
            <dt className="text-slate-500">Reference ID</dt>
            <dd className="font-mono font-semibold text-[#1E293B]">{record.referenceId}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-slate-500">Institution</dt>
            <dd className="font-medium text-[#1E293B] text-right">{record.institutionName}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-slate-500">Final Rites</dt>
            <dd className="font-medium text-[#1E293B] text-right">
              {record.finalRites.dateLabel} · {record.finalRites.timeLabel}
            </dd>
          </div>
        </dl>

        {confirmed ? (
          <div className="p-5 rounded-xl bg-[#FAF9F6] border border-[#15803D]/50 space-y-3">
            <p className="text-sm font-semibold text-[#15803D] flex items-center gap-2">
              <Check className="w-4 h-4" />
              <span>Layer 4 Family Consent Recorded Successfully</span>
            </p>
            <p className="text-xs text-slate-600">
              The notice is now ready for final Super Admin verification call & publication.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to={`/verification?ref=${record.referenceId}`}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#1E293B] rounded-lg"
              >
                View 7-Layer Tracker
              </Link>
              <Link
                to="/login"
                className="px-4 py-2 text-xs font-semibold text-[#1E293B] border border-slate-300 rounded-lg"
              >
                Proceed to Super Admin Review
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleConfirm} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Your Full Name & Relationship (Spouse / Son / Daughter) *
              </label>
              <input
                type="text"
                required
                value={approverName}
                onChange={(e) => setApproverName(e.target.value)}
                placeholder="e.g., Smt. Annamma Kurian (Spouse)"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg cursor-pointer"
            >
              I Confirm & Authorize Publication Upon Admin Verification
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
