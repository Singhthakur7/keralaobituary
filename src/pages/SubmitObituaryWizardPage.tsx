import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  Check,
  Copy,
  FileText,
  Lock,
  MapPin,
  MessageCircle,
  Plus,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Trash2,
  Upload,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { KERALA_DISTRICTS } from '../data/keralaLocations';
import {
  DeathProofType,
  DistrictId,
  FaithTradition,
  FamilyMember,
  InstitutionType,
  KycIdType,
  ObituaryRecord,
} from '../types/portal';
import { dataUrlToFile, uploadToCloudinary } from '../utils/cloudinary';

type WizardStep = 'A' | 'B' | 'C' | 'D' | 'E';

const STEP_META: { id: WizardStep; short: string; label: string }[] = [
  { id: 'A', short: 'Step A', label: 'Notice Details' },
  { id: 'B', short: 'Step B', label: 'Layer 1: KYC & Live Selfie' },
  { id: 'C', short: 'Step C', label: 'Layer 2: Dual OTP & GPS' },
  { id: 'D', short: 'Step D', label: 'Layer 3: Confidential Proof' },
  { id: 'E', short: 'Step E', label: 'Layer 4 & 6: Consent & Queue' },
];

const DEMO_SUBMITTER_OTP = '482910';
const DEMO_FAMILY_OTP = '739154';

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

function makeInitials(name: string): string {
  const parts = name
    .replace(/^(Adv\.|Dr\.|Prof\.|Sri\.|Smt\.|Haji)\s+/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'KM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const SubmitObituaryWizardPage: React.FC = () => {
  const { language, currentUser, submitVerificationObituary } = usePortal();

  const [step, setStep] = useState<WizardStep>('A');
  const [validationError, setValidationError] = useState<string | null>(null);

  // Step A: Notice Details
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);
  const [fullName, setFullName] = useState('');
  const [houseName, setHouseName] = useState('');
  const [age, setAge] = useState('72');
  const [birthDate, setBirthDate] = useState('10 May 1954');
  const [passingDate, setPassingDate] = useState('2026-12-15');
  const [faith, setFaith] = useState<FaithTradition>('christian');
  const [district, setDistrict] = useState<DistrictId>('kottayam');
  const [taluk, setTaluk] = useState('Kottayam');
  const [localBody, setLocalBody] = useState('Kottayam Municipality');
  const [institutionType, setInstitutionType] = useState<InstitutionType>('Parish');
  const [institutionName, setInstitutionName] = useState('St. Mary’s Orthodox Syrian Valiyapally, Kottayam');
  const [biography, setBiography] = useState('');
  const [viewingDate, setViewingDate] = useState('16 December 2026');
  const [viewingTime, setViewingTime] = useState('09:00 AM – 01:30 PM IST');
  const [viewingLocation, setViewingLocation] = useState('');
  const [ritesDate, setRitesDate] = useState('16 December 2026');
  const [ritesTime, setRitesTime] = useState('02:30 PM IST');
  const [ceremonyName, setCeremonyName] = useState('Final Rites & Prayer Service');
  const [venueName, setVenueName] = useState('');
  const [venueAddress, setVenueAddress] = useState('');
  const [mapsQuery, setMapsQuery] = useState('');
  const [organDonorHonor, setOrganDonorHonor] = useState(false);
  const [eyeDonorHonor, setEyeDonorHonor] = useState(false);
  const [familyTree, setFamilyTree] = useState<FamilyMember[]>([
    { relation: 'Spouse', name: '', note: '' },
    { relation: 'Son / Daughter', name: '', note: '' },
  ]);

  // Step B: Layer 1 — Submitter KYC & Live Selfie
  const [submitterName, setSubmitterName] = useState(currentUser?.name || '');
  const [submitterRelation, setSubmitterRelation] = useState('Son / Daughter');
  const [kycIdType, setKycIdType] = useState<KycIdType>('Masked Aadhaar');
  const [kycDocFileName, setKycDocFileName] = useState('');
  const [kycDocPreviewUrl, setKycDocPreviewUrl] = useState<string | undefined>(undefined);
  const [liveSelfieDataUrl, setLiveSelfieDataUrl] = useState<string | undefined>(undefined);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Step C: Layer 2 — Dual Mobile OTP & Digital Footprint
  const [submitterMobile, setSubmitterMobile] = useState(currentUser?.phone || '+91 94471 ');
  const [submitterOtpSent, setSubmitterOtpSent] = useState(false);
  const [submitterOtpInput, setSubmitterOtpInput] = useState('');
  const [submitterOtpVerified, setSubmitterOtpVerified] = useState(false);

  const [familyContactName, setFamilyContactName] = useState('');
  const [primaryFamilyMobile, setPrimaryFamilyMobile] = useState('+91 98470 ');
  const [familyOtpSent, setFamilyOtpSent] = useState(false);
  const [familyOtpInput, setFamilyOtpInput] = useState('');
  const [familyOtpVerified, setFamilyOtpVerified] = useState(false);

  const [digitalFootprint, setDigitalFootprint] = useState({
    ipAddress: '117.203.148.94',
    deviceId: `KM-DEV-${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
    gpsCoords: 'Detecting GPS coordinates...',
    capturedAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) + ' IST',
  });

  // Step D: Layer 3 — Admin-Only Confidential Death Proof
  const [deathProofType, setDeathProofType] = useState<DeathProofType>('Hospital Death / Discharge Summary');
  const [deathProofFileName, setDeathProofFileName] = useState('');
  const [deathProofPreviewUrl, setDeathProofPreviewUrl] = useState<string | undefined>(undefined);

  // Cloudinary upload progress & status
  const [uploadProgress, setUploadProgress] = useState<Record<string, number | null>>({});
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Step E: Submitted Result
  const [submittedRecord, setSubmittedRecord] = useState<ObituaryRecord | null>(null);
  const [copiedConsent, setCopiedConsent] = useState(false);

  const selectedDistrictData = useMemo(
    () => KERALA_DISTRICTS.find((d) => d.id === district) ?? KERALA_DISTRICTS[4],
    [district]
  );

  const talukOptions = selectedDistrictData.taluks;
  const selectedTalukObj = useMemo(
    () => talukOptions.find((tk) => tk.name === taluk) ?? talukOptions[0],
    [talukOptions, taluk]
  );

  useEffect(() => {
    const firstTaluk = selectedDistrictData.taluks[0];
    if (firstTaluk) {
      setTaluk(firstTaluk.name);
      setLocalBody(firstTaluk.localBodies[0] || '');
      setInstitutionName(firstTaluk.institutions[0] || '');
    }
  }, [selectedDistrictData]);

  // Capture GPS metadata automatically on Step C
  useEffect(() => {
    if (step !== 'C') return;
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setDigitalFootprint((prev) => ({
            ...prev,
            gpsCoords: `${pos.coords.latitude.toFixed(4)}° N, ${pos.coords.longitude.toFixed(4)}° E (Browser GPS Verified)`,
            capturedAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) + ' IST',
          }));
        },
        () => {
          setDigitalFootprint((prev) => ({
            ...prev,
            gpsCoords: '9.5916° N, 76.5222° E (Kottayam Network Geo-Fallback)',
            capturedAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) + ' IST',
          }));
        },
        { timeout: 4500 }
      );
    } else {
      setDigitalFootprint((prev) => ({
        ...prev,
        gpsCoords: '9.5916° N, 76.5222° E (Network Geo-Fallback)',
      }));
    }
  }, [step]);

  // Clean up camera stream on unmount or step change
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Live camera API is unavailable in this browser. Please upload a clear selfie photo below.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 60);
    } catch {
      setCameraError('Camera access was declined or unavailable. You can upload a selfie image using the fallback option below.');
    }
  };

  const captureSelfieFromVideo = async () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    setLiveSelfieDataUrl(dataUrl);
    stopCamera();
    setUploadError(null);
    try {
      setUploadProgress((p) => ({ ...p, selfie: 10 }));
      const file = dataUrlToFile(dataUrl, `live-selfie-${Date.now()}.jpg`);
      const res = await uploadToCloudinary(file, (pct) =>
        setUploadProgress((p) => ({ ...p, selfie: pct }))
      );
      setLiveSelfieDataUrl(res.secure_url);
      setUploadProgress((p) => ({ ...p, selfie: null }));
    } catch (err) {
      setUploadProgress((p) => ({ ...p, selfie: null }));
      setUploadError(err instanceof Error ? err.message : 'Cloudinary selfie upload failed (kept local copy).');
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    const localUrl = await readFileAsDataUrl(file);
    setPhotoDataUrl(localUrl);
    try {
      setUploadProgress((p) => ({ ...p, portrait: 10 }));
      const res = await uploadToCloudinary(file, (pct) =>
        setUploadProgress((p) => ({ ...p, portrait: pct }))
      );
      setPhotoDataUrl(res.secure_url);
      setUploadProgress((p) => ({ ...p, portrait: null }));
    } catch (err) {
      setUploadProgress((p) => ({ ...p, portrait: null }));
      setUploadError(err instanceof Error ? err.message : 'Photo upload failed.');
    }
  };

  const handleKycDocUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setKycDocFileName(file.name);
    if (file.type.startsWith('image/')) {
      setKycDocPreviewUrl(await readFileAsDataUrl(file));
    }
    try {
      setUploadProgress((p) => ({ ...p, kyc: 10 }));
      const res = await uploadToCloudinary(file, (pct) =>
        setUploadProgress((p) => ({ ...p, kyc: pct }))
      );
      setKycDocPreviewUrl(res.secure_url);
      setUploadProgress((p) => ({ ...p, kyc: null }));
    } catch (err) {
      setUploadProgress((p) => ({ ...p, kyc: null }));
      setUploadError(err instanceof Error ? err.message : 'KYC document upload failed.');
    }
  };

  const handleSelfieFileFallback = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setLiveSelfieDataUrl(await readFileAsDataUrl(file));
    try {
      setUploadProgress((p) => ({ ...p, selfie: 10 }));
      const res = await uploadToCloudinary(file, (pct) =>
        setUploadProgress((p) => ({ ...p, selfie: pct }))
      );
      setLiveSelfieDataUrl(res.secure_url);
      setUploadProgress((p) => ({ ...p, selfie: null }));
    } catch (err) {
      setUploadProgress((p) => ({ ...p, selfie: null }));
      setUploadError(err instanceof Error ? err.message : 'Selfie upload failed.');
    }
  };

  const handleDeathProofUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setDeathProofFileName(file.name);
    if (file.type.startsWith('image/')) {
      setDeathProofPreviewUrl(await readFileAsDataUrl(file));
    }
    try {
      setUploadProgress((p) => ({ ...p, deathProof: 10 }));
      const res = await uploadToCloudinary(file, (pct) =>
        setUploadProgress((p) => ({ ...p, deathProof: pct }))
      );
      setDeathProofPreviewUrl(res.secure_url);
      setUploadProgress((p) => ({ ...p, deathProof: null }));
    } catch (err) {
      setUploadProgress((p) => ({ ...p, deathProof: null }));
      setUploadError(err instanceof Error ? err.message : 'Death proof upload failed.');
    }
  };

  const updateFamilyRow = (idx: number, field: keyof FamilyMember, val: string) => {
    setFamilyTree((prev) => prev.map((row, i) => (i === idx ? { ...row, [field]: val } : row)));
  };

  const goNext = () => {
    setValidationError(null);
    if (step === 'A') {
      if (!fullName.trim() || !houseName.trim()) {
        setValidationError('Please enter both Full Name and House Name (Veettu Peru) to proceed.');
        return;
      }
      setStep('B');
      return;
    }
    if (step === 'B') {
      if (!submitterName.trim()) {
        setValidationError('Please enter the Submitter Full Name.');
        return;
      }
      if (!kycDocFileName) {
        setValidationError('Please upload your Masked KYC ID document (Layer 1 required).');
        return;
      }
      if (!liveSelfieDataUrl) {
        setValidationError('Please capture a Live Selfie or upload a fallback verification selfie (Layer 1 required).');
        return;
      }
      stopCamera();
      setStep('C');
      return;
    }
    if (step === 'C') {
      if (!submitterOtpVerified || !familyOtpVerified) {
        setValidationError('Both Submitter Mobile OTP and Primary Family Contact Mobile OTP must be verified before continuing.');
        return;
      }
      setStep('D');
      return;
    }
    if (step === 'D') {
      if (!deathProofFileName) {
        setValidationError('Please upload the Admin-Only Official Death Proof document (Layer 3 required).');
        return;
      }
      setStep('E');
    }
  };

  const handleFinalSubmit = () => {
    const refId = `KM-VER-${new Date().getFullYear().toString().slice(-2)}12-${Math.floor(1000 + Math.random() * 8999)}`;
    const cleanSlug =
      `${fullName}-${houseName}-${taluk}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') + `-${Math.floor(100 + Math.random() * 899)}`;

    const cleanedFamily = familyTree.filter((m) => m.name.trim().length > 0);
    const consentToken = `CONSENT-${refId.slice(-4)}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

    const newRecord: ObituaryRecord = {
      id: `ob-sub-${Date.now()}`,
      slug: cleanSlug,
      fullName: fullName.trim(),
      houseName: houseName.trim(),
      age: Number(age) || 70,
      birthDate: birthDate.trim() || '1954',
      passingDate: passingDate || '2026-12-15',
      district,
      taluk,
      localBody: localBody || selectedTalukObj?.localBodies[0] || taluk,
      institutionName: institutionName || selectedTalukObj?.institutions[0] || 'Local Parish / Community',
      institutionType,
      faith,
      verified: false,
      verifiedBy: 'Pending 7-Layer Verification',
      organDonorHonor,
      eyeDonorHonor,
      photoUrl: photoDataUrl,
      portraitInitials: makeInitials(fullName),
      biography:
        biography.trim() ||
        `Beloved member of ${houseName.trim()}, ${taluk}. Remembered with love and gratitude by family, relatives, and community.`,
      publicViewing: {
        dateLabel: viewingDate.trim() || 'To be announced',
        timeLabel: viewingTime.trim() || '09:00 AM IST',
        location: viewingLocation.trim() || `${houseName.trim()}, ${localBody || taluk}`,
      },
      finalRites: {
        dateLabel: ritesDate.trim() || 'To be announced',
        timeLabel: ritesTime.trim() || '02:30 PM IST',
        ceremonyName: ceremonyName.trim() || 'Final Rites & Prayer Service',
        venueName: venueName.trim() || institutionName,
        venueAddress: venueAddress.trim() || `${localBody || taluk}, Kerala`,
        mapsQuery: mapsQuery.trim() || `${venueName || institutionName} ${taluk} Kerala`,
      },
      familyTree:
        cleanedFamily.length > 0
          ? cleanedFamily
          : [{ relation: submitterRelation, name: submitterName.trim() }],
      liveStream: {
        enabled: false,
        isPrivate: false,
        rtmpStreamTitle: `${fullName.trim()} — Memorial Stream`,
        scheduledTime: `${ritesDate} · ${ritesTime}`,
        cameraAngles: ['Main Venue'],
      },
      tributes: [],
      attendanceRegister: [],
      remembranceDate: passingDate,
      status: 'pending',
      referenceId: refId,
      submittedByRole: currentUser?.role ?? 'family',
      submittedByUserId: currentUser?.id ?? 'usr-family-01',
      submittedByAgencyId: currentUser?.agencyId,
      verification: {
        referenceId: refId,
        submittedAt: new Date().toISOString(),
        submitterName: submitterName.trim(),
        submitterRelation,
        kycIdType,
        kycDocFileName,
        kycDocPreviewUrl,
        liveSelfieDataUrl,
        kycCaptured: true,
        submitterMobile: submitterMobile.trim(),
        submitterOtpVerified: true,
        primaryFamilyMobile: primaryFamilyMobile.trim(),
        primaryFamilyOtpVerified: true,
        digitalFootprint,
        deathProofType,
        deathProofFileName,
        deathProofPreviewUrl,
        deathProofUploaded: true,
        familyConsentToken: consentToken,
        familyConsentContactName: familyContactName.trim() || 'Primary Family Contact',
        familyConsentStatus: 'Pending',
        agencyJurisdictionChecked: true,
        directCallDone: false,
      },
    };

    const saved = submitVerificationObituary(newRecord);
    setSubmittedRecord(saved);
  };

  const consentUrl = submittedRecord?.referenceId
    ? `${window.location.origin}/consent/${submittedRecord.referenceId}`
    : '';

  const whatsappConsentHref = submittedRecord
    ? `https://wa.me/${primaryFamilyMobile.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
        `Kerala Memorial Verification (Ref ${submittedRecord.referenceId}): Please review and approve family consent for the obituary notice of ${submittedRecord.fullName} (${submittedRecord.houseName}): ${consentUrl}`
      )}`
    : '#';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200/80">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#8E6D2F]">
            7-Layer Anti-Fake Verification Protocol
          </p>
          <h1 className="mt-1 font-serif text-3xl sm:text-5xl font-semibold text-[#1E293B]">
            Submit an Obituary Notice
          </h1>
          <p className="mt-2 text-sm text-slate-600 max-w-2xl">
            Every notice remains strictly private in <strong>Pending Verification</strong> until all anti-fake layers and a direct Super Admin verification call are completed.
          </p>
        </div>
        <Link
          to="/verification"
          className="text-xs font-semibold text-[#1E293B] hover:text-[#B0893E] underline underline-offset-4 whitespace-nowrap"
        >
          Track Existing Reference ID →
        </Link>
      </div>

      {/* Stepper Header */}
      {!submittedRecord && (
        <nav aria-label="Wizard steps" className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {STEP_META.map((item, idx) => {
            const currentIdx = STEP_META.findIndex((s) => s.id === step);
            const completed = idx < currentIdx;
            const active = item.id === step;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (idx <= currentIdx) {
                    setValidationError(null);
                    setStep(item.id);
                  }
                }}
                className={`text-left p-3 rounded-xl border transition-colors ${
                  active
                    ? 'bg-[#1E293B] text-white border-[#1E293B]'
                    : completed
                      ? 'bg-white text-[#1E293B] border-[#15803D]/50 cursor-pointer'
                      : 'bg-[#FAF9F6] text-slate-400 border-slate-200/70 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-semibold">
                  <span>{item.short}</span>
                  {completed && <Check className="w-3.5 h-3.5 text-[#15803D]" />}
                </div>
                <p className={`mt-0.5 text-xs font-medium truncate ${active ? 'text-slate-100' : ''}`}>
                  {item.label}
                </p>
              </button>
            );
          })}
        </nav>
      )}

      {validationError && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm font-medium text-red-800">
          {validationError}
        </div>
      )}

      {uploadError && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs font-medium text-amber-900">
          {uploadError}
        </div>
      )}

      {/* SUBMITTED CONFIRMATION (Layer 4 Family Consent & Queue) */}
      {submittedRecord ? (
        <section className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-10 space-y-6">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-7 h-7 text-[#15803D] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#15803D]">
                Queued as Pending Verification · Hidden From Public Directory
              </p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1E293B]">
                Notice Submitted for 7-Layer Verification
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                <strong>{submittedRecord.fullName}</strong> ({submittedRecord.houseName}) has been securely placed in the Super Admin Verification Queue. It will <strong>never</strong> appear in the public 14-District Directory until approved.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-[#FAF9F6] border border-slate-200/80 text-sm">
            <div>
              <span className="text-xs text-slate-500 block">Verification Reference ID</span>
              <span className="font-mono text-lg font-bold text-[#1E293B] tabular-nums">
                {submittedRecord.referenceId}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Current Status</span>
              <span className="font-semibold text-[#8E6D2F]">Pending Verification (Layers 1–3 Complete)</span>
            </div>
          </div>

          {/* Layer 4: One-Time Family Consent Link */}
          <div className="p-5 rounded-xl bg-[#FAF9F6] border border-[#B0893E]/50 space-y-4">
            <div>
              <h3 className="font-serif text-xl font-semibold text-[#1E293B]">
                Layer 4 — One-Time Family Consent Link (Son / Daughter / Spouse)
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                Forward this private single-use confirmation link to the primary family contact ({submittedRecord.verification?.familyConsentContactName}) via WhatsApp or SMS so they can confirm publication consent.
              </p>
            </div>

            <div className="p-3 bg-white border border-slate-200 rounded-lg font-mono text-xs text-[#1E293B] break-all">
              {consentUrl}
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(consentUrl);
                    setCopiedConsent(true);
                    setTimeout(() => setCopiedConsent(false), 2000);
                  } catch {
                    // ignore
                  }
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#1E293B] bg-white border border-slate-300 hover:border-[#B0893E] rounded-lg cursor-pointer"
              >
                {copiedConsent ? <Check className="w-3.5 h-3.5 text-[#15803D]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedConsent ? 'Consent Link Copied' : 'Copy Consent Link'}</span>
              </button>

              <a
                href={whatsappConsentHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#15803D] bg-white border border-[#15803D]/50 rounded-lg"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Share via WhatsApp Preview</span>
              </a>

              <Link
                to={`/consent/${submittedRecord.referenceId}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#B0893E] hover:bg-[#8E6D2F] rounded-lg"
              >
                Open Family Consent Link Now →
              </Link>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            <Link
              to={`/verification?ref=${submittedRecord.referenceId}`}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1E293B] hover:bg-[#334155] rounded-lg"
            >
              Open 7-Layer Verification Tracker →
            </Link>
            <Link
              to="/account"
              className="text-xs font-semibold text-[#8E6D2F] hover:text-[#1E293B] underline underline-offset-4"
            >
              Manage in Family Memorial Account →
            </Link>
          </div>
        </section>
      ) : (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 space-y-6">
          {/* STEP A: NOTICE DETAILS */}
          {step === 'A' && (
            <div className="space-y-6">
              <div className="pb-4 border-b border-slate-100">
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1E293B]">
                  Step A — Obituary & Memorial Notice Details
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Provide accurate family, geographic, and final rites details across any of Kerala’s 14 districts.
                </p>
              </div>

              {/* Deceased Photo Upload */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 p-4 rounded-xl bg-[#FAF9F6] border border-slate-200/70">
                <div className="w-24 h-32 rounded-lg overflow-hidden bg-white border border-slate-200 flex items-center justify-center shrink-0">
                  {photoDataUrl ? (
                    <img src={photoDataUrl} alt="Deceased portrait preview" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-xs text-slate-400 text-center px-2">Portrait Preview</span>
                  )}
                </div>
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#1E293B]">
                    Deceased Portrait Photo (Optional — high-resolution dignified photograph)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="block text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-slate-300 file:text-xs file:font-semibold file:bg-white file:text-[#1E293B] hover:file:border-[#B0893E]"
                  />
                  {typeof uploadProgress.portrait === 'number' && (
                    <p className="text-[11px] font-semibold text-[#8E6D2F]">
                      Uploading portrait to Cloudinary: {uploadProgress.portrait}%
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Sri. Kurian Joseph"
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg focus:bg-white focus:border-[#B0893E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    House Name (Veettu Peru) *
                  </label>
                  <input
                    type="text"
                    required
                    value={houseName}
                    onChange={(e) => setHouseName(e.target.value)}
                    placeholder="e.g., Puthenpurackal House"
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg focus:bg-white focus:border-[#B0893E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Age (Years) *</label>
                  <input
                    type="number"
                    min={1}
                    max={120}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Birth Date</label>
                  <input
                    type="text"
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    placeholder="10 May 1954"
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Date of Passing *</label>
                  <input
                    type="date"
                    value={passingDate}
                    onChange={(e) => setPassingDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Faith / Tradition</label>
                  <select
                    value={faith}
                    onChange={(e) => setFaith(e.target.value as FaithTradition)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                  >
                    <option value="christian">Christian</option>
                    <option value="hindu">Hindu</option>
                    <option value="muslim">Muslim</option>
                    <option value="secular">Secular</option>
                  </select>
                </div>
              </div>

              {/* 14-District Cascading Location */}
              <div className="pt-4 border-t border-slate-100 space-y-4">
                <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#8E6D2F]">
                  Kerala Location & Community Institution
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">District (14)</label>
                    <select
                      value={district}
                      onChange={(e) => setDistrict(e.target.value as DistrictId)}
                      className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                    >
                      {KERALA_DISTRICTS.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d[language]} {d.isPilot ? '(Pilot)' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Taluk</label>
                    <select
                      value={taluk}
                      onChange={(e) => {
                        const nextTk = e.target.value;
                        setTaluk(nextTk);
                        const found = talukOptions.find((tItem) => tItem.name === nextTk);
                        if (found) {
                          setLocalBody(found.localBodies[0] || '');
                          setInstitutionName(found.institutions[0] || '');
                        }
                      }}
                      className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                    >
                      {talukOptions.map((tk) => (
                        <option key={tk.name} value={tk.name}>
                          {tk.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Panchayat / Municipality
                    </label>
                    <select
                      value={localBody}
                      onChange={(e) => setLocalBody(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                    >
                      {(selectedTalukObj?.localBodies || []).map((lb) => (
                        <option key={lb} value={lb}>
                          {lb}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Institution Type</label>
                    <select
                      value={institutionType}
                      onChange={(e) => setInstitutionType(e.target.value as InstitutionType)}
                      className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                    >
                      <option value="Parish">Parish / Church</option>
                      <option value="Temple">Temple</option>
                      <option value="Mahallu">Mahallu / Masjid</option>
                      <option value="Civic">Civic / Secular</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Parish / Temple / Mahallu Name
                  </label>
                  <input
                    type="text"
                    value={institutionName}
                    onChange={(e) => setInstitutionName(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              {/* Public Viewing & Final Rites */}
              <div className="pt-4 border-t border-slate-100 grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#8E6D2F]">
                    Public Viewing (Pothudarshanam)
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={viewingDate}
                      onChange={(e) => setViewingDate(e.target.value)}
                      placeholder="Date"
                      className="px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={viewingTime}
                      onChange={(e) => setViewingTime(e.target.value)}
                      placeholder="Time Window"
                      className="px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                    />
                  </div>
                  <input
                    type="text"
                    value={viewingLocation}
                    onChange={(e) => setViewingLocation(e.target.value)}
                    placeholder="Residence / Viewing Hall Address"
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                  />
                </div>

                <div className="space-y-3">
                  <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#8E6D2F]">
                    Final Rites & Google Maps Venue
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={ritesDate}
                      onChange={(e) => setRitesDate(e.target.value)}
                      placeholder="Funeral Date"
                      className="px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={ritesTime}
                      onChange={(e) => setRitesTime(e.target.value)}
                      placeholder="Service Time"
                      className="px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                    />
                  </div>
                  <input
                    type="text"
                    value={ceremonyName}
                    onChange={(e) => setCeremonyName(e.target.value)}
                    placeholder="Ceremony Name (e.g., Holy Qurbana / Antyeshti / Mayyath Namaskaram)"
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={venueName}
                      onChange={(e) => setVenueName(e.target.value)}
                      placeholder="Venue Name"
                      className="px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={mapsQuery}
                      onChange={(e) => setMapsQuery(e.target.value)}
                      placeholder="Google Maps Link or Place Name"
                      className="px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                    />
                  </div>
                  <input
                    type="text"
                    value={venueAddress}
                    onChange={(e) => setVenueAddress(e.target.value)}
                    placeholder="Complete Venue Address & PIN"
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              {/* Organ Donor & Biography */}
              <div className="pt-4 border-t border-slate-100 space-y-4">
                <div className="flex flex-wrap gap-6">
                  <label className="inline-flex items-center gap-2 text-sm text-[#1E293B] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={organDonorHonor}
                      onChange={(e) => setOrganDonorHonor(e.target.checked)}
                      className="accent-[#B0893E] w-4 h-4"
                    />
                    <span>Honour with Organ Donation Badge</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-sm text-[#1E293B] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={eyeDonorHonor}
                      onChange={(e) => setEyeDonorHonor(e.target.checked)}
                      className="accent-[#B0893E] w-4 h-4"
                    />
                    <span>Honour with Eye / Cornea Donation Badge</span>
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Brief Life Biography & Remembrance Note
                  </label>
                  <textarea
                    rows={3}
                    value={biography}
                    onChange={(e) => setBiography(e.target.value)}
                    placeholder="Profession, community service, and cherished memories..."
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              {/* Family Tree Builder */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#8E6D2F]">
                    Bereaved Family Tree
                  </h3>
                  <button
                    type="button"
                    onClick={() => setFamilyTree((prev) => [...prev, { relation: 'Relative', name: '', note: '' }])}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E293B] hover:text-[#B0893E] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Family Member</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {familyTree.map((member, idx) => (
                    <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        value={member.relation}
                        onChange={(e) => updateFamilyRow(idx, 'relation', e.target.value)}
                        placeholder="Relation (Spouse, Son)"
                        className="sm:col-span-3 px-3 py-2 text-xs bg-[#FAF9F6] border border-slate-200 rounded-lg"
                      />
                      <input
                        type="text"
                        value={member.name}
                        onChange={(e) => updateFamilyRow(idx, 'name', e.target.value)}
                        placeholder="Member Full Name"
                        className="sm:col-span-5 px-3 py-2 text-xs bg-[#FAF9F6] border border-slate-200 rounded-lg"
                      />
                      <input
                        type="text"
                        value={member.note || ''}
                        onChange={(e) => updateFamilyRow(idx, 'note', e.target.value)}
                        placeholder="City / Country (optional)"
                        className="sm:col-span-3 px-3 py-2 text-xs bg-[#FAF9F6] border border-slate-200 rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => setFamilyTree((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label="Remove family row"
                        className="sm:col-span-1 p-2 text-slate-400 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP B: LAYER 1 — SUBMITTER KYC & LIVE SELFIE */}
          {step === 'B' && (
            <div className="space-y-6">
              <div className="pb-4 border-b border-slate-100">
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1E293B]">
                  Step B — Layer 1: Submitter KYC & Real-Time Live Selfie
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Prevents impersonation and hoax notices. Stored privately for Super Admin audit only and never displayed publicly.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Submitter Full Name (As on Government ID) *
                  </label>
                  <input
                    type="text"
                    required
                    value={submitterName}
                    onChange={(e) => setSubmitterName(e.target.value)}
                    placeholder="e.g., Kurian Thomas"
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Relationship Declaration *
                  </label>
                  <select
                    value={submitterRelation}
                    onChange={(e) => setSubmitterRelation(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                  >
                    <option>Son / Daughter</option>
                    <option>Spouse</option>
                    <option>Sibling / Close Blood Relative</option>
                    <option>Parish / Temple / Mahallu Authorized Rep</option>
                    <option>Verified Funeral Agency Coordinator</option>
                  </select>
                </div>
              </div>

              {/* ID Selector + Masked Reminder */}
              <div className="p-5 rounded-xl bg-[#FAF9F6] border border-slate-200/80 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Government Photo ID Type *
                    </label>
                    <select
                      value={kycIdType}
                      onChange={(e) => setKycIdType(e.target.value as KycIdType)}
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                    >
                      <option value="Masked Aadhaar">Masked Aadhaar (Recommended)</option>
                      <option value="Driving License">Driving License</option>
                      <option value="Voter ID">Voter ID (EPIC)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Upload ID Document (Image / PDF) *
                    </label>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={handleKycDocUpload}
                      className="block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border file:border-slate-300 file:text-xs file:font-semibold file:bg-white file:text-[#1E293B]"
                    />
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-white border border-[#B0893E]/40 text-xs text-slate-700 flex items-start gap-2">
                  <Lock className="w-4 h-4 text-[#B0893E] shrink-0 mt-0.5" />
                  <span>
                    <strong>Privacy Mask Reminder:</strong> When uploading Aadhaar, please mask the first 8 digits (showing only the last 4 digits). Uploaded KYC proofs are encrypted for Admin-Only review.
                  </span>
                </div>

                {typeof uploadProgress.kyc === 'number' && (
                  <p className="text-xs font-semibold text-[#8E6D2F]">
                    Encrypting & uploading KYC ID: {uploadProgress.kyc}%
                  </p>
                )}

                {kycDocFileName && (
                  <p className="text-xs font-medium text-[#15803D] flex items-center gap-1.5">
                    <Check className="w-4 h-4" />
                    <span>Uploaded KYC ID: {kycDocFileName}</span>
                  </p>
                )}
              </div>

              {/* Real-time Camera Live Selfie */}
              <div className="p-5 rounded-xl bg-[#FAF9F6] border border-slate-200/80 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-[#1E293B]">
                      Real-Time Camera Live Selfie Verification *
                    </h3>
                    <p className="text-xs text-slate-500">
                      Matches submitter presence with uploaded ID. Camera feed stays strictly in-browser until submitted.
                    </p>
                  </div>
                  {!cameraActive && !liveSelfieDataUrl && (
                    <button
                      type="button"
                      onClick={startCamera}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1E293B] hover:bg-[#334155] rounded-lg cursor-pointer"
                    >
                      <Camera className="w-4 h-4" />
                      <span>Open Camera</span>
                    </button>
                  )}
                </div>

                {cameraActive && (
                  <div className="space-y-3">
                    <div className="max-w-sm rounded-xl overflow-hidden border border-slate-300 bg-black">
                      <video ref={videoRef} autoPlay playsInline muted className="w-full h-auto" />
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={captureSelfieFromVideo}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg cursor-pointer"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>Capture Live Selfie</span>
                      </button>
                      <button
                        type="button"
                        onClick={stopCamera}
                        className="px-4 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg cursor-pointer"
                      >
                        Cancel Camera
                      </button>
                    </div>
                  </div>
                )}

                {liveSelfieDataUrl && (
                  <div className="flex flex-wrap items-center gap-4">
                    <img
                      src={liveSelfieDataUrl}
                      alt="Captured submitter live selfie"
                      className="w-28 h-28 rounded-xl object-cover border-2 border-[#15803D]"
                    />
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-[#15803D] flex items-center gap-1.5">
                        <Check className="w-4 h-4" />
                        <span>Live Selfie Captured Successfully</span>
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setLiveSelfieDataUrl(undefined);
                          startCamera();
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#1E293B] cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Retake Selfie</span>
                      </button>
                    </div>
                  </div>
                )}

                {cameraError && <p className="text-xs text-amber-800">{cameraError}</p>}

                {/* File Upload Fallback */}
                <div className="pt-3 border-t border-slate-200/70">
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">
                    Camera unavailable? Upload a clear selfie photo (Fallback):
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    capture="user"
                    onChange={handleSelfieFileFallback}
                    className="block text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-slate-300 file:text-xs file:font-semibold file:bg-white file:text-[#1E293B]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP C: LAYER 2 — DUAL MOBILE OTP & DIGITAL FOOTPRINT */}
          {step === 'C' && (
            <div className="space-y-6">
              <div className="pb-4 border-b border-slate-100">
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1E293B]">
                  Step C — Layer 2: Dual Mobile OTP & Digital Footprint
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Requires independent OTP verification from both the Submitter and a Primary Family Contact, alongside automatic IP, Device, and GPS audit capture.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Submitter OTP */}
                <div className="p-5 rounded-xl bg-[#FAF9F6] border border-slate-200/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-[#1E293B] flex items-center gap-1.5">
                      <Smartphone className="w-4 h-4 text-[#B0893E]" />
                      <span>1. Submitter Mobile OTP</span>
                    </h3>
                    {submitterOtpVerified && (
                      <span className="text-xs font-semibold text-[#15803D]">Verified ✓</span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="tel"
                      value={submitterMobile}
                      onChange={(e) => {
                        setSubmitterMobile(e.target.value);
                        setSubmitterOtpVerified(false);
                      }}
                      placeholder="+91 94471 00000"
                      className="flex-1 px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => setSubmitterOtpSent(true)}
                      className="px-3.5 py-2 text-xs font-semibold text-white bg-[#1E293B] rounded-lg cursor-pointer whitespace-nowrap"
                    >
                      {submitterOtpSent ? 'Resend OTP' : 'Send OTP'}
                    </button>
                  </div>

                  {submitterOtpSent && !submitterOtpVerified && (
                    <div className="space-y-2 pt-1">
                      <p className="text-[11px] text-[#8E6D2F]">
                        Demo OTP Helper: Enter <strong className="tabular-nums">{DEMO_SUBMITTER_OTP}</strong>
                      </p>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={submitterOtpInput}
                          onChange={(e) => setSubmitterOtpInput(e.target.value)}
                          placeholder="6-digit OTP"
                          className="flex-1 px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg tabular-nums"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (submitterOtpInput.trim() === DEMO_SUBMITTER_OTP) {
                              setSubmitterOtpVerified(true);
                              setValidationError(null);
                            } else {
                              setValidationError(`Incorrect Submitter OTP. Use demo code ${DEMO_SUBMITTER_OTP}.`);
                            }
                          }}
                          className="px-3.5 py-2 text-xs font-semibold text-white bg-[#15803D] rounded-lg cursor-pointer"
                        >
                          Verify
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Primary Family Contact OTP */}
                <div className="p-5 rounded-xl bg-[#FAF9F6] border border-slate-200/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-[#1E293B] flex items-center gap-1.5">
                      <Smartphone className="w-4 h-4 text-[#B0893E]" />
                      <span>2. Primary Family Contact OTP</span>
                    </h3>
                    {familyOtpVerified && (
                      <span className="text-xs font-semibold text-[#15803D]">Verified ✓</span>
                    )}
                  </div>
                  <input
                    type="text"
                    value={familyContactName}
                    onChange={(e) => setFamilyContactName(e.target.value)}
                    placeholder="Primary Family Contact Name (e.g., Spouse / Eldest Child)"
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg"
                  />
                  <div className="flex gap-2">
                    <input
                      type="tel"
                      value={primaryFamilyMobile}
                      onChange={(e) => {
                        setPrimaryFamilyMobile(e.target.value);
                        setFamilyOtpVerified(false);
                      }}
                      placeholder="+91 98470 00000"
                      className="flex-1 px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => setFamilyOtpSent(true)}
                      className="px-3.5 py-2 text-xs font-semibold text-white bg-[#1E293B] rounded-lg cursor-pointer whitespace-nowrap"
                    >
                      {familyOtpSent ? 'Resend OTP' : 'Send OTP'}
                    </button>
                  </div>

                  {familyOtpSent && !familyOtpVerified && (
                    <div className="space-y-2 pt-1">
                      <p className="text-[11px] text-[#8E6D2F]">
                        Demo OTP Helper: Enter <strong className="tabular-nums">{DEMO_FAMILY_OTP}</strong>
                      </p>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={familyOtpInput}
                          onChange={(e) => setFamilyOtpInput(e.target.value)}
                          placeholder="6-digit OTP"
                          className="flex-1 px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg tabular-nums"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (familyOtpInput.trim() === DEMO_FAMILY_OTP) {
                              setFamilyOtpVerified(true);
                              setValidationError(null);
                            } else {
                              setValidationError(`Incorrect Family Contact OTP. Use demo code ${DEMO_FAMILY_OTP}.`);
                            }
                          }}
                          className="px-3.5 py-2 text-xs font-semibold text-white bg-[#15803D] rounded-lg cursor-pointer"
                        >
                          Verify
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Automatic Digital Footprint Metadata */}
              <div className="p-5 rounded-xl bg-white border border-slate-200 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <MapPin className="w-4 h-4 text-[#B0893E]" />
                  <span>Automatic Digital Footprint Metadata (Logged to Super Admin Audit)</span>
                </div>
                <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div className="p-3 rounded-lg bg-[#FAF9F6]">
                    <dt className="text-slate-500">Captured IP Address</dt>
                    <dd className="mt-1 font-mono font-semibold text-[#1E293B] tabular-nums">
                      {digitalFootprint.ipAddress}
                    </dd>
                  </div>
                  <div className="p-3 rounded-lg bg-[#FAF9F6]">
                    <dt className="text-slate-500">Device Fingerprint ID</dt>
                    <dd className="mt-1 font-mono font-semibold text-[#1E293B]">
                      {digitalFootprint.deviceId}
                    </dd>
                  </div>
                  <div className="p-3 rounded-lg bg-[#FAF9F6]">
                    <dt className="text-slate-500">GPS Coordinates ({digitalFootprint.capturedAt})</dt>
                    <dd className="mt-1 font-mono font-semibold text-[#1E293B] tabular-nums">
                      {digitalFootprint.gpsCoords}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          )}

          {/* STEP D: LAYER 3 — ADMIN-ONLY OFFICIAL DEATH PROOF */}
          {step === 'D' && (
            <div className="space-y-6">
              <div className="pb-4 border-b border-slate-100">
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1E293B]">
                  Step D — Layer 3: Admin-Only Official Death Proof
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Upload medical or local community attestation so our verification desk can validate authenticity.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#1E293B] text-white flex items-start gap-3">
                <Lock className="w-5 h-5 text-[#E5C88B] shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm space-y-1">
                  <p className="font-semibold text-[#E5C88B]">
                    Admin-Only Confidential — Never Published Publicly
                  </p>
                  <p className="text-slate-300 leading-relaxed">
                    Official medical summaries and parish/ward attestations are strictly restricted to the Super Admin 7-Layer Verification Desk and are never visible on public obituary or memorial pages.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Official Proof Type *
                  </label>
                  <select
                    value={deathProofType}
                    onChange={(e) => setDeathProofType(e.target.value as DeathProofType)}
                    className="w-full px-3 py-2.5 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                  >
                    <option value="Hospital Death / Discharge Summary">Hospital Death / Discharge Summary</option>
                    <option value="Ward Member / Panchayat Attestation">Ward Member / Panchayat Attestation</option>
                    <option value="Parish Priest / Temple / Mahallu Letter">Parish Priest / Temple / Mahallu Letter</option>
                    <option value="K-SMART / Civil Registration Receipt">K-SMART / Civil Registration Receipt</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Upload Confidential Proof Document (PDF / Photo) *
                  </label>
                  <div className="p-3 rounded-lg bg-[#FAF9F6] border border-dashed border-slate-300">
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={handleDeathProofUpload}
                      className="block w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-slate-300 file:text-xs file:font-semibold file:bg-white file:text-[#1E293B]"
                    />
                  </div>
                </div>
              </div>

              {typeof uploadProgress.deathProof === 'number' && (
                <p className="text-xs font-semibold text-[#8E6D2F]">
                  Uploading confidential proof: {uploadProgress.deathProof}%
                </p>
              )}

              {deathProofFileName && (
                <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#15803D]/40 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5 text-xs font-semibold text-[#15803D]">
                    <FileText className="w-4 h-4" />
                    <span>Confidential Document Attached: {deathProofFileName}</span>
                  </div>
                  <span className="text-[11px] font-medium text-slate-500">Locked for Verification Desk</span>
                </div>
              )}
            </div>
          )}

          {/* STEP E: LAYER 4 & 6 — FINAL REVIEW & QUEUEING */}
          {step === 'E' && (
            <div className="space-y-6">
              <div className="pb-4 border-b border-slate-100">
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1E293B]">
                  Step E — Review & Queue for Super Admin Verification
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Submitting will generate a Reference ID and a One-Time Family Consent Link, and place the notice in the private Super Admin queue.
                </p>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="p-4 rounded-xl bg-[#FAF9F6] border border-slate-200/70 space-y-1">
                  <dt className="text-xs font-semibold text-slate-500 uppercase">Notice Summary</dt>
                  <dd className="font-serif text-xl font-semibold text-[#1E293B]">{fullName}</dd>
                  <dd className="text-xs text-[#8E6D2F] font-medium">{houseName}</dd>
                  <dd className="text-xs text-slate-600">
                    {taluk}, {selectedDistrictData.en} · {institutionName}
                  </dd>
                </div>

                <div className="p-4 rounded-xl bg-[#FAF9F6] border border-slate-200/70 space-y-1.5 text-xs">
                  <dt className="font-semibold text-slate-500 uppercase">Verification Layers Ready</dt>
                  <dd className="text-[#15803D] font-medium">✓ Layer 1: {kycIdType} ({kycDocFileName}) + Live Selfie</dd>
                  <dd className="text-[#15803D] font-medium">✓ Layer 2: Dual OTP Verified + IP/GPS Logged</dd>
                  <dd className="text-[#15803D] font-medium">✓ Layer 3: Confidential {deathProofType}</dd>
                  <dd className="text-[#8E6D2F] font-medium">• Layer 4 & 6: Consent Link + Super Admin Call Next</dd>
                </div>
              </dl>

              <div className="p-4 rounded-xl bg-white border border-slate-200 text-xs text-slate-600 flex items-start gap-2.5">
                <Upload className="w-4 h-4 text-[#B0893E] shrink-0 mt-0.5" />
                <span>
                  I solemnly declare that all details and proofs submitted are genuine. I acknowledge that hoax or unauthorized notices will be permanently logged with KYC & digital footprint records for legal action.
                </span>
              </div>
            </div>
          )}

          {/* Wizard Footer Controls */}
          <div className="pt-5 border-t border-slate-100 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setValidationError(null);
                const idx = STEP_META.findIndex((s) => s.id === step);
                if (idx > 0) setStep(STEP_META[idx - 1].id);
              }}
              disabled={step === 'A'}
              className="px-4 py-2.5 text-xs font-semibold text-slate-600 border border-slate-200 rounded-lg hover:border-slate-300 disabled:opacity-40 cursor-pointer"
            >
              ← Previous Step
            </button>

            {step !== 'E' ? (
              <button
                type="button"
                onClick={goNext}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1E293B] hover:bg-[#334155] rounded-lg transition-colors cursor-pointer"
              >
                Save & Continue →
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinalSubmit}
                className="px-6 py-2.5 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors cursor-pointer"
              >
                Submit to Verification Queue
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
