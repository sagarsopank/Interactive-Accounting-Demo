import React, { useState } from 'react';
import {
  ChevronRight,
  Eye,
  EyeOff,
  FileCheck2,
  GraduationCap,
  Lock,
  Play,
  TrendingUp,
  Trophy,
  User,
  UserPlus,
} from 'lucide-react';
import type { AuthUser } from '../types/demo';
import loginPhoto from '../assets/images/disha_exact_login_photo.jpg';
import {
  PrimaryButton,
  SecondaryButton,
  TallyLabBrandMark,
  TallyLabWordmark,
} from './ui/DesignSystem';

interface LoginScreenProps {
  onLogin: (user: AuthUser) => void;
}

const HIGHLIGHTS = [
  { icon: TrendingUp, label: 'Learn & Practice' },
  { icon: FileCheck2, label: 'Assess & Improve' },
  { icon: Trophy, label: 'Get Certified' },
] as const;

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password.trim()) {
      setError('Enter both your email and password, or continue as a guest.');
      return;
    }
    if (!trimmedEmail.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    setError(null);
    const localName = trimmedEmail.split('@')[0] || 'Learner';
    const formattedName = localName.charAt(0).toUpperCase() + localName.slice(1);
    onLogin({
      name: formattedName,
      email: trimmedEmail,
      isGuest: false,
    });
  };

  const handleGuestLogin = () => {
    setError(null);
    onLogin({
      name: 'Guest Learner',
      email: 'guest@tallydemo.local',
      isGuest: true,
    });
  };

  return (
    <div className="h-dvh w-screen overflow-hidden flex bg-white text-[#0B2342]">
      {/* Left White Sign-In Column matching exact reference layout */}
      <section className="w-full md:w-[31.7%] md:min-w-[360px] md:max-w-[465px] h-full relative overflow-y-auto overflow-x-hidden flex flex-col justify-between shrink-0 z-10 bg-white border-r border-[#E6ECF5]">
        {/* Top-left royal blue & golden yellow diagonal swoosh */}
        <svg
          viewBox="0 0 420 140"
          preserveAspectRatio="none"
          className="pointer-events-none absolute top-0 left-0 w-full h-[116px] select-none"
          aria-hidden="true"
        >
          <path d="M0,0 L420,0 L0,136 Z" fill="rgba(220,235,255,0.42)" />
          <path d="M0,0 L288,0 L0,90 Z" fill="#FFC83D" />
          <path d="M0,0 L238,0 L0,76 Z" fill="#0969E8" />
        </svg>

        {/* Bottom-left golden yellow & royal blue diagonal swoosh */}
        <svg
          viewBox="0 0 420 96"
          preserveAspectRatio="none"
          className="pointer-events-none absolute bottom-0 left-0 w-full h-[76px] select-none"
          aria-hidden="true"
        >
          <path d="M0,18 L345,96 L0,96 Z" fill="rgba(220,235,255,0.40)" />
          <path d="M0,26 L265,96 L0,96 Z" fill="#FFC83D" />
          <path d="M0,44 L198,96 L0,96 Z" fill="#0969E8" />
        </svg>

        {/* Centered Form Area */}
        <div className="relative z-10 flex-1 flex flex-col justify-center px-8 sm:px-10 py-10">
          <div className="w-full max-w-[332px] mx-auto tp-enter">
            {/* Disha Computer Wordmark + Tally Prime GST Course */}
            <div className="flex justify-center mb-9">
              <TallyLabWordmark
                variant="light"
                size="lg"
                subtitle="Tally Prime GST Course"
              />
            </div>

            {/* Welcome Back Heading */}
            <div className="text-center mb-7">
              <h1 className="font-display text-[32px] sm:text-[34px] font-extrabold text-[#0B2342] tracking-[-0.025em] leading-tight">
                Welcome Back
              </h1>
              <p className="text-[14px] font-medium text-[#5E738E] mt-2">
                Sign in to your training account
              </p>
            </div>

            {/* Sign-In Form */}
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#4D6483] pointer-events-none flex items-center">
                  <User className="w-[18px] h-[18px]" strokeWidth={1.9} aria-hidden="true" />
                </span>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  aria-label="Email address"
                  autoComplete="email"
                  className="w-full h-[50px] rounded-full bg-[#EEF3FA] border border-transparent focus:border-[#0969E8] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#0969E8]/15 pl-12 pr-5 text-[14.5px] font-medium text-[#0B2342] placeholder:text-[#637792] transition-colors select-text"
                />
              </div>

              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#4D6483] pointer-events-none flex items-center">
                  <Lock className="w-[18px] h-[18px]" strokeWidth={1.9} aria-hidden="true" />
                </span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  aria-label="Password"
                  autoComplete="current-password"
                  className="w-full h-[50px] rounded-full bg-[#EEF3FA] border border-transparent focus:border-[#0969E8] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#0969E8]/15 pl-12 pr-12 text-[14.5px] font-medium text-[#0B2342] placeholder:text-[#637792] transition-colors select-text"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center text-[#3D5678] hover:text-[#0B2342] hover:bg-[#DFE8F5] cursor-pointer transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-[18px] h-[18px]" strokeWidth={2} aria-hidden="true" />
                  ) : (
                    <Eye className="w-[18px] h-[18px]" strokeWidth={2} aria-hidden="true" />
                  )}
                </button>
              </div>

              {error && (
                <p
                  role="alert"
                  className="text-[12.5px] font-semibold text-[#0B2342] bg-[#FFC83D]/20 border border-[#FFC83D] rounded-2xl px-4 py-2 text-center"
                >
                  {error}
                </p>
              )}

              <PrimaryButton
                type="submit"
                size="lg"
                className="w-full h-[50px] relative mt-2 bg-gradient-to-r from-[#0A6EF0] to-[#005CE6] shadow-[0_8px_22px_rgba(9,105,232,0.28)]"
              >
                <span className="tracking-[0.06em] font-bold text-[14px]">LOGIN</span>
                <ChevronRight
                  className="w-4 h-4 absolute right-5"
                  strokeWidth={2.5}
                  aria-hidden="true"
                />
              </PrimaryButton>
            </form>

            {/* OR Divider */}
            <div className="flex items-center gap-3.5 my-5">
              <div className="flex-1 h-px bg-[#E6ECF5]" />
              <span className="text-[11.5px] font-bold text-[#617691] uppercase tracking-[0.08em]">
                OR
              </span>
              <div className="flex-1 h-px bg-[#E6ECF5]" />
            </div>

            {/* Continue as Guest Button */}
            <SecondaryButton
              type="button"
              size="lg"
              onClick={handleGuestLogin}
              className="w-full h-[50px] relative bg-white border-[#E2EAF5] text-[#0B2342] font-bold shadow-[0_3px_12px_rgba(11,35,66,0.04)]"
            >
              <UserPlus
                className="w-[18px] h-[18px] text-[#0969E8]"
                strokeWidth={2.2}
                aria-hidden="true"
              />
              <span>Continue as Guest</span>
              <ChevronRight
                className="w-4 h-4 text-[#0B2342]/75 absolute right-5"
                strokeWidth={2.5}
                aria-hidden="true"
              />
            </SecondaryButton>
          </div>
        </div>

        {/* Bottom Demo Quick Link */}
        <footer className="relative z-10 px-6 pb-9 pt-2 text-center shrink-0">
          <button
            type="button"
            onClick={handleGuestLogin}
            className="inline-flex items-center gap-2 group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0969E8] rounded-full px-3 py-1 transition-colors hover:bg-[#F3F7FD]"
          >
            <span className="w-6 h-6 rounded-[7px] bg-[#0B2342] flex items-center justify-center shadow-xs">
              <Play className="w-3 h-3 text-white fill-white ml-0.5" aria-hidden="true" />
            </span>
            <span className="text-[13.5px] font-bold text-[#0B2342] group-hover:text-[#0969E8] transition-colors whitespace-nowrap">
              Tally Prime GST Demo
            </span>
          </button>
          <p className="text-[12px] font-medium text-[#60748E] mt-1">
            Explore practical lessons before you start.
          </p>
        </footer>
      </section>

      {/* Right Full-Bleed Disha Computers Photo + Rounded Navy Footer Card */}
      <section className="hidden md:flex flex-col flex-1 min-w-0 h-full relative overflow-hidden bg-[#D9DFE8]">
        {/* Exact Photo Area */}
        <div className="relative flex-1 min-h-0 overflow-hidden">
          {!imgFailed ? (
            <img
              src={loginPhoto}
              alt="Two smiling young women and a young man collaborating at a computer inside Disha Computers training center under a Disha Computers landscape banner"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="absolute inset-0 w-full h-full object-cover object-[56%_22%] select-none pointer-events-none"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#0969E8] via-[#0B2342] to-[#071A33] flex items-center justify-center p-10 text-white">
              <div className="text-center space-y-3">
                <TallyLabBrandMark size="lg" className="mx-auto" />
                <p className="text-2xl font-extrabold tracking-tight">Disha Computer</p>
                <p className="text-sm text-[#BFD8F8]">Tally Prime GST Course</p>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Deep Navy Rounded-Top Card (2 clean rows matching exact reference) */}
        <div className="relative z-10 -mt-5 mx-5 lg:mx-7 rounded-t-[24px] bg-[#0B254A] px-7 lg:px-9 pt-5 pb-5 shadow-[0_-12px_32px_rgba(7,26,51,0.28)] shrink-0">
          {/* Row 1: Icon + Course Title & Subtitle */}
          <div className="flex items-center gap-4 lg:gap-5">
            <span className="w-11 h-11 rounded-[12px] bg-[#2D3E55] flex items-center justify-center shrink-0">
              <GraduationCap className="w-6 h-6 text-[#FFC83D]" strokeWidth={1.9} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-[18px] lg:text-[21px] font-extrabold text-white tracking-[-0.015em] leading-snug truncate">
                Disha Computer · Tally Prime GST Course
              </h2>
              <p className="text-[13px] lg:text-[13.5px] font-normal text-[#CFDFF3] mt-0.5 truncate">
                Accounting groups, ledger creation &amp; practical voucher entries
              </p>
            </div>
          </div>

          {/* Row 2: Three Feature Highlights separated by crisp hairline dividers */}
          <div className="mt-4 flex flex-wrap items-center gap-y-2 gap-x-5 lg:gap-x-7 pl-0.5">
            {HIGHLIGHTS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <React.Fragment key={item.label}>
                  {idx > 0 && (
                    <span className="hidden sm:block h-5 w-px bg-white/20" aria-hidden="true" />
                  )}
                  <div className="flex items-center gap-2 text-white whitespace-nowrap">
                    <Icon
                      className="w-[18px] h-[18px] text-[#FFC83D] shrink-0"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    <span className="text-[13.5px] lg:text-[14px] font-semibold tracking-[0.005em]">
                      {item.label}
                    </span>
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
