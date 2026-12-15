import React, { useState } from 'react';
import { Lock, Video, Users, Check, Compass } from 'lucide-react';
import { ObituaryRecord } from '../types/portal';
import { usePortal } from '../context/PortalContext';

interface LiveStreamAndAttendanceProps {
  obituary: ObituaryRecord;
}

export const LiveStreamAndAttendance: React.FC<LiveStreamAndAttendanceProps> = ({ obituary }) => {
  const { t, addAttendance } = usePortal();

  const [unlocked, setUnlocked] = useState(!obituary.liveStream.isPrivate);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [passError, setPassError] = useState(false);
  const [activeCamera, setActiveCamera] = useState(0);
  const [panOffset, setPanOffset] = useState(50);

  // Virtual Attendance Register form
  const [attName, setAttName] = useState('');
  const [attLocation, setAttLocation] = useState('');
  const [attRelation, setAttRelation] = useState('');
  const [attSaved, setAttSaved] = useState(false);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcodeInput.trim() === (obituary.liveStream.accessCode || '1951')) {
      setUnlocked(true);
      setPassError(false);
    } else {
      setPassError(true);
    }
  };

  const handleAttendanceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!attName.trim() || !attLocation.trim()) return;
    addAttendance(obituary.id, {
      name: attName.trim(),
      location: attLocation.trim(),
      relation: attRelation.trim() || 'Well-wisher',
    });
    setAttName('');
    setAttLocation('');
    setAttRelation('');
    setAttSaved(true);
    setTimeout(() => setAttSaved(false), 4000);
  };

  const currentCameraLabel =
    obituary.liveStream.cameraAngles[activeCamera] || 'Main Sanctuary Camera';
  const is360Angle = currentCameraLabel.includes('360');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Live Stream Stage */}
      <section className="lg:col-span-7 bg-white border border-slate-200/90 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-serif text-2xl font-semibold text-[#1E293B]">
              {t.profile.liveTitle}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {obituary.liveStream.rtmpStreamTitle} · {obituary.liveStream.scheduledTime}
            </p>
          </div>
        </div>

        {/* Camera Angle Selector */}
        {obituary.liveStream.cameraAngles.length > 1 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 mr-1">
              {t.profile.cameraAngle}:
            </span>
            {obituary.liveStream.cameraAngles.map((cam, idx) => (
              <button
                key={cam}
                type="button"
                onClick={() => setActiveCamera(idx)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  activeCamera === idx
                    ? 'bg-[#1E293B] text-white border-[#1E293B]'
                    : 'bg-[#FAF9F6] text-slate-700 border-slate-200 hover:border-[#B0893E]'
                }`}
              >
                {cam}
              </button>
            ))}
          </div>
        )}

        {/* Stream Viewport */}
        {!unlocked ? (
          <div className="bg-[#FAF9F6] border border-slate-200 rounded-xl p-8 text-center space-y-4">
            <Lock className="w-8 h-8 text-[#B0893E] mx-auto" />
            <div>
              <h4 className="font-serif text-xl font-semibold text-[#1E293B]">
                {t.profile.privateStreamGate}
              </h4>
              <p className="mt-1 text-xs text-slate-600 max-w-md mx-auto">
                This family has enabled a private encrypted RTMP memorial broadcast. Enter the family access code to join quietly.
                {obituary.liveStream.accessCode && (
                  <span className="block mt-1 text-[#8E6D2F]">
                    Pilot Demo Access Code: <strong className="tabular-nums">{obituary.liveStream.accessCode}</strong>
                  </span>
                )}
              </p>
            </div>
            <form onSubmit={handleUnlock} className="max-w-xs mx-auto flex gap-2">
              <input
                type="password"
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                placeholder={t.profile.enterPasscode}
                className="flex-1 px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              />
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-[#1E293B] hover:bg-[#334155] rounded-lg cursor-pointer whitespace-nowrap"
              >
                {t.profile.unlockStream}
              </button>
            </form>
            {passError && <p className="text-xs text-red-700">{t.profile.wrongPasscode}</p>}
          </div>
        ) : is360Angle ? (
          <div className="space-y-3">
            <div className="relative aspect-video rounded-xl overflow-hidden bg-[#1E293B] border border-slate-200">
              <img
                src="/src/assets/images/kerala_serene_hero_1797346725189.jpg"
                alt="360 degree panoramic courtyard memorial view"
                referrerPolicy="no-referrer"
                style={{ objectPosition: `${panOffset}% 50%` }}
                className="w-full h-full object-cover opacity-80 transition-all duration-150"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1E293B]/80 via-transparent to-[#1E293B]/40 flex flex-col justify-between p-4">
                <div className="flex items-center justify-between text-xs text-white">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Compass className="w-4 h-4 text-[#E5C88B]" />
                    360° Courtyard Pan View · {currentCameraLabel}
                  </span>
                  <span className="tabular-nums text-slate-200">{Math.round(panOffset * 3.6)}°</span>
                </div>
                <p className="text-xs text-slate-200">
                  Drag the horizontal angle slider below to pan across the courtyard viewing space.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-500">0°</span>
              <input
                type="range"
                min={0}
                max={100}
                value={panOffset}
                onChange={(e) => setPanOffset(Number(e.target.value))}
                aria-label="Pan 360 degree camera angle"
                className="flex-1 accent-[#B0893E]"
              />
              <span className="text-xs text-slate-500">360°</span>
            </div>
          </div>
        ) : obituary.liveStream.youtubeEmbedUrl ? (
          <div className="aspect-video rounded-xl overflow-hidden bg-[#1E293B] border border-slate-200">
            <iframe
              title={`Live Memorial Service for ${obituary.fullName}`}
              src={obituary.liveStream.youtubeEmbedUrl}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : (
          <div className="aspect-video rounded-xl bg-[#1E293B] text-white flex flex-col items-center justify-center p-6 text-center space-y-2">
            <Video className="w-8 h-8 text-[#E5C88B]" />
            <p className="font-serif text-xl">{obituary.liveStream.rtmpStreamTitle}</p>
            <p className="text-xs text-slate-300">
              Private RTMP feed unlocked · Active Camera: {currentCameraLabel}
            </p>
          </div>
        )}
      </section>

      {/* Virtual Attendance Register */}
      <section className="lg:col-span-5 bg-white border border-slate-200/90 rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 className="font-serif text-2xl font-semibold text-[#1E293B] flex items-center gap-2">
            <Users className="w-5 h-5 text-[#B0893E]" />
            <span>{t.profile.virtualAttendanceTitle}</span>
          </h3>
          <span className="text-xs font-semibold text-slate-600 tabular-nums">
            {obituary.attendanceRegister.length}
          </span>
        </div>

        <form onSubmit={handleAttendanceSubmit} className="space-y-3">
          <div>
            <label htmlFor="att-name" className="block text-xs font-semibold text-slate-600 mb-1">
              {t.profile.yourName} *
            </label>
            <input
              id="att-name"
              type="text"
              required
              value={attName}
              onChange={(e) => setAttName(e.target.value)}
              placeholder="e.g., Sunny & Mini Thomas"
              className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg focus:bg-white focus:border-[#B0893E]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="att-loc" className="block text-xs font-semibold text-slate-600 mb-1">
                Location *
              </label>
              <input
                id="att-loc"
                type="text"
                required
                value={attLocation}
                onChange={(e) => setAttLocation(e.target.value)}
                placeholder="Dubai / UK / USA"
                className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg focus:bg-white focus:border-[#B0893E]"
              />
            </div>
            <div>
              <label htmlFor="att-rel" className="block text-xs font-semibold text-slate-600 mb-1">
                {t.profile.relationshipLabel}
              </label>
              <input
                id="att-rel"
                type="text"
                value={attRelation}
                onChange={(e) => setAttRelation(e.target.value)}
                placeholder="Family / Friend"
                className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg focus:bg-white focus:border-[#B0893E]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 text-sm font-semibold text-white bg-[#1E293B] hover:bg-[#334155] rounded-lg transition-colors cursor-pointer"
          >
            {t.profile.markAttendance}
          </button>

          {attSaved && (
            <p className="text-xs font-medium text-[#15803D] flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5" />
              <span>{t.profile.attendanceRecorded}</span>
            </p>
          )}
        </form>

        <div className="pt-2 border-t border-slate-100 max-h-72 overflow-y-auto divide-y divide-slate-100">
          {obituary.attendanceRegister.length === 0 ? (
            <p className="py-4 text-xs text-slate-500 text-center">
              Sign the register to let the family know you joined in spirit from anywhere in the world.
            </p>
          ) : (
            obituary.attendanceRegister.map((entry) => (
              <div key={entry.id} className="py-3 flex items-start justify-between gap-2 text-xs">
                <div>
                  <p className="font-semibold text-[#1E293B]">{entry.name}</p>
                  <p className="text-slate-500">
                    {entry.location} · {entry.relation}
                  </p>
                </div>
                <span className="text-slate-400 tabular-nums shrink-0">{entry.timestamp}</span>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};
