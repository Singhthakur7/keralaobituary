import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  Users,
  Smartphone,
  Mail,
  ArrowRight,
  LogOut,
  Check,
  Upload,
  Lock,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { KERALA_DISTRICTS } from '../data/keralaLocations';
import { DistrictId, ServiceCategory } from '../types/portal';
import { DEMO_USERS } from '../data/prompt2SeedData';
import { uploadToCloudinary } from '../utils/cloudinary';

type PublicLoginRole = 'family' | 'agency';
type AuthMode = 'signin' | 'register_family' | 'register_agency';

const DEMO_LOGIN_OTP = '123456';

const SERVICE_OPTIONS: { id: ServiceCategory; label: string }[] = [
  { id: 'ambulance_hearse', label: 'AC Hearse / Ambulance' },
  { id: 'freezer_box', label: 'Mobile Freezer Box' },
  { id: 'pandal_seating', label: 'Pandal & Seating' },
  { id: 'florists', label: 'Memorial Florists & Wreaths' },
  { id: 'event_companies', label: 'Complete Funeral Event Care' },
  { id: 'catering', label: 'Bereavement Catering' },
  { id: 'livestream_crews', label: 'Multi-Cam Live Stream Crew' },
  { id: 'cemetery_coordination', label: 'Cemetery / Crematorium Desk' },
];

export const LoginPage: React.FC = () => {
  const {
    currentUser,
    loginAsRole,
    loginUserAccount,
    registerUserAccount,
    loginAgencyAccount,
    registerAgencyAccount,
    logout,
    language,
  } = usePortal();
  const navigate = useNavigate();

  const [mode, setMode] = useState<AuthMode>('signin');
  const [selectedRole, setSelectedRole] = useState<PublicLoginRole>('family');
  const [authMethod, setAuthMethod] = useState<'otp' | 'email'>('otp');
  const [identifier, setIdentifier] = useState(DEMO_USERS.family.phone);
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Family Registration Form
  const [famName, setFamName] = useState('');
  const [famPhone, setFamPhone] = useState('+91 ');
  const [famEmail, setFamEmail] = useState('');
  const [famPassword, setFamPassword] = useState('');
  const [famLocation, setFamLocation] = useState('Kottayam');
  const [famDistrict, setFamDistrict] = useState<DistrictId>('kottayam');

  // Agency Registration Form
  const [agName, setAgName] = useState('');
  const [agType, setAgType] = useState('Complete Funeral Event Care');
  const [agOwner, setAgOwner] = useState('');
  const [agEmail, setAgEmail] = useState('');
  const [agPassword, setAgPassword] = useState('');
  const [agPhone, setAgPhone] = useState('+91 ');
  const [agWhatsapp, setAgWhatsapp] = useState('');
  const [agDistrict, setAgDistrict] = useState<DistrictId>('kottayam');
  const [agTaluk, setAgTaluk] = useState('Kottayam');
  const [agGstin, setAgGstin] = useState('');
  const [agPackages, setAgPackages] = useState('');
  const [agDescription, setAgDescription] = useState('');
  const [agCategories, setAgCategories] = useState<ServiceCategory[]>(['ambulance_hearse', 'freezer_box']);
  const [agAllowedDistricts, setAgAllowedDistricts] = useState<DistrictId[]>(['kottayam']);
  const [agLogoUrl, setAgLogoUrl] = useState<string | undefined>(undefined);
  const [agProofUrl, setAgProofUrl] = useState<string>('');
  const [uploadPct, setUploadPct] = useState<{ logo?: number | null; proof?: number | null }>({});

  const handleRoleSwitch = (role: PublicLoginRole) => {
    setSelectedRole(role);
    setError(null);
    setOtpSent(false);
    setOtpCode('');
    setIdentifier(authMethod === 'otp' ? DEMO_USERS[role].phone : DEMO_USERS[role].email);
  };

  const handleQuickDemo = (role: PublicLoginRole) => {
    loginAsRole(role);
    navigate(role === 'agency' ? '/agency' : '/account');
  };

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (authMethod === 'otp') {
      if (!otpSent) {
        setOtpSent(true);
        return;
      }
      if (otpCode.trim() !== DEMO_LOGIN_OTP) {
        setError(`Invalid OTP. For demonstration, please enter ${DEMO_LOGIN_OTP}.`);
        return;
      }
      if (selectedRole === 'agency') {
        const ag = loginAgencyAccount(identifier, otpCode, true);
        if (!ag) {
          setError('No matching agency found. Please register your agency below.');
          return;
        }
        navigate('/agency');
      } else {
        loginUserAccount(identifier, otpCode, true);
        navigate('/account');
      }
      return;
    }

    if (!identifier.trim() || !password.trim()) {
      setError('Please enter your registered email/phone and password.');
      return;
    }

    if (selectedRole === 'agency') {
      const ag = loginAgencyAccount(identifier, password, false);
      if (!ag) {
        setError('Invalid agency email/phone or password.');
        return;
      }
      navigate('/agency');
    } else {
      const usr = loginUserAccount(identifier, password, false);
      if (!usr) {
        setError('Invalid family email/phone or password.');
        return;
      }
      navigate('/account');
    }
  };

  const handleRegisterFamily = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!famName.trim() || !famPhone.trim() || !famPassword.trim()) {
      setError('Please enter your full name, phone number, and password.');
      return;
    }
    registerUserAccount({
      name: famName,
      phone: famPhone,
      email: famEmail || `${famPhone.replace(/[^0-9]/g, '')}@family.keralamemorial.in`,
      password: famPassword,
      location: famLocation,
      district: famDistrict,
    });
    navigate('/account');
  };

  const handleAgencyLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploadPct((p) => ({ ...p, logo: 5 }));
    try {
      const res = await uploadToCloudinary(file, (pct) => setUploadPct((p) => ({ ...p, logo: pct })));
      setAgLogoUrl(res.secure_url);
      setUploadPct((p) => ({ ...p, logo: null }));
    } catch (err) {
      setUploadPct((p) => ({ ...p, logo: null }));
      setError(err instanceof Error ? err.message : 'Logo upload failed.');
    }
  };

  const handleAgencyProofUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploadPct((p) => ({ ...p, proof: 5 }));
    try {
      const res = await uploadToCloudinary(file, (pct) => setUploadPct((p) => ({ ...p, proof: pct })));
      setAgProofUrl(res.secure_url);
      setUploadPct((p) => ({ ...p, proof: null }));
    } catch (err) {
      setUploadPct((p) => ({ ...p, proof: null }));
      setError(err instanceof Error ? err.message : 'Proof document upload failed.');
    }
  };

  const handleRegisterAgency = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!agName.trim() || !agOwner.trim() || !agEmail.trim() || !agPassword.trim() || !agPhone.trim()) {
      setError('Please fill all required agency details.');
      return;
    }
    if (!agProofUrl) {
      setError('Please upload your Business Registration / KYC Proof Document to Cloudinary.');
      return;
    }
    registerAgencyAccount({
      name: agName,
      companyType: agType,
      ownerName: agOwner,
      email: agEmail,
      password: agPassword,
      phone: agPhone,
      whatsapp: agWhatsapp || agPhone,
      district: agDistrict,
      taluk: agTaluk,
      categories: agCategories,
      servicePackages: agPackages,
      description: agDescription || `${agType} serving ${agTaluk} and surrounding Kerala taluks.`,
      gstin: agGstin,
      logoUrl: agLogoUrl,
      proofDocUrl: agProofUrl,
      allowedDistricts: agAllowedDistricts,
    });
    navigate('/agency');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <div className="pb-6 border-b border-slate-200/80 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#8E6D2F]">
            Family, NRI & Partner Portal Access
          </p>
          <h1 className="mt-1 font-serif text-3xl sm:text-5xl font-semibold text-[#1E293B]">
            Sign In or Register
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Dedicated access for Verified Kerala Funeral Agencies and Family / NRI Member Accounts.
          </p>
        </div>

        {currentUser && currentUser.role !== 'super_admin' && (
          <div className="flex items-center gap-3 text-xs bg-white border border-slate-200 rounded-xl px-4 py-2.5">
            <div>
              <span className="text-slate-500 block">Signed in as</span>
              <strong className="text-[#1E293B]">{currentUser.name}</strong>
            </div>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1 text-slate-500 hover:text-red-700 font-semibold cursor-pointer pl-2 border-l border-slate-200"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        )}
      </div>

      {/* 1-Click Quick Demo Switcher (Family & Agency Only) */}
      <section className="space-y-3">
        <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-500">
          Quick Demo Access
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => handleQuickDemo('family')}
            className="text-left bg-white border border-slate-200/90 hover:border-[#B0893E] rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors cursor-pointer group"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Users className="w-5 h-5 text-[#B0893E]" />
                <span className="text-[11px] font-semibold text-[#15803D]">Open Family Account →</span>
              </div>
              <h3 className="font-serif text-xl font-semibold text-[#1E293B] group-hover:text-[#B0893E] transition-colors">
                User (Family / NRI / Public)
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Track submitted obituaries, manage bookings, NRI coordination desk & Instant Family Takedown.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500">
              <span className="font-medium text-[#1E293B] block truncate">{DEMO_USERS.family.name}</span>
              <span className="tabular-nums">{DEMO_USERS.family.phone}</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleQuickDemo('agency')}
            className="text-left bg-white border border-slate-200/90 hover:border-[#B0893E] rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors cursor-pointer group"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Building2 className="w-5 h-5 text-[#B0893E]" />
                <span className="text-[11px] font-semibold text-[#15803D]">Open Agency Portal →</span>
              </div>
              <h3 className="font-serif text-xl font-semibold text-[#1E293B] group-hover:text-[#B0893E] transition-colors">
                Agency / Event Company
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Live Available/Busy toggle, District-Locked posting, service booking inbox & GST billing.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500">
              <span className="font-medium text-[#1E293B] block truncate">{DEMO_USERS.agency.name}</span>
              <span className="tabular-nums">{DEMO_USERS.agency.phone}</span>
            </div>
          </button>
        </div>
      </section>

      {/* Mode Switch Tabs: Sign In | Register Family | Register Agency */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200/80 pb-3">
        {[
          { id: 'signin' as AuthMode, label: 'Sign In (OTP / Password)' },
          { id: 'register_family' as AuthMode, label: 'Register Family / NRI Account' },
          { id: 'register_agency' as AuthMode, label: 'Register Funeral Agency / Partner' },
        ].map((tabItem) => (
          <button
            key={tabItem.id}
            type="button"
            onClick={() => {
              setMode(tabItem.id);
              setError(null);
            }}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
              mode === tabItem.id
                ? 'bg-[#1E293B] text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:border-[#B0893E]'
            }`}
          >
            {tabItem.label}
          </button>
        ))}
      </div>

      {/* MODE 1: SIGN IN */}
      {mode === 'signin' && (
        <section className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 max-w-2xl">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100">
            <h2 className="font-serif text-2xl font-semibold text-[#1E293B]">
              Mobile OTP or Email Sign In
            </h2>
            <div className="inline-flex p-0.5 rounded-lg bg-[#FAF9F6] border border-slate-200 text-xs">
              <button
                type="button"
                onClick={() => {
                  setAuthMethod('otp');
                  setIdentifier(DEMO_USERS[selectedRole].phone);
                  setOtpSent(false);
                  setError(null);
                }}
                className={`px-3 py-1.5 rounded-md font-semibold flex items-center gap-1.5 cursor-pointer ${
                  authMethod === 'otp' ? 'bg-white text-[#1E293B] shadow-xs' : 'text-slate-600'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Mobile OTP</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMethod('email');
                  setIdentifier(DEMO_USERS[selectedRole].email);
                  setError(null);
                }}
                className={`px-3 py-1.5 rounded-md font-semibold flex items-center gap-1.5 cursor-pointer ${
                  authMethod === 'email' ? 'bg-white text-[#1E293B] shadow-xs' : 'text-slate-600'
                }`}
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Email / Password</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleSignIn} className="mt-5 space-y-5">
            <div>
              <span className="block text-xs font-semibold text-slate-600 mb-2">Select Portal Type</span>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { role: 'family', label: 'Family / NRI User' },
                    { role: 'agency', label: 'Funeral Agency / Partner' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.role}
                    type="button"
                    onClick={() => handleRoleSwitch(item.role)}
                    className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                      selectedRole === item.role
                        ? 'bg-[#1E293B] text-white border-[#1E293B]'
                        : 'bg-[#FAF9F6] text-slate-700 border-slate-200 hover:border-[#B0893E]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                {authMethod === 'otp' ? 'Registered Mobile Number' : 'Registered Email or Phone'}
              </label>
              <input
                type={authMethod === 'otp' ? 'tel' : 'text'}
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg focus:bg-white focus:border-[#B0893E]"
              />
            </div>

            {authMethod === 'otp' ? (
              otpSent && (
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-600">
                    Enter 6-Digit OTP (Demo Code: <strong className="text-[#8E6D2F] tabular-nums">{DEMO_LOGIN_OTP}</strong>)
                  </label>
                  <input
                    type="text"
                    required
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="123456"
                    className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#FAF9F6] border border-slate-200 rounded-lg focus:bg-white focus:border-[#B0893E]"
                  />
                </div>
              )
            ) : (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg focus:bg-white focus:border-[#B0893E]"
                />
              </div>
            )}

            {error && <p className="text-xs font-medium text-red-700">{error}</p>}

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1E293B] hover:bg-[#334155] rounded-lg transition-colors cursor-pointer"
            >
              <span>
                {authMethod === 'otp' && !otpSent ? 'Send Verification OTP' : 'Sign In & Open Dashboard'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </section>
      )}

      {/* MODE 2: REGISTER FAMILY / NRI USER */}
      {mode === 'register_family' && (
        <section className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 max-w-2xl">
          <h2 className="font-serif text-2xl font-semibold text-[#1E293B] pb-4 border-b border-slate-100">
            Create Family / NRI Memorial Account
          </h2>
          <form onSubmit={handleRegisterFamily} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={famName}
                  onChange={(e) => setFamName(e.target.value)}
                  placeholder="e.g., Dr. Kurian Thomas"
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Mobile / WhatsApp *</label>
                <input
                  type="tel"
                  required
                  value={famPhone}
                  onChange={(e) => setFamPhone(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={famEmail}
                  onChange={(e) => setFamEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Create Password *</label>
                <input
                  type="password"
                  required
                  value={famPassword}
                  onChange={(e) => setFamPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Home District in Kerala</label>
                <select
                  value={famDistrict}
                  onChange={(e) => setFamDistrict(e.target.value as DistrictId)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                >
                  {KERALA_DISTRICTS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d[language]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Current City / Country</label>
                <input
                  type="text"
                  value={famLocation}
                  onChange={(e) => setFamLocation(e.target.value)}
                  placeholder="Kottayam / Dubai / UK"
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            {error && <p className="text-xs font-medium text-red-700">{error}</p>}

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg cursor-pointer"
            >
              <span>Create Account & Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </section>
      )}

      {/* MODE 3: REGISTER AGENCY / EVENT COMPANY */}
      {mode === 'register_agency' && (
        <section className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8">
          <div className="pb-4 border-b border-slate-100">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1E293B]">
              Register Funeral Agency / Service Partner
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Launch Offer: <strong>3-Month Free Trial</strong> upon KYC approval. Upload your agency logo and business registration proof below.
            </p>
          </div>

          <form onSubmit={handleRegisterAgency} className="mt-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Agency / Company Name *</label>
                <input
                  type="text"
                  required
                  value={agName}
                  onChange={(e) => setAgName(e.target.value)}
                  placeholder="e.g., Travancore Funeral Care"
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Partner Type *</label>
                <select
                  value={agType}
                  onChange={(e) => setAgType(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                >
                  <option>Complete Funeral Event Care</option>
                  <option>AC Hearse & Ambulance Service</option>
                  <option>Pandal, Sound & Memorial Florist</option>
                  <option>Live Streaming & Memorial Video Crew</option>
                  <option>Airport Repatriation Specialist</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Owner / Coordinator Name *</label>
                <input
                  type="text"
                  required
                  value={agOwner}
                  onChange={(e) => setAgOwner(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Official Email *</label>
                <input
                  type="email"
                  required
                  value={agEmail}
                  onChange={(e) => setAgEmail(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Portal Password *</label>
                <input
                  type="password"
                  required
                  value={agPassword}
                  onChange={(e) => setAgPassword(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">GSTIN / License No.</label>
                <input
                  type="text"
                  value={agGstin}
                  onChange={(e) => setAgGstin(e.target.value)}
                  placeholder="32AAKCM..."
                  className="w-full px-3 py-2 text-sm font-mono bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">24x7 Phone *</label>
                <input
                  type="tel"
                  required
                  value={agPhone}
                  onChange={(e) => setAgPhone(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">WhatsApp Number</label>
                <input
                  type="tel"
                  value={agWhatsapp}
                  onChange={(e) => setAgWhatsapp(e.target.value)}
                  placeholder="9198470..."
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Primary District</label>
                <select
                  value={agDistrict}
                  onChange={(e) => {
                    const nextD = e.target.value as DistrictId;
                    setAgDistrict(nextD);
                    if (!agAllowedDistricts.includes(nextD)) {
                      setAgAllowedDistricts((prev) => [...prev, nextD]);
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
                <label className="block text-xs font-semibold text-slate-600 mb-1">Taluk / Hub Town</label>
                <input
                  type="text"
                  value={agTaluk}
                  onChange={(e) => setAgTaluk(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            {/* Services Offered */}
            <div>
              <span className="block text-xs font-semibold text-slate-600 mb-2">Services Offered</span>
              <div className="flex flex-wrap gap-2">
                {SERVICE_OPTIONS.map((srv) => {
                  const active = agCategories.includes(srv.id);
                  return (
                    <button
                      key={srv.id}
                      type="button"
                      onClick={() =>
                        setAgCategories((prev) =>
                          active ? (prev.length > 1 ? prev.filter((c) => c !== srv.id) : prev) : [...prev, srv.id]
                        )
                      }
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                        active
                          ? 'bg-[#1E293B] text-white border-[#1E293B]'
                          : 'bg-[#FAF9F6] text-slate-600 border-slate-200'
                      }`}
                    >
                      {active ? '✓ ' : ''}
                      {srv.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Requested Districts */}
            <div>
              <span className="block text-xs font-semibold text-slate-600 mb-2">
                Requested Service Districts (Admin Verifies Jurisdiction)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {KERALA_DISTRICTS.map((d) => {
                  const checked = agAllowedDistricts.includes(d.id);
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() =>
                        setAgAllowedDistricts((prev) =>
                          checked ? (prev.length > 1 ? prev.filter((x) => x !== d.id) : prev) : [...prev, d.id]
                        )
                      }
                      className={`px-2.5 py-1 text-[11px] font-medium rounded-md border cursor-pointer ${
                        checked
                          ? 'bg-[#1E293B] text-white border-[#1E293B]'
                          : 'bg-[#FAF9F6] text-slate-600 border-slate-200'
                      }`}
                    >
                      {checked ? '✓ ' : ''}
                      {d.en}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Transparent Rate Card / Service Packages *
                </label>
                <input
                  type="text"
                  required
                  value={agPackages}
                  onChange={(e) => setAgPackages(e.target.value)}
                  placeholder="e.g., AC Hearse ₹2,400 base | Freezer Box ₹1,800/day"
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Short Description</label>
                <input
                  type="text"
                  value={agDescription}
                  onChange={(e) => setAgDescription(e.target.value)}
                  placeholder="24x7 dignified funeral logistics..."
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            {/* Cloudinary Logo & Proof Upload */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-[#FAF9F6] border border-slate-200/80 space-y-2">
                <label className="block text-xs font-semibold text-[#1E293B]">
                  Company Logo / Vehicle Photo (Optional — Cloudinary)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAgencyLogoUpload}
                  className="block w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-slate-300 file:text-xs file:font-semibold file:bg-white"
                />
                {typeof uploadPct.logo === 'number' && (
                  <p className="text-[11px] text-[#8E6D2F] font-semibold">Uploading logo: {uploadPct.logo}%</p>
                )}
                {agLogoUrl && (
                  <img src={agLogoUrl} alt="Agency logo preview" className="h-14 rounded-lg border border-slate-200 object-contain bg-white p-1" />
                )}
              </div>

              <div className="p-4 rounded-xl bg-[#FAF9F6] border border-slate-200/80 space-y-2">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-[#1E293B]">
                  <Lock className="w-3.5 h-3.5 text-[#B0893E]" />
                  <span>Business Registration / Trade License Proof * (Confidential)</span>
                </label>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleAgencyProofUpload}
                  className="block w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-slate-300 file:text-xs file:font-semibold file:bg-white"
                />
                {typeof uploadPct.proof === 'number' && (
                  <p className="text-[11px] text-[#8E6D2F] font-semibold">Uploading KYC proof: {uploadPct.proof}%</p>
                )}
                {agProofUrl && (
                  <p className="text-xs font-semibold text-[#15803D] flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" />
                    <span>Confidential Business Proof Uploaded ✓</span>
                  </p>
                )}
              </div>
            </div>

            {error && <p className="text-xs font-medium text-red-700">{error}</p>}

            <button
              type="submit"
              disabled={typeof uploadPct.logo === 'number' || typeof uploadPct.proof === 'number'}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg cursor-pointer disabled:opacity-50"
            >
              <Upload className="w-4 h-4" />
              <span>Register Agency & Start 3-Month Free Trial Review</span>
            </button>
          </form>
        </section>
      )}
    </div>
  );
};
