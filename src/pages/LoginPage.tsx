import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Building2, Users, Smartphone, Mail, ArrowRight, LogOut } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { UserRole } from '../types/portal';
import { DEMO_USERS } from '../data/prompt2SeedData';

const ROLE_CONFIG: {
  role: UserRole;
  title: string;
  subtitle: string;
  route: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  {
    role: 'super_admin',
    title: 'Super Admin',
    subtitle: '7-Layer Verification Desk, Agency KYC, Geography & Finance',
    route: '/admin',
    icon: ShieldCheck,
  },
  {
    role: 'agency',
    title: 'Agency / Event Company',
    subtitle: 'Live Availability, District-Locked Posting, Bookings & GST Plans',
    route: '/agency',
    icon: Building2,
  },
  {
    role: 'family',
    title: 'User (Family / NRI / Public)',
    subtitle: 'Track Submitted Obituaries, Bookings, NRI Desk & Instant Takedown',
    route: '/account',
    icon: Users,
  },
];

const DEMO_LOGIN_OTP = '123456';

export const LoginPage: React.FC = () => {
  const { currentUser, loginAsRole, logout } = usePortal();
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState<UserRole>('super_admin');
  const [authMethod, setAuthMethod] = useState<'otp' | 'email'>('otp');
  const [identifier, setIdentifier] = useState(DEMO_USERS.super_admin.phone);
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleRoleSwitch = (role: UserRole) => {
    setSelectedRole(role);
    setError(null);
    setOtpSent(false);
    setOtpCode('');
    setIdentifier(authMethod === 'otp' ? DEMO_USERS[role].phone : DEMO_USERS[role].email);
  };

  const handleQuickDemo = (role: UserRole) => {
    loginAsRole(role);
    const target = ROLE_CONFIG.find((r) => r.role === role)?.route || '/';
    navigate(target);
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
    } else if (!identifier.trim() || !password.trim()) {
      setError('Please enter your email and password.');
      return;
    }

    loginAsRole(selectedRole, authMethod === 'otp' ? { phone: identifier } : { email: identifier });
    const target = ROLE_CONFIG.find((r) => r.role === selectedRole)?.route || '/';
    navigate(target);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <div className="pb-6 border-b border-slate-200/80 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#8E6D2F]">
            Unified 3-Tier Portal Access
          </p>
          <h1 className="mt-1 font-serif text-3xl sm:text-5xl font-semibold text-[#1E293B]">
            Sign In to Kerala Memorial
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Role-based access for District Super Admins, Verified Funeral Agencies, and Family / NRI Accounts.
          </p>
        </div>

        {currentUser && (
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

      {/* 1-Click Quick Demo Login Switcher */}
      <section className="space-y-3">
        <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-500">
          1-Click Quick Demo Login Switcher
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {ROLE_CONFIG.map((item) => {
            const Icon = item.icon;
            const demo = DEMO_USERS[item.role];
            return (
              <button
                key={item.role}
                type="button"
                onClick={() => handleQuickDemo(item.role)}
                className="text-left bg-white border border-slate-200/90 hover:border-[#B0893E] rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors cursor-pointer group"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Icon className="w-5 h-5 text-[#B0893E]" />
                    <span className="text-[11px] font-semibold text-[#15803D]">Instant Demo →</span>
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-[#1E293B] group-hover:text-[#B0893E] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.subtitle}</p>
                </div>
                <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500">
                  <span className="font-medium text-[#1E293B] block truncate">{demo.name}</span>
                  <span className="tabular-nums">{demo.phone}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Standard Mobile OTP / Email Login Form */}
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
              <span>Email</span>
            </button>
          </div>
        </div>

        <form onSubmit={handleSignIn} className="mt-5 space-y-5">
          <div>
            <span className="block text-xs font-semibold text-slate-600 mb-2">Select Portal Role</span>
            <div className="grid grid-cols-3 gap-2">
              {ROLE_CONFIG.map((item) => (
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
                  {item.role === 'super_admin'
                    ? 'Super Admin'
                    : item.role === 'agency'
                      ? 'Agency'
                      : 'Family / NRI'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {authMethod === 'otp' ? 'Registered Mobile Number' : 'Registered Email Address'}
            </label>
            <input
              type={authMethod === 'otp' ? 'tel' : 'email'}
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
    </div>
  );
};
