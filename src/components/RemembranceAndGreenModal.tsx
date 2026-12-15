import React, { useState } from 'react';
import { Bell, Leaf, ShieldAlert, X, Download, Check } from 'lucide-react';
import { ObituaryRecord } from '../types/portal';
import { usePortal } from '../context/PortalContext';

interface RemembranceAndCarePanelProps {
  obituary: ObituaryRecord;
}

export const RemembranceAndCarePanel: React.FC<RemembranceAndCarePanelProps> = ({ obituary }) => {
  const { t, addRemembranceReminder, addTribute, addModerationReport } = usePortal();

  // Sradham / Chatham Reminder state
  const [remName, setRemName] = useState('');
  const [remPhone, setRemPhone] = useState('');
  const [remChannel, setRemChannel] = useState<'WhatsApp' | 'SMS'>('WhatsApp');
  const [remCycle, setRemCycle] = useState<'Annual (Sradham / Chatham)' | '41st Day / Month Mind' | 'Both'>(
    'Annual (Sradham / Chatham)'
  );
  const [remSavedId, setRemSavedId] = useState<string | null>(null);

  // Green Memorial Modal state
  const [greenOpen, setGreenOpen] = useState(false);
  const [greenType, setGreenType] = useState<'tree' | 'annadanam'>('tree');
  const [donorName, setDonorName] = useState('');
  const [donorLocation, setDonorLocation] = useState('');
  const [issuedCert, setIssuedCert] = useState<{
    id: string;
    donor: string;
    location: string;
    type: 'tree' | 'annadanam';
    date: string;
  } | null>(null);

  // Moderation Modal state (Report Fake / Family Takedown)
  const [modMode, setModMode] = useState<'report_fake' | 'family_takedown' | null>(null);
  const [modName, setModName] = useState('');
  const [modPhone, setModPhone] = useState('');
  const [modRelation, setModRelation] = useState('');
  const [modReason, setModReason] = useState('');
  const [modReceiptId, setModReceiptId] = useState<string | null>(null);

  const handleSaveReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!remName.trim() || !remPhone.trim()) return;
    const saved = addRemembranceReminder({
      obituaryId: obituary.id,
      obituaryName: obituary.fullName,
      subscriberName: remName.trim(),
      phone: remPhone.trim(),
      channel: remChannel,
      cycle: remCycle,
    });
    setRemSavedId(saved.id);
    setRemName('');
    setRemPhone('');
  };

  const handleIssueGreenMemorial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!donorName.trim()) return;
    const certId = `KM-${greenType === 'tree' ? 'TREE' : 'ANNA'}-${Math.floor(10000 + Math.random() * 90000)}`;
    const dateStr = new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
    addTribute(obituary.id, {
      authorName: donorName.trim(),
      authorLocation: donorLocation.trim() || 'Kerala',
      relationship: greenType === 'tree' ? 'Green Memorial' : 'Annadanam Sponsor',
      message:
        greenType === 'tree'
          ? `Dedicated a native Kerala memorial sapling in loving memory of ${obituary.fullName}.`
          : `Sponsored a charitable Annadanam meal in loving memory of ${obituary.fullName}.`,
      type: 'green_memorial',
      greenMemorialType: greenType,
      certificateId: certId,
    });
    setIssuedCert({
      id: certId,
      donor: donorName.trim(),
      location: donorLocation.trim() || 'Kerala',
      type: greenType,
      date: dateStr,
    });
  };

  const handleDownloadCertificate = () => {
    if (!issuedCert) return;
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 840;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FAF9F6';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 8;
    ctx.strokeRect(32, 32, canvas.width - 64, canvas.height - 64);
    ctx.strokeStyle = '#B0893E';
    ctx.lineWidth = 2;
    ctx.strokeRect(52, 52, canvas.width - 104, canvas.height - 104);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#15803D';
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      issuedCert.type === 'tree'
        ? 'CERTIFICATE OF LIVING MEMORIAL TREE PLANTATION'
        : 'CERTIFICATE OF ANNADANAM CHARITABLE TRIBUTE',
      canvas.width / 2,
      145
    );

    ctx.fillStyle = '#1E293B';
    ctx.font = '600 52px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('In Cherished Memory Of', canvas.width / 2, 235);

    ctx.fillStyle = '#8E6D2F';
    ctx.font = '600 58px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(obituary.fullName, canvas.width / 2, 320);

    ctx.fillStyle = '#475569';
    ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`${obituary.houseName} · ${obituary.taluk}, Kerala`, canvas.width / 2, 370);

    ctx.fillStyle = '#1E293B';
    ctx.font = '400 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      issuedCert.type === 'tree'
        ? 'A native sapling has been pledged to be planted in Kerala in enduring remembrance.'
        : 'A community Annadanam meal has been sponsored in quiet gratitude and remembrance.',
      canvas.width / 2,
      465
    );

    ctx.fillStyle = '#1E293B';
    ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Dedicated by ${issuedCert.donor} (${issuedCert.location})`, canvas.width / 2, 555);

    ctx.fillStyle = '#475569';
    ctx.font = '400 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Date: ${issuedCert.date}  ·  Certificate Reference: ${issuedCert.id}`, canvas.width / 2, 650);

    ctx.fillStyle = '#8E6D2F';
    ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Kerala Obituary & Funeral Services Portal · Green Memorial Initiative', canvas.width / 2, 740);

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `memorial-certificate-${issuedCert.id}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleSubmitModeration = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modMode || !modName.trim() || !modPhone.trim() || !modReason.trim()) return;
    const saved = addModerationReport({
      obituaryId: obituary.id,
      obituaryName: obituary.fullName,
      reportType: modMode,
      reporterName: modName.trim(),
      reporterPhone: modPhone.trim(),
      relationshipOrRole: modRelation.trim() || 'Family / Community Member',
      reason: modReason.trim(),
    });
    setModReceiptId(saved.id);
    setModName('');
    setModPhone('');
    setModRelation('');
    setModReason('');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Annual Remembrance (Sradham / Chatham) Reminder Opt-in */}
        <section className="bg-white border border-slate-200/90 rounded-xl p-6 space-y-4">
          <div className="flex items-start gap-3">
            <Bell className="w-5 h-5 text-[#B0893E] mt-1 shrink-0" />
            <div>
              <h3 className="font-serif text-2xl font-semibold text-[#1E293B]">
                {t.profile.remembranceTitle}
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                {t.profile.remembranceSubtitle} (Annual date: {obituary.remembranceDate})
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveReminder} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={remName}
                onChange={(e) => setRemName(e.target.value)}
                placeholder={t.profile.yourName}
                className="px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
              />
              <input
                type="tel"
                required
                value={remPhone}
                onChange={(e) => setRemPhone(e.target.value)}
                placeholder="+91 98470 00000"
                className="px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={remChannel}
                onChange={(e) => setRemChannel(e.target.value as 'WhatsApp' | 'SMS')}
                className="px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
              >
                <option value="WhatsApp">WhatsApp Reminder</option>
                <option value="SMS">SMS Reminder</option>
              </select>
              <select
                value={remCycle}
                onChange={(e) =>
                  setRemCycle(
                    e.target.value as 'Annual (Sradham / Chatham)' | '41st Day / Month Mind' | 'Both'
                  )
                }
                className="px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
              >
                <option value="Annual (Sradham / Chatham)">Annual (Sradham / Chatham)</option>
                <option value="41st Day / Month Mind">41st Day / Month Mind</option>
                <option value="Both">Both 41st Day & Annual</option>
              </select>
            </div>

            <button
              type="submit"
              className="px-4 py-2.5 text-xs font-semibold text-white bg-[#1E293B] hover:bg-[#334155] rounded-lg transition-colors cursor-pointer"
            >
              {t.profile.subscribeReminder}
            </button>

            {remSavedId && (
              <p className="text-xs font-medium text-[#15803D] flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5" />
                <span>
                  {t.profile.reminderSaved} ({remSavedId})
                </span>
              </p>
            )}
          </form>
        </section>

        {/* Green Memorials & Charitable Tributes */}
        <section className="bg-white border border-slate-200/90 rounded-xl p-6 flex flex-col justify-between space-y-5">
          <div className="flex items-start gap-3">
            <Leaf className="w-5 h-5 text-[#15803D] mt-1 shrink-0" />
            <div>
              <h3 className="font-serif text-2xl font-semibold text-[#1E293B]">
                {t.profile.greenMemorialTitle}
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                {t.profile.greenMemorialSubtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                setGreenType('tree');
                setIssuedCert(null);
                setGreenOpen(true);
              }}
              className="px-4 py-2.5 text-xs font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors cursor-pointer"
            >
              {t.profile.plantTree}
            </button>
            <button
              type="button"
              onClick={() => {
                setGreenType('annadanam');
                setIssuedCert(null);
                setGreenOpen(true);
              }}
              className="px-4 py-2.5 text-xs font-semibold text-[#1E293B] bg-[#FAF9F6] border border-slate-300 hover:border-[#B0893E] rounded-lg transition-colors cursor-pointer"
            >
              {t.profile.sponsorAnnadanam}
            </button>
          </div>
        </section>
      </div>

      {/* Verification Safety & Family Takedown Controls */}
      <div className="bg-[#FAF9F6] border border-slate-200/90 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 text-xs text-slate-600">
          <ShieldAlert className="w-4 h-4 text-[#B0893E] shrink-0" />
          <span>
            Immediate verification & privacy safeguard — family members may request edits or removal at any time.
          </span>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              setModReceiptId(null);
              setModMode('report_fake');
            }}
            className="text-xs font-semibold text-slate-700 hover:text-red-700 underline underline-offset-4 cursor-pointer"
          >
            {t.profile.reportFake}
          </button>
          <span className="text-slate-300" aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => {
              setModReceiptId(null);
              setModMode('family_takedown');
            }}
            className="text-xs font-semibold text-slate-700 hover:text-[#1E293B] underline underline-offset-4 cursor-pointer"
          >
            {t.profile.familyTakedown}
          </button>
        </div>
      </div>

      {/* Green Memorial Modal with Certificate Preview */}
      {greenOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#1E293B]/60 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-xl max-w-xl w-full p-6 sm:p-7 space-y-5 border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h4 className="font-serif text-2xl font-semibold text-[#1E293B]">
                {greenType === 'tree' ? t.profile.plantTree : t.profile.sponsorAnnadanam}
              </h4>
              <button
                type="button"
                onClick={() => setGreenOpen(false)}
                aria-label={t.common.close}
                className="p-1.5 text-slate-500 hover:text-[#1E293B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!issuedCert ? (
              <form onSubmit={handleIssueGreenMemorial} className="space-y-4">
                <p className="text-sm text-slate-600">
                  Dedicated in loving memory of <strong>{obituary.fullName}</strong> ({obituary.houseName}).
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setGreenType('tree')}
                    className={`flex-1 py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
                      greenType === 'tree'
                        ? 'bg-[#15803D] text-white border-[#15803D]'
                        : 'bg-[#FAF9F6] text-slate-700 border-slate-200'
                    }`}
                  >
                    {t.profile.plantTree} (₹500 pledge)
                  </button>
                  <button
                    type="button"
                    onClick={() => setGreenType('annadanam')}
                    className={`flex-1 py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
                      greenType === 'annadanam'
                        ? 'bg-[#15803D] text-white border-[#15803D]'
                        : 'bg-[#FAF9F6] text-slate-700 border-slate-200'
                    }`}
                  >
                    {t.profile.sponsorAnnadanam} (₹1,500 pledge)
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t.profile.yourName} *
                  </label>
                  <input
                    type="text"
                    required
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    placeholder="e.g., Thomas & Family"
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t.profile.yourLocation}
                  </label>
                  <input
                    type="text"
                    value={donorLocation}
                    onChange={(e) => setDonorLocation(e.target.value)}
                    placeholder="Kottayam / Doha / London"
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setGreenOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-[#1E293B] cursor-pointer"
                  >
                    {t.common.cancel}
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-semibold text-white bg-[#1E293B] hover:bg-[#334155] rounded-lg cursor-pointer"
                  >
                    {t.profile.issueCertificate}
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="bg-[#FAF9F6] border-2 border-[#1E293B] p-1.5 rounded-lg">
                  <div className="border border-[#B0893E] p-6 text-center space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-widest text-[#15803D]">
                      {issuedCert.type === 'tree'
                        ? 'Living Memorial Tree Certificate'
                        : 'Annadanam Tribute Certificate'}
                    </p>
                    <p className="font-serif text-2xl font-semibold text-[#1E293B]">
                      {obituary.fullName}
                    </p>
                    <p className="text-xs text-[#8E6D2F]">{obituary.houseName}</p>
                    <p className="pt-2 text-xs text-slate-600">
                      Dedicated by <strong>{issuedCert.donor}</strong> ({issuedCert.location})
                    </p>
                    <p className="text-[11px] text-slate-500 tabular-nums">
                      {issuedCert.date} · Ref: {issuedCert.id}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap justify-between gap-3">
                  <button
                    type="button"
                    onClick={handleDownloadCertificate}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#1E293B] hover:bg-[#334155] rounded-lg cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>{t.profile.downloadCertificate}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setGreenOpen(false)}
                    className="px-4 py-2.5 text-xs font-semibold text-slate-600 border border-slate-200 rounded-lg cursor-pointer"
                  >
                    {t.common.close}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Report Fake / Family Takedown Modal */}
      {modMode && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#1E293B]/60 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-xl max-w-lg w-full p-6 space-y-4 border border-slate-200">
            <div className="flex items-center justify-between">
              <h4 className="font-serif text-2xl font-semibold text-[#1E293B]">
                {modMode === 'report_fake' ? t.profile.reportFake : t.profile.familyTakedown}
              </h4>
              <button
                type="button"
                onClick={() => setModMode(null)}
                aria-label={t.common.close}
                className="p-1.5 text-slate-500 hover:text-[#1E293B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {modReceiptId ? (
              <div className="space-y-4 py-2">
                <p className="text-sm text-[#15803D] font-medium">
                  {t.profile.moderationLogged}
                </p>
                <p className="text-xs text-slate-600">
                  Reference ID: <strong className="tabular-nums">{modReceiptId}</strong> (Logged to the shared portal review queue).
                </p>
                <button
                  type="button"
                  onClick={() => setModMode(null)}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#1E293B] rounded-lg cursor-pointer"
                >
                  {t.common.close}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitModeration} className="space-y-3">
                <p className="text-xs text-slate-600">
                  Notice: <strong>{obituary.fullName}</strong> ({obituary.houseName})
                </p>
                <input
                  type="text"
                  required
                  value={modName}
                  onChange={(e) => setModName(e.target.value)}
                  placeholder="Your Full Name *"
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
                <input
                  type="tel"
                  required
                  value={modPhone}
                  onChange={(e) => setModPhone(e.target.value)}
                  placeholder="Phone / WhatsApp for Verification *"
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
                <input
                  type="text"
                  value={modRelation}
                  onChange={(e) => setModRelation(e.target.value)}
                  placeholder="Relationship or Parish/Committee Role"
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
                <textarea
                  rows={3}
                  required
                  value={modReason}
                  onChange={(e) => setModReason(e.target.value)}
                  placeholder="Please provide brief details so our verification desk can act promptly *"
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setModMode(null)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
                  >
                    {t.common.cancel}
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#1E293B] rounded-lg cursor-pointer"
                  >
                    {t.common.submit}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
