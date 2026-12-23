/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  Award,
  Clock,
  FileSearch,
  FileText,
  HelpCircle,
  Home,
  Info,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Shield,
  X,
} from 'lucide-react';
import { AboutPage } from './components/AboutPage';
import { AnalysisResultsPage } from './components/AnalysisResultsPage';
import { CertificateVerificationPage } from './components/CertificateVerificationPage';
import { DashboardPage } from './components/DashboardPage';
import { HistoryPage } from './components/HistoryPage';
import { HowItWorksPage } from './components/HowItWorksPage';
import { LandingPage } from './components/LandingPage';
import { AuthUser, LoginDashboard } from './components/LoginDashboard';
import { OfferVerificationPage } from './components/OfferVerificationPage';
import { SettingsPage } from './components/SettingsPage';
import {
  DEMO_OFFER_SAMPLES,
  INITIAL_DEMO_HISTORY,
} from './services/forensicEngine';
import {
  AppSettings,
  ForensicAnalysisResult,
  PageRoute,
} from './types/forensics';

const STORAGE_KEY_HISTORY = 'veriwork_forensic_history_v1';
const STORAGE_KEY_SETTINGS = 'veriwork_app_settings_v1';
const STORAGE_KEY_AUTH = 'veriwork_auth_user_v1';

const DEFAULT_SETTINGS: AppSettings = {
  maxUploadSizeMB: 10,
  backendApiUrl: 'http://localhost:8000',
  preferLiveBackend: true,
  persistHistoryLocally: true,
  strictRuleContextCheck: true,
};

export default function App() {
  const [authUser, setAuthUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_AUTH);
      return saved ? (JSON.parse(saved) as AuthUser) : null;
    } catch {
      return null;
    }
  });
  const [currentPage, setCurrentPage] = useState<PageRoute>('landing');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SETTINGS);
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [history, setHistory] = useState<ForensicAnalysisResult[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_HISTORY);
      if (saved) {
        const parsed = JSON.parse(saved) as ForensicAnalysisResult[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_DEMO_HISTORY;
  });

  const [activeResult, setActiveResult] = useState<ForensicAnalysisResult>(
    DEMO_OFFER_SAMPLES[0]
  );
  const [backendOnline, setBackendOnline] = useState<boolean>(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  useEffect(() => {
    if (!settings.persistHistoryLocally) return;
    try {
      localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(history));
    } catch {
      // ignore
    }
  }, [history, settings.persistHistoryLocally]);

  const checkBackendHealth = async () => {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 1800);
      const res = await fetch(`${settings.backendApiUrl}/api/health`, {
        signal: controller.signal,
      });
      clearTimeout(timeout);
      setBackendOnline(res.ok);
    } catch {
      setBackendOnline(false);
    }
  };

  useEffect(() => {
    checkBackendHealth();
  }, []);

  const handleNavigate = (page: PageRoute) => {
    setCurrentPage(page);
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAnalysisComplete = (result: ForensicAnalysisResult) => {
    setActiveResult(result);
    if (!result.isDemoSample) {
      setHistory((prev) => [result, ...prev.filter((r) => r.id !== result.id)]);
    }
    handleNavigate('analysis-results');
  };

  const handleSelectDemoSampleById = (sampleId: string) => {
    const found = history.find((h) => h.id === sampleId) || DEMO_OFFER_SAMPLES[0];
    setActiveResult(found);
    handleNavigate('analysis-results');
  };

  const handleViewReport = (record: ForensicAnalysisResult) => {
    setActiveResult(record);
    handleNavigate('analysis-results');
  };

  const handleClearUserHistory = () => {
    setHistory(INITIAL_DEMO_HISTORY);
  };

  const handleResetAllData = () => {
    setHistory(INITIAL_DEMO_HISTORY);
    setSettings(DEFAULT_SETTINGS);
    try {
      localStorage.removeItem(STORAGE_KEY_HISTORY);
      localStorage.removeItem(STORAGE_KEY_SETTINGS);
    } catch {
      // ignore
    }
  };

  const handleLoginSuccess = (user: AuthUser) => {
    setAuthUser(user);
    setCurrentPage('landing');
    try {
      localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(user));
    } catch {
      // ignore
    }
  };

  const handleLogout = () => {
    setAuthUser(null);
    setCurrentPage('landing');
    try {
      localStorage.removeItem(STORAGE_KEY_AUTH);
    } catch {
      // ignore
    }
  };

  if (!authUser) {
    return <LoginDashboard onLoginSuccess={handleLoginSuccess} />;
  }

  if (currentPage === 'landing') {
    return (
      <LandingPage
        user={authUser}
        onLogout={handleLogout}
        onNavigate={handleNavigate}
        onSelectDemoSample={handleSelectDemoSampleById}
      />
    );
  }

  const navItems: Array<{
    id: PageRoute;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    {
      id: 'offer-verification',
      label: 'Offer Letter Verification',
      icon: FileText,
    },
    {
      id: 'certificate-verification',
      label: 'Certificate Verification',
      icon: Award,
    },
    { id: 'analysis-results', label: 'Analysis Results', icon: FileSearch },
    { id: 'history', label: 'Verification History', icon: Clock },
    { id: 'how-it-works', label: 'How It Works', icon: HelpCircle },
    { id: 'about', label: 'About VeriWork', icon: Info },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const activeNavTitle =
    navItems.find((n) => n.id === currentPage)?.label || 'Workspace';

  return (
    <div className="min-h-screen text-[#0F172A] flex royal-workspace">
      {/* Desktop Sidebar Navigation (260px width) - Bright Frosted Royal Glass */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white/75 backdrop-blur-2xl text-[#0F172A] border-r border-white/85 shadow-[8px_0_32px_rgba(37,99,235,0.08)] no-print">
        <div className="px-6 py-5 border-b border-slate-200/70 flex items-center justify-between">
          <button
            type="button"
            onClick={() => handleNavigate('landing')}
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight font-display text-[#0F172A] cursor-pointer"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#E11D48] to-[#2563EB] flex items-center justify-center shadow-sm">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <span>VeriWork</span>
          </button>
        </div>

        <div className="px-6 py-3 border-b border-slate-200/70 text-[11px] text-slate-500 flex items-center justify-between">
          <span className="font-medium">Verify Before You Trust.</span>
          <span className="px-2 py-0.5 rounded-full bg-[#2563EB]/12 text-[10px] font-bold uppercase text-[#1D4ED8]">
            {authUser.provider}
          </span>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-[#E11D48] to-[#2563EB] text-white shadow-md'
                    : 'text-slate-600 hover:bg-white/85 hover:text-[#0F172A]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom Mode Status, User Profile & Back to Landing */}
        <div className="p-4 border-t border-slate-200/70 space-y-3 text-xs">
          <div className="p-3 rounded-xl bg-white/80 border border-white shadow-xs text-[#0F172A] flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#E11D48] to-[#2563EB] flex items-center justify-center text-[11px] font-bold text-white shrink-0">
              {authUser.avatarInitials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-[#0F172A] truncate">{authUser.name}</div>
              <div className="text-[10px] text-slate-500 truncate">{authUser.email}</div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-white/70 border border-white text-slate-600">
            <div className="text-[11px] text-slate-500">Execution Mode</div>
            <div className="font-semibold text-[#0F172A] mt-0.5">
              {backendOnline && settings.preferLiveBackend
                ? 'Mode A · Live Python Backend'
                : 'Mode B · Client & Demo Mode'}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleNavigate('landing')}
              className="py-2 px-2.5 text-xs font-semibold text-slate-700 hover:text-[#0F172A] bg-white/80 hover:bg-white border border-slate-200/80 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="py-2 px-2.5 text-xs font-semibold text-[#BE123C] hover:text-white bg-[#E11D48]/10 hover:bg-[#E11D48] border border-[#E11D48]/25 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="relative w-72 max-w-xs bg-[#101827] text-white h-full flex flex-col z-10">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2 text-lg font-bold font-display">
                <Shield className="w-5 h-5 text-[#3B82F6]" />
                <span>VeriWork</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-semibold rounded-lg transition-colors ${
                      isActive
                        ? 'bg-[#3B82F6] text-white'
                        : 'text-slate-300 hover:bg-[#1E293B]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => handleNavigate('landing')}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-semibold text-slate-400 hover:text-white rounded-lg mt-4"
              >
                <Home className="w-4 h-4 shrink-0" />
                <span>Landing Page</span>
              </button>
            </nav>
          </div>
        </div>
      )}

      {/* Main Content Viewport */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Workspace Header */}
        <header className="sticky top-0 z-20 bg-white/75 backdrop-blur-2xl border-b border-white/85 shadow-[0_4px_24px_rgba(37,99,235,0.06)] px-6 py-3.5 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 text-slate-600 hover:text-[#0F172A] rounded-xl border border-slate-200/80 bg-white/80"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="text-xs text-slate-500 flex items-center gap-2">
              <span className="font-bold text-[#0F172A]">VeriWork</span>
              <span aria-hidden="true">/</span>
              <span className="text-[#2563EB] font-semibold">{activeNavTitle}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleNavigate('offer-verification')}
              className="px-3.5 py-2 text-xs font-semibold text-white royal-gradient-btn rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              Verify Offer Letter
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('certificate-verification')}
              className="hidden sm:inline-flex px-3.5 py-2 text-xs font-semibold text-[#0F172A] bg-white/85 hover:bg-white border border-slate-200/90 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
            >
              Verify Certificate
            </button>
          </div>
        </header>

        {/* Page Container */}
        <main className="flex-1 p-6 lg:p-8 max-w-[1280px] w-full mx-auto">
          {currentPage === 'dashboard' && (
            <DashboardPage
              history={history}
              onNavigate={handleNavigate}
              onViewReport={handleViewReport}
            />
          )}

          {currentPage === 'offer-verification' && (
            <OfferVerificationPage
              settings={settings}
              backendOnline={backendOnline}
              onAnalysisComplete={handleAnalysisComplete}
            />
          )}

          {currentPage === 'certificate-verification' && (
            <CertificateVerificationPage
              settings={settings}
              backendOnline={backendOnline}
              onAnalysisComplete={handleAnalysisComplete}
            />
          )}

          {currentPage === 'analysis-results' && (
            <AnalysisResultsPage
              result={activeResult}
              onNavigate={handleNavigate}
              onSelectResult={handleViewReport}
              allHistory={history}
            />
          )}

          {currentPage === 'history' && (
            <HistoryPage
              history={history}
              onViewReport={handleViewReport}
              onNavigate={handleNavigate}
              onClearUserHistory={handleClearUserHistory}
            />
          )}

          {currentPage === 'how-it-works' && (
            <HowItWorksPage onNavigate={handleNavigate} />
          )}

          {currentPage === 'about' && <AboutPage onNavigate={handleNavigate} />}

          {currentPage === 'settings' && (
            <SettingsPage
              settings={settings}
              backendOnline={backendOnline}
              onUpdateSettings={setSettings}
              onCheckBackendHealth={checkBackendHealth}
              onResetAllData={handleResetAllData}
            />
          )}
        </main>

        {/* Quiet Workspace Footer */}
        <footer className="px-6 lg:px-8 py-4 border-t border-white/80 bg-white/65 backdrop-blur-xl text-xs text-slate-600 flex flex-col sm:flex-row items-center justify-between gap-2 no-print">
          <div>
            VeriWork · Department of Computer Applications (BCA), Madras Christian
            College
          </div>
          <div>
            Preliminary forensic screening tool — always confirm offers via official
            employer channels.
          </div>
        </footer>
      </div>
    </div>
  );
}
