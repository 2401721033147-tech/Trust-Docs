import React, { useRef, useState } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  CheckCircle2,
  Cpu,
  FileSearch,
  FileText,
  Lock,
  LogOut,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
} from 'lucide-react';
import heroImage from '../assets/landing-hero.jpg';
import { PageRoute, RiskClassification } from '../types/forensics';
import { AuthUser } from './LoginDashboard';

interface LandingPageProps {
  user: AuthUser;
  onLogout: () => void;
  onNavigate: (page: PageRoute) => void;
  onSelectDemoSample: (sampleId: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  user,
  onLogout,
  onNavigate,
  onSelectDemoSample,
}) => {
  const [previewRisk, setPreviewRisk] = useState<RiskClassification>('RED');
  const heroRef = useRef<HTMLElement | null>(null);

  // Scroll progress for the hero section ONLY — as user scrolls down, the 3D parts
  // animate part by part and the entire hero passes by (does not stick/follow down).
  const { scrollYProgress: heroScrollRaw } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroScroll = useSpring(heroScrollRaw, {
    stiffness: 120,
    damping: 22,
    mass: 0.4,
  });

  // Base full-ratio merged image 3D transforms on scroll
  const baseRotateX = useTransform(heroScroll, [0, 1], [0, 16]);
  const baseRotateY = useTransform(heroScroll, [0, 1], [0, -8]);
  const baseScale = useTransform(heroScroll, [0, 1], [1, 1.07]);
  const baseOpacity = useTransform(heroScroll, [0, 0.85, 1], [1, 0.72, 0.25]);

  // Part-by-part 3D separation transforms as user scrolls down
  const scanX = useTransform(heroScroll, [0, 1], [0, -48]);
  const scanY = useTransform(heroScroll, [0, 1], [0, -34]);
  const scanRotateZ = useTransform(heroScroll, [0, 1], [0, -10]);
  const scanScale = useTransform(heroScroll, [0, 1], [1, 1.12]);

  const cvY = useTransform(heroScroll, [0, 1], [0, -24]);
  const cvRotateY = useTransform(heroScroll, [0, 1], [0, 10]);
  const cvRotateX = useTransform(heroScroll, [0, 1], [0, 12]);
  const cvScale = useTransform(heroScroll, [0, 1], [1, 1.08]);

  const fakeX = useTransform(heroScroll, [0, 1], [0, 56]);
  const fakeY = useTransform(heroScroll, [0, 1], [0, -52]);
  const fakeRotateY = useTransform(heroScroll, [0, 1], [0, -12]);
  const fakeScale = useTransform(heroScroll, [0, 1], [1, 1.16]);

  const verifiedX = useTransform(heroScroll, [0, 1], [0, 32]);
  const verifiedY = useTransform(heroScroll, [0, 1], [0, 42]);
  const verifiedScale = useTransform(heroScroll, [0, 1], [1, 1.14]);

  const textY = useTransform(heroScroll, [0, 1], [0, -60]);
  const textOpacity = useTransform(heroScroll, [0, 0.75, 1], [1, 0.85, 0.2]);

  const previewStates: Record<
    RiskClassification,
    {
      code: RiskClassification;
      label: string;
      sampleId: string;
      filename: string;
      clause: string;
      mlFinding: string;
      ruleFinding: string;
      metaFinding: string;
      summary: string;
    }
  > = {
    GREEN: {
      code: 'GREEN',
      label: 'GREEN – Low Risk',
      sampleId: 'demo-offer-green-03',
      filename: 'SAMPLE_VeridianLabs_SWE_Offer_2026.pdf',
      clause:
        '"Following your technical and HR interviews on March 4, 2026, Veridian Labs India Pvt. Ltd. is pleased to offer you employment as Associate Software Engineer..."',
      mlFinding: 'SVM Classifier: Normal corporate hiring vocabulary (0 fraud tokens)',
      ruleFinding: 'Rule Engine: 0 payment demands · Reimbursement context verified',
      metaFinding: 'Metadata: Microsoft 365 HRIS export · Timestamps aligned',
      summary:
        'No significant warning signs identified. Candidates should still confirm directly through official company channels.',
    },
    AMBER: {
      code: 'AMBER',
      label: 'AMBER – Suspicious / Requires Attention',
      sampleId: 'demo-offer-amber-02',
      filename: 'SAMPLE_CloudVista_Systems_Analyst_Offer.pdf',
      clause:
        '"Urgent response required: You must upload your signed acceptance and identity documents within 12 hours to careers@cloudvista-staffing-partner.net..."',
      mlFinding: 'SVM Classifier: Elevated urgency & compressed response pattern',
      ruleFinding: 'Rule Engine: 12-hour coercive deadline · Reply domain mismatch (.in vs .net)',
      metaFinding: 'Metadata: Secondary PDF modification (+4 days after creation)',
      summary:
        'Requires manual verification before submitting sensitive personal identity documents.',
    },
    RED: {
      code: 'RED',
      label: 'RED – High Risk',
      sampleId: 'demo-offer-red-01',
      filename: 'SAMPLE_ApexGlobal_Associate_Offer_2026.pdf',
      clause:
        '"Immediate payment required: To activate your employee ID and laptop dispatch, pay before joining a refundable deposit of INR 4,500 and a mandatory training fee of INR 2,000..."',
      mlFinding: 'SVM Classifier: High-risk EMSCAD recruitment pattern matched',
      ruleFinding: 'Rule Engine: 4 violations (Security deposit, Training fee, Urgency, @gmail.com)',
      metaFinding: 'Metadata: Consumer graphic editor export · Author stripped',
      summary:
        'Multiple severe advance-fee fraud and domain spoofing indicators detected.',
    },
  };

  const activePreview = previewStates[previewRisk];

  return (
    <div className="min-h-screen text-[#0F172A] flex flex-col overflow-x-hidden">
      {/* Top Bright Frosted Royal Glass Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/75 backdrop-blur-2xl border-b border-white/85 shadow-[0_8px_30px_rgba(37,99,235,0.08)] px-6 lg:px-12 py-3.5 flex items-center justify-between gap-6">
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="text-xl font-bold tracking-tight text-[#0F172A] font-display whitespace-nowrap shrink-0 flex items-center gap-2.5 cursor-pointer"
        >
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#E11D48] to-[#2563EB] flex items-center justify-center shadow-md">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <span>VeriWork</span>
        </button>

        <nav className="hidden lg:flex items-center gap-7 text-sm font-semibold text-slate-600">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="hover:text-[#2563EB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Dashboard
          </button>
          <button
            type="button"
            onClick={() => onNavigate('offer-verification')}
            className="hover:text-[#2563EB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Offer Letters
          </button>
          <button
            type="button"
            onClick={() => onNavigate('certificate-verification')}
            className="hover:text-[#2563EB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Certificates
          </button>
          <button
            type="button"
            onClick={() => onNavigate('how-it-works')}
            className="hover:text-[#2563EB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => onNavigate('about')}
            className="hover:text-[#2563EB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            About
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-white/85 border border-white shadow-xs text-xs">
            <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#E11D48] to-[#2563EB] flex items-center justify-center text-[10px] font-bold text-white">
              {user.avatarInitials}
            </span>
            <span className="text-[#0F172A] font-semibold max-w-[130px] truncate">
              {user.name}
            </span>
            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase bg-[#2563EB]/12 text-[#1D4ED8]">
              {user.provider}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('offer-verification')}
            className="px-4 py-2 text-xs sm:text-sm font-semibold text-white royal-gradient-btn rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            Verify Document
          </button>

          <button
            type="button"
            onClick={onLogout}
            title="Sign Out"
            className="p-2 rounded-xl bg-white/80 hover:bg-[#E11D48]/12 border border-slate-200/80 text-slate-600 hover:text-[#E11D48] transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* HERO SECTION: Full-Ratio Merged 3D Background Image on Royal Sapphire-Crimson Stage (Passes by on Scroll) */}
      <section
        ref={heroRef}
        className="relative w-full overflow-hidden bg-gradient-to-br from-[#1E3A8A] via-[#311042] to-[#9F1239]"
      >
        {/* Luminous Royal Red & Blue Ambient Light Blooms */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 left-1/4 w-[520px] h-[520px] rounded-full bg-[#3B82F6]/35 blur-[130px]" />
          <div className="absolute bottom-10 right-1/5 w-[500px] h-[500px] rounded-full bg-[#F43F5E]/30 blur-[130px]" />
        </div>

        {/* Full-Ratio 16:9 Merged 3D Stage (No separate box — full image ratio preserved) */}
        <div className="relative w-full max-w-[1600px] mx-auto aspect-video min-h-[540px] flex items-center perspective-1400">
          {/* Merged 3D Background Image Layers (Set Part by Part on Scroll) */}
          <motion.div
            style={{
              rotateX: baseRotateX,
              rotateY: baseRotateY,
              scale: baseScale,
              opacity: baseOpacity,
            }}
            className="absolute inset-0 w-full h-full preserve-3d pointer-events-none select-none"
          >
            {/* Base Full-Ratio Merged Layer */}
            <img
              src={heroImage}
              alt=""
              aria-hidden="true"
              className="w-full h-full object-contain mix-blend-screen opacity-95"
              style={{
                WebkitMaskImage:
                  'radial-gradient(ellipse 92% 90% at 54% 50%, black 60%, transparent 100%)',
                maskImage:
                  'radial-gradient(ellipse 92% 90% at 54% 50%, black 60%, transparent 100%)',
              }}
            />

            {/* Part 1: AI Scan Radar & Laser Ring */}
            <motion.img
              src={heroImage}
              alt=""
              aria-hidden="true"
              style={{
                x: scanX,
                y: scanY,
                rotateZ: scanRotateZ,
                scale: scanScale,
                transform: 'translateZ(40px)',
                WebkitMaskImage:
                  'radial-gradient(circle 18% at 36% 37%, black 45%, transparent 100%)',
                maskImage:
                  'radial-gradient(circle 18% at 36% 37%, black 45%, transparent 100%)',
              }}
              className="absolute inset-0 w-full h-full object-contain mix-blend-screen brightness-110"
            />

            {/* Part 2: Holographic Resume (CV) Core */}
            <motion.img
              src={heroImage}
              alt=""
              aria-hidden="true"
              style={{
                y: cvY,
                rotateX: cvRotateX,
                rotateY: cvRotateY,
                scale: cvScale,
                transform: 'translateZ(25px)',
                WebkitMaskImage:
                  'radial-gradient(ellipse 22% 36% at 62% 48%, black 55%, transparent 100%)',
                maskImage:
                  'radial-gradient(ellipse 22% 36% at 62% 48%, black 55%, transparent 100%)',
              }}
              className="absolute inset-0 w-full h-full object-contain mix-blend-screen brightness-110"
            />

            {/* Part 3: Fake Detected & Suspicious Data Alert */}
            <motion.img
              src={heroImage}
              alt=""
              aria-hidden="true"
              style={{
                x: fakeX,
                y: fakeY,
                rotateY: fakeRotateY,
                scale: fakeScale,
                transform: 'translateZ(70px)',
                WebkitMaskImage:
                  'radial-gradient(ellipse 20% 34% at 84% 44%, black 50%, transparent 100%)',
                maskImage:
                  'radial-gradient(ellipse 20% 34% at 84% 44%, black 50%, transparent 100%)',
              }}
              className="absolute inset-0 w-full h-full object-contain mix-blend-screen saturate-150"
            />

            {/* Part 4: Verified Shield & Certification Lock */}
            <motion.img
              src={heroImage}
              alt=""
              aria-hidden="true"
              style={{
                x: verifiedX,
                y: verifiedY,
                scale: verifiedScale,
                transform: 'translateZ(55px)',
                WebkitMaskImage:
                  'radial-gradient(ellipse 16% 14% at 72% 81%, black 55%, transparent 100%)',
                maskImage:
                  'radial-gradient(ellipse 16% 14% at 72% 81%, black 55%, transparent 100%)',
              }}
              className="absolute inset-0 w-full h-full object-contain mix-blend-screen brightness-110"
            />
          </motion.div>

          {/* Left-side readability gradient + smooth bright bottom transition */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1E1B4B]/70 via-[#1E1B4B]/25 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#EEF4FF] via-[#EEF4FF]/45 to-transparent" />

          {/* Hero Foreground Narrative (Left Zone) */}
          <motion.div
            style={{ y: textY, opacity: textOpacity }}
            className="relative z-10 w-full px-6 lg:px-14 py-12 lg:py-20"
          >
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/20 border border-white/35 backdrop-blur-xl text-xs font-semibold text-white mb-5 shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-[#FECDD3]" />
                <span>Royal Forensic Screening · 3D AI Verification</span>
              </div>

              <h1
                className="text-3xl sm:text-5xl lg:text-[52px] font-bold tracking-tight font-display leading-[1.08] text-white mb-5 drop-shadow-sm"
                style={{ textWrap: 'balance' }}
              >
                Don’t Let a{' '}
                <span className="bg-gradient-to-r from-[#FECDD3] via-white to-[#BAE6FD] bg-clip-text text-transparent">
                  Fake Offer
                </span>{' '}
                Define Your Future.
              </h1>

              <p className="text-sm sm:text-base text-white/90 leading-relaxed mb-7 max-w-lg">
                Verify corporate offer letters and certificates with SVM machine
                learning, advance-fee rule forensics, and PDF metadata inspection —
                built to expose tampered credentials before you commit.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 mb-8">
                <button
                  type="button"
                  onClick={() => onNavigate('offer-verification')}
                  className="px-6 py-3 text-sm font-semibold text-white royal-gradient-btn rounded-xl flex items-center gap-2 transition-all cursor-pointer"
                >
                  <span>Verify Offer Letter</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('certificate-verification')}
                  className="px-5 py-3 text-sm font-semibold text-[#0F172A] bg-white/88 hover:bg-white border border-white backdrop-blur-xl rounded-xl transition-all shadow-md cursor-pointer"
                >
                  Verify Certificate
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="px-4 py-3 text-sm font-semibold text-white/95 hover:text-white underline underline-offset-4 transition-colors cursor-pointer"
                >
                  Open Workspace →
                </button>
              </div>

              {/* Compact Quantitative Proof Strip */}
              <div className="grid grid-cols-3 gap-5 pt-5 border-t border-white/25 max-w-md">
                <div>
                  <div className="text-lg sm:text-xl font-bold font-mono tabular-nums text-white">
                    17,880
                  </div>
                  <div className="text-[11px] text-white/80">
                    EMSCAD Postings
                  </div>
                </div>
                <div>
                  <div className="text-lg sm:text-xl font-bold font-mono tabular-nums text-[#BAE6FD]">
                    0.81 F1
                  </div>
                  <div className="text-[11px] text-white/80">
                    SVM Benchmark
                  </div>
                </div>
                <div>
                  <div className="text-lg sm:text-xl font-bold font-mono tabular-nums text-[#FECDD3]">
                    3-Tier
                  </div>
                  <div className="text-[11px] text-white/80">
                    Hybrid Forensics
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 2: Bright Royal Frosted Glass 3D Interactive Risk Classification Preview */}
      <section className="relative px-6 lg:px-12 py-20 max-w-[1360px] mx-auto w-full perspective-1400">
        <motion.div
          initial={{ opacity: 0, y: 48, rotateX: 10 }}
          whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="preserve-3d"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-[#E11D48] mb-2">
                Live Forensic Engine
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold font-display text-[#0F172A]">
                Interactive 3-Tier Risk Classification
              </h2>
              <p className="text-sm text-slate-600 mt-2 max-w-2xl">
                Switch between RED, AMBER, and GREEN screening outcomes to inspect
                how VeriWork combines ML patterns, rule triggers, and PDF metadata.
              </p>
            </div>

            <div className="flex items-center gap-2 p-1.5 rounded-2xl royal-glass-subtle">
              {(['RED', 'AMBER', 'GREEN'] as RiskClassification[]).map((tier) => {
                const isSelected = previewRisk === tier;
                const activeClasses =
                  tier === 'RED'
                    ? 'bg-gradient-to-r from-[#E11D48] to-[#BE123C] text-white shadow-md'
                    : tier === 'AMBER'
                      ? 'bg-amber-500 text-white shadow-md'
                      : 'bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] text-white shadow-md';
                return (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setPreviewRisk(tier)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold tracking-wide transition-all cursor-pointer ${
                      isSelected
                        ? activeClasses
                        : 'text-slate-600 hover:text-[#0F172A] hover:bg-white/60'
                    }`}
                  >
                    {tier}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3D Bright Frosted Royal Glass Preview Card */}
          <motion.div
            whileHover={{ rotateX: 2, rotateY: -2, translateZ: 12 }}
            transition={{ type: 'spring', stiffness: 180, damping: 20 }}
            className="royal-glass rounded-3xl p-6 sm:p-8"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200/70">
              <div className="flex items-center gap-3">
                {activePreview.code === 'RED' && (
                  <ShieldAlert className="w-6 h-6 text-[#E11D48]" />
                )}
                {activePreview.code === 'AMBER' && (
                  <AlertTriangle className="w-6 h-6 text-amber-500" />
                )}
                {activePreview.code === 'GREEN' && (
                  <ShieldCheck className="w-6 h-6 text-[#2563EB]" />
                )}
                <div>
                  <div className="text-base font-bold text-[#0F172A]">
                    {activePreview.label}
                  </div>
                  <div className="text-xs font-mono text-slate-500">
                    {activePreview.filename}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectDemoSample(activePreview.sampleId)}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-white royal-gradient-btn transition-all flex items-center gap-2 self-start sm:self-auto cursor-pointer"
              >
                <span>Open Full Forensic Report</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 p-5 rounded-2xl bg-white/75 border border-white shadow-inner">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Extracted Document Clause
                </div>
                <p className="text-xs sm:text-sm font-mono text-[#0F172A] leading-relaxed">
                  {activePreview.clause}
                </p>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-white/75 border border-[#2563EB]/25 shadow-sm">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#1D4ED8] mb-2">
                    <Cpu className="w-4 h-4" />
                    <span>ML Classifier</span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {activePreview.mlFinding}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-white/75 border border-[#E11D48]/25 shadow-sm">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#BE123C] mb-2">
                    <Sliders className="w-4 h-4" />
                    <span>Rule Engine</span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {activePreview.ruleFinding}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-white/75 border border-slate-200/80 shadow-sm">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#0F172A] mb-2">
                    <Lock className="w-4 h-4 text-[#2563EB]" />
                    <span>PDF Metadata</span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {activePreview.metaFinding}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-200/70 flex items-center gap-2.5 text-xs font-medium text-slate-700">
              <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0" />
              <span>{activePreview.summary}</span>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* SECTION 3: 3D Scrolling Bright Frosted Glass Forensic Capabilities */}
      <section className="px-6 lg:px-12 pb-24 max-w-[1360px] mx-auto w-full perspective-1400">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: FileText,
              title: 'Offer Letter Screening',
              desc: 'Detects advance-fee deposits, coercive 12-hour deadlines, and free-webmail spoofing (@gmail.com) in corporate offer PDFs.',
              accent: 'hover:border-[#E11D48]/60',
              iconBg: 'bg-gradient-to-br from-[#E11D48] to-[#FB7185] text-white shadow-md',
              route: 'offer-verification' as PageRoute,
            },
            {
              icon: Award,
              title: 'Certificate Forensics',
              desc: 'Inspects issuer metadata, QR verification links, and consumer editor tampering signatures across academic & training certificates.',
              accent: 'hover:border-[#2563EB]/60',
              iconBg: 'bg-gradient-to-br from-[#2563EB] to-[#60A5FA] text-white shadow-md',
              route: 'certificate-verification' as PageRoute,
            },
            {
              icon: FileSearch,
              title: 'Explainable Audit Trail',
              desc: 'Every scan produces transparent clause highlights, SVM token weights, and printable forensic reports for placement cells.',
              accent: 'hover:border-[#4338CA]/50',
              iconBg: 'bg-gradient-to-br from-[#1D4ED8] to-[#E11D48] text-white shadow-md',
              route: 'dashboard' as PageRoute,
            },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 40, rotateX: 12 }}
                whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.55, delay: idx * 0.1 }}
                whileHover={{ y: -8, rotateX: 3, rotateY: -2 }}
                onClick={() => onNavigate(item.route)}
                className={`royal-glass rounded-3xl p-6 transition-all cursor-pointer preserve-3d ${item.accent}`}
              >
                <div
                  className={`w-12 h-12 rounded-2xl ${item.iconBg} flex items-center justify-center mb-5`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold font-display text-[#0F172A] mb-2">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-5">
                  {item.desc}
                </p>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2563EB]">
                  <span>Launch Module</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Bright Frosted Glass Footer */}
      <footer className="mt-auto border-t border-white/80 bg-white/65 backdrop-blur-xl px-6 lg:px-12 py-6 text-xs text-slate-600 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="font-medium">
          VeriWork · Royal Forensic Screening Platform · Department of Computer
          Applications (BCA), Madras Christian College
        </div>
        <div>
          Preliminary forensic screening tool — always confirm offers via official
          employer channels.
        </div>
      </footer>
    </div>
  );
};
