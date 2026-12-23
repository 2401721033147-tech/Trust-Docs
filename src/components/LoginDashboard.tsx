import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Shield,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';

export interface AuthUser {
  name: string;
  email: string;
  provider: 'app' | 'gmail';
  avatarInitials: string;
}

interface LoginDashboardProps {
  onLoginSuccess: (user: AuthUser) => void;
}

const DEMO_GMAIL_ACCOUNTS = [
  { name: 'Navan M.', email: 'navan.verify@gmail.com', initials: 'NM' },
  { name: 'Priya Sharma', email: 'priya.hr.audit@gmail.com', initials: 'PS' },
];

export const LoginDashboard: React.FC<LoginDashboardProps> = ({
  onLoginSuccess,
}) => {
  const [authTab, setAuthTab] = useState<'app' | 'gmail'>('app');
  const [isRegisterMode, setIsRegisterMode] = useState(false);

  const [fullName, setFullName] = useState('');
  const [appEmail, setAppEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberSession, setRememberSession] = useState(true);

  const [customGmail, setCustomGmail] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-y * 5).toFixed(2)),
      rotateY: Number((x * 5).toFixed(2)),
    });
  };

  const resetTilt = () => setTilt({ rotateX: 0, rotateY: 0 });

  const getInitials = (name: string, email: string) => {
    const source = name.trim() || email.split('@')[0] || 'VW';
    const parts = source.split(/[\s._-]+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return source.slice(0, 2).toUpperCase();
  };

  const handleAppSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!appEmail.trim() || !appEmail.includes('@')) {
      setErrorMsg('Please enter a valid work or personal email address.');
      return;
    }
    if (password.trim().length < 4) {
      setErrorMsg('Password must be at least 4 characters.');
      return;
    }
    if (isRegisterMode && !fullName.trim()) {
      setErrorMsg('Please enter your full name to create an app account.');
      return;
    }

    const displayName =
      fullName.trim() ||
      appEmail
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());

    onLoginSuccess({
      name: displayName,
      email: appEmail.trim(),
      provider: 'app',
      avatarInitials: getInitials(displayName, appEmail),
    });
  };

  const handleDemoAppLogin = () => {
    setErrorMsg(null);
    onLoginSuccess({
      name: 'Alex Morgan',
      email: 'alex.morgan@veriwork.app',
      provider: 'app',
      avatarInitials: 'AM',
    });
  };

  const handleGmailQuickSelect = (acc: {
    name: string;
    email: string;
    initials: string;
  }) => {
    setErrorMsg(null);
    onLoginSuccess({
      name: acc.name,
      email: acc.email,
      provider: 'gmail',
      avatarInitials: acc.initials,
    });
  };

  const handleCustomGmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const trimmed = customGmail.trim().toLowerCase();
    if (!trimmed || !trimmed.endsWith('@gmail.com')) {
      setErrorMsg('Please enter a valid @gmail.com address.');
      return;
    }
    const localPart = trimmed.split('@')[0];
    const displayName = localPart
      .replace(/[._-]+/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());

    onLoginSuccess({
      name: displayName,
      email: trimmed,
      provider: 'gmail',
      avatarInitials: getInitials(displayName, trimmed),
    });
  };

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center px-4 py-10 text-[#0F172A]">
      {/* Bright Luminous Royal Red + Royal Blue + White Aurora Backdrop */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <motion.div
          animate={{ scale: [1, 1.12, 1], x: [0, 30, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-32 -left-24 w-[560px] h-[560px] rounded-full bg-[#3B82F6]/30 blur-[120px]"
        />
        <motion.div
          animate={{ scale: [1.06, 0.96, 1.06], x: [0, -24, 0] }}
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -bottom-32 -right-20 w-[560px] h-[560px] rounded-full bg-[#F43F5E]/28 blur-[125px]"
        />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[420px] h-[420px] rounded-full bg-white/70 blur-[110px]" />
      </div>

      {/* Main 3D Bright Frosted Glass Login Dashboard */}
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={resetTilt}
        className="relative z-10 w-full max-w-5xl perspective-1400"
      >
        <motion.div
          initial={{ opacity: 0, y: 28, rotateX: 8 }}
          animate={{
            opacity: 1,
            y: 0,
            rotateX: tilt.rotateX,
            rotateY: tilt.rotateY,
          }}
          transition={{ type: 'spring', stiffness: 140, damping: 20 }}
          className="preserve-3d grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden royal-glass"
        >
          {/* Left Panel: Vibrant Royal Red & Blue Glass Showcase */}
          <div className="lg:col-span-5 relative p-8 sm:p-10 flex flex-col justify-between bg-gradient-to-br from-[#2563EB]/92 via-[#4338CA]/88 to-[#E11D48]/90 text-white overflow-hidden">
            <div className="pointer-events-none absolute -top-16 -right-16 w-52 h-52 rounded-full bg-white/20 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-16 -left-16 w-52 h-52 rounded-full bg-[#FB7185]/35 blur-2xl" />

            <div className="relative z-10 space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/20 border border-white/35 backdrop-blur-md text-xs font-semibold tracking-wide text-white shadow-sm">
                <Shield className="w-4 h-4 text-white" />
                <span>VERIWORK ROYAL PORTAL</span>
              </div>

              <div>
                <h1 className="text-3xl sm:text-4xl font-bold font-display tracking-tight text-white leading-tight">
                  Verify Before{' '}
                  <span className="underline decoration-white/50 decoration-2 underline-offset-4">
                    You Trust.
                  </span>
                </h1>
                <p className="text-sm text-white/90 mt-3 leading-relaxed">
                  Sign in to access AI-powered offer letter screening, certificate
                  forensics, and real-time risk classification.
                </p>
              </div>
            </div>

            {/* 3D Floating Glass Metric Tiles */}
            <div className="relative z-10 my-8 space-y-3 preserve-3d">
              <motion.div
                whileHover={{ translateZ: 16, scale: 1.02 }}
                className="p-3.5 rounded-2xl bg-white/18 backdrop-blur-md border border-white/35 flex items-center gap-3.5 shadow-lg"
              >
                <div className="w-9 h-9 rounded-xl bg-white/25 border border-white/40 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4 text-white" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-white">
                    SVM + Rule Engine Forensics
                  </div>
                  <div className="text-[11px] text-white/85">
                    17,880 EMSCAD postings benchmarked (0.81 F1)
                  </div>
                </div>
              </motion.div>

              <motion.div
                whileHover={{ translateZ: 16, scale: 1.02 }}
                className="p-3.5 rounded-2xl bg-white/18 backdrop-blur-md border border-white/35 flex items-center gap-3.5 shadow-lg"
              >
                <div className="w-9 h-9 rounded-xl bg-white/25 border border-white/40 flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-white">
                    PDF & Certificate Tampering Scan
                  </div>
                  <div className="text-[11px] text-white/85">
                    Instant metadata, QR, and advance-fee detection
                  </div>
                </div>
              </motion.div>
            </div>

            <div className="relative z-10 flex items-center justify-between text-[11px] text-white/80 pt-4 border-t border-white/25">
              <span>Dual Auth: App + Gmail</span>
              <span className="font-mono font-semibold text-white">
                Royal Glass UI
              </span>
            </div>
          </div>

          {/* Right Panel: Bright Frosted White Glass Login Controls */}
          <div className="lg:col-span-7 p-8 sm:p-10 bg-white/65 backdrop-blur-2xl flex flex-col justify-center">
            <div className="mb-6">
              <h2 className="text-2xl font-bold font-display text-[#0F172A]">
                Sign In Dashboard
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Choose App Login or your Gmail Account to enter VeriWork
              </p>
            </div>

            {/* Dual Login Mode Switcher */}
            <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-white/75 border border-white shadow-inner mb-6">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('app');
                  setErrorMsg(null);
                }}
                className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  authTab === 'app'
                    ? 'bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] text-white shadow-md'
                    : 'text-slate-600 hover:text-[#0F172A] hover:bg-white/70'
                }`}
              >
                <Lock className="w-3.5 h-3.5" />
                <span>App Login</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthTab('gmail');
                  setErrorMsg(null);
                }}
                className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  authTab === 'gmail'
                    ? 'bg-gradient-to-r from-[#E11D48] to-[#BE123C] text-white shadow-md'
                    : 'text-slate-600 hover:text-[#0F172A] hover:bg-white/70'
                }`}
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Gmail Account Login</span>
              </button>
            </div>

            {errorMsg && (
              <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-[#E11D48]/10 border border-[#E11D48]/30 text-xs font-medium text-[#BE123C]">
                {errorMsg}
              </div>
            )}

            {authTab === 'app' ? (
              <form onSubmit={handleAppSubmit} className="space-y-4">
                {isRegisterMode && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Alex Morgan"
                        className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl bg-white/85 border border-slate-200/90 text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    App Email / Username
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={appEmail}
                      onChange={(e) => setAppEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl bg-white/85 border border-slate-200/90 text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl bg-white/85 border border-slate-200/90 text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0F172A] cursor-pointer"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-600">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberSession}
                      onChange={(e) => setRememberSession(e.target.checked)}
                      className="rounded border-slate-300 accent-[#2563EB]"
                    />
                    <span>Keep me signed in</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => setIsRegisterMode((prev) => !prev)}
                    className="text-[#2563EB] hover:text-[#E11D48] font-semibold cursor-pointer transition-colors"
                  >
                    {isRegisterMode ? 'Already have an account?' : 'Create App Account'}
                  </button>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 px-4 rounded-xl text-sm font-semibold text-white royal-gradient-btn flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <span>
                    {isRegisterMode ? 'Create Account & Enter' : 'Sign In to VeriWork'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="relative flex items-center py-1">
                  <div className="flex-grow border-t border-slate-200/80" />
                  <span className="px-3 text-[11px] text-slate-500 uppercase tracking-wider font-medium">
                    or quick access
                  </span>
                  <div className="flex-grow border-t border-slate-200/80" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={handleDemoAppLogin}
                    className="py-2.5 px-3.5 rounded-xl bg-white/85 hover:bg-white border border-[#2563EB]/25 text-xs font-semibold text-[#1D4ED8] flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#2563EB]" />
                    <span>Instant Demo App Login</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAuthTab('gmail')}
                    className="py-2.5 px-3.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-[#0F172A] flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
                  >
                    <GoogleMark />
                    <span>Continue with Gmail</span>
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-5">
                <div className="p-4 rounded-2xl bg-white/80 border border-white shadow-sm space-y-3">
                  <div className="flex items-center gap-2.5 text-xs font-semibold text-[#0F172A]">
                    <GoogleMark />
                    <span>Select a Gmail Account</span>
                  </div>

                  <div className="space-y-2">
                    {DEMO_GMAIL_ACCOUNTS.map((acc) => (
                      <button
                        key={acc.email}
                        type="button"
                        onClick={() => handleGmailQuickSelect(acc)}
                        className="w-full p-3 rounded-xl bg-white/90 hover:bg-white border border-slate-200/80 hover:border-[#2563EB]/50 flex items-center justify-between gap-3 transition-all shadow-xs cursor-pointer text-left"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#E11D48] to-[#2563EB] flex items-center justify-center text-xs font-bold text-white shadow-sm">
                            {acc.initials}
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-[#0F172A]">
                              {acc.name}
                            </div>
                            <div className="text-xs text-slate-500">{acc.email}</div>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400" />
                      </button>
                    ))}
                  </div>
                </div>

                <form onSubmit={handleCustomGmailSubmit} className="space-y-3">
                  <label className="block text-xs font-semibold text-slate-700">
                    Or enter your Gmail address
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="email"
                      value={customGmail}
                      onChange={(e) => setCustomGmail(e.target.value)}
                      placeholder="yourname@gmail.com"
                      className="flex-1 px-4 py-2.5 text-sm rounded-xl bg-white/85 border border-slate-200 text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#E11D48] focus:ring-2 focus:ring-[#E11D48]/20"
                    />
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white royal-gradient-btn whitespace-nowrap cursor-pointer"
                    >
                      Sign In with Gmail
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

function GoogleMark() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 5c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.09 14.97 0 12 0 7.39 0 3.4 2.64 1.46 6.5l3.66 2.84C6 6.72 8.75 5 12 5z"
      />
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.52-1.14 2.8-2.4 3.66l3.73 2.9c2.18-2.01 3.69-4.97 3.69-8.8z"
      />
      <path
        fill="#FBBC05"
        d="M5.12 14.66A7.12 7.12 0 0 1 4.75 12c0-.93.16-1.82.37-2.66L1.46 6.5A11.98 11.98 0 0 0 0 12c0 1.93.46 3.76 1.46 5.5l3.66-2.84z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.73-2.9c-1.07.72-2.44 1.15-4.21 1.15-3.25 0-6-2.19-7-5.15l-3.66 2.84C3.4 21.36 7.39 24 12 24z"
      />
    </svg>
  );
}
