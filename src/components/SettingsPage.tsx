import React, { useState } from 'react';
import {
  CheckCircle2,
  Database,
  Mail,
  RefreshCw,
  Server,
  Sliders,
  Smartphone,
} from 'lucide-react';
import { AppSettings } from '../types/forensics';

interface SettingsPageProps {
  settings: AppSettings;
  backendOnline: boolean;
  onUpdateSettings: (updated: AppSettings) => void;
  onCheckBackendHealth: () => Promise<void>;
  onResetAllData: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  backendOnline,
  onUpdateSettings,
  onCheckBackendHealth,
  onResetAllData,
}) => {
  const [checkingHealth, setCheckingHealth] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = (partial: Partial<AppSettings>) => {
    onUpdateSettings({ ...settings, ...partial });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const triggerHealthPing = async () => {
    setCheckingHealth(true);
    await onCheckBackendHealth();
    setCheckingHealth(false);
  };

  return (
    <div className="space-y-8">
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-[#3B82F6] mb-1">
            Platform Configuration & Backend Connectivity
          </div>
          <h1 className="text-2xl font-bold text-[#101827] font-display">
            VeriWork Settings
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Configure upload thresholds, Python REST API endpoints (src/analyze_v2.py &
            src/check_certificate.py), and local audit persistence.
          </p>
        </div>

        {savedNotice && (
          <div className="px-3.5 py-2 bg-emerald-50 border border-emerald-200 text-[#16A34A] text-xs font-semibold rounded-lg flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            <span>Configuration Saved</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Upload & Python Backend Settings */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex items-center gap-2.5 pb-4 border-b border-slate-200">
              <Server className="w-5 h-5 text-[#3B82F6]" />
              <div>
                <h2 className="text-base font-bold text-[#101827] font-display">
                  Python Backend API Integration
                </h2>
                <p className="text-xs text-slate-500">
                  Connect to a running FastAPI or Flask server executing src/analyze_v2.py
                  and src/check_certificate.py.
                </p>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#101827] mb-1">
                  Python REST Backend Base URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={settings.backendApiUrl}
                    onChange={(e) => handleSave({ backendApiUrl: e.target.value })}
                    placeholder="http://localhost:8000"
                    className="flex-1 px-3.5 py-2 font-mono bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#3B82F6]"
                  />
                  <button
                    type="button"
                    onClick={triggerHealthPing}
                    disabled={checkingHealth}
                    className="px-4 py-2 font-semibold text-white bg-[#101827] hover:bg-[#1E293B] rounded-lg flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${checkingHealth ? 'animate-spin' : ''}`}
                    />
                    <span>Check /api/health</span>
                  </button>
                </div>
              </div>

              <div className="p-4 bg-[#F8FAFC] border border-slate-200 rounded-lg flex items-center justify-between">
                <div>
                  <div className="font-bold text-[#101827]">
                    Backend Health Status
                  </div>
                  <div className="text-slate-500 mt-0.5">
                    {backendOnline
                      ? 'Connected to Live Python FastAPI/Flask Engine (Mode A)'
                      : 'Python REST Server Unreachable — Running Client Forensic Inspector & Demo Samples (Mode B)'}
                  </div>
                </div>
                <span
                  className={`font-mono font-bold ${
                    backendOnline ? 'text-[#16A34A]' : 'text-[#D97706]'
                  }`}
                >
                  {backendOnline ? 'MODE A: LIVE' : 'MODE B: DEMO / LOCAL'}
                </span>
              </div>

              <div className="pt-2">
                <label className="font-semibold text-[#101827] block mb-2">
                  Document Upload Size Limit (MB)
                </label>
                <div className="flex items-center gap-3">
                  {[5, 10, 20, 50].map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => handleSave({ maxUploadSizeMB: size })}
                      className={`px-4 py-2 rounded-lg font-mono font-semibold border transition-colors cursor-pointer ${
                        settings.maxUploadSizeMB === size
                          ? 'bg-[#3B82F6] text-white border-[#3B82F6]'
                          : 'bg-[#F8FAFC] text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {size} MB
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Persistence Controls */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-xs">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-200">
              <Database className="w-5 h-5 text-[#3B82F6]" />
              <h2 className="text-base font-bold text-[#101827] font-display">
                Local Verification History Persistence
              </h2>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <div className="font-bold text-[#101827]">
                  Persist User Verification History in Local Storage
                </div>
                <div className="text-slate-500 mt-0.5">
                  Stores analyzed document reports locally in your browser session.
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleSave({
                    persistHistoryLocally: !settings.persistHistoryLocally,
                  })
                }
                className={`px-3.5 py-1.5 rounded-lg font-semibold cursor-pointer ${
                  settings.persistHistoryLocally
                    ? 'bg-[#16A34A] text-white'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                {settings.persistHistoryLocally ? 'Enabled' : 'Disabled'}
              </button>
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
              <span className="text-slate-500">
                Reset workspace back to default demonstration samples
              </span>
              <button
                type="button"
                onClick={onResetAllData}
                className="px-3.5 py-1.5 text-xs font-semibold text-[#DC2626] bg-red-50 hover:bg-red-100 rounded-lg transition-colors cursor-pointer"
              >
                Reset History & Settings
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: API Endpoint Contract & Upcoming Roadmap Architecture */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 text-xs space-y-3">
            <h2 className="text-base font-bold text-[#101827] font-display">
              REST API Contract Specification
            </h2>
            <p className="text-slate-600">
              VeriWork is architected to communicate with the Python backend via the
              following REST endpoints:
            </p>
            <div className="space-y-2 font-mono">
              <div className="p-2.5 bg-[#F8FAFC] border border-slate-200 rounded">
                <strong className="text-[#3B82F6]">POST</strong> /api/analyze/offer-letter
              </div>
              <div className="p-2.5 bg-[#F8FAFC] border border-slate-200 rounded">
                <strong className="text-[#3B82F6]">POST</strong> /api/analyze/certificate
              </div>
              <div className="p-2.5 bg-[#F8FAFC] border border-slate-200 rounded">
                <strong className="text-[#16A34A]">GET</strong> /api/history
              </div>
              <div className="p-2.5 bg-[#F8FAFC] border border-slate-200 rounded">
                <strong className="text-[#16A34A]">GET</strong> /api/health
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 text-xs space-y-3">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#3B82F6]" />
              <h3 className="text-sm font-bold text-[#101827] font-display">
                Planned Extensions (Under Development)
              </h3>
            </div>
            <p className="text-slate-600 leading-relaxed">
              <strong>1. Automated Email Verification & Dispatch:</strong> Architecture
              prepared for dispatching signed verification summaries to candidate email
              addresses (Pending SMTP/Firebase Auth backend integration).
            </p>
            <p className="text-slate-600 leading-relaxed">
              <strong>2. Native Flutter Mobile App:</strong> Designed to share the Python
              REST API and local SQLite/Hive storage layer for mobile capture of physical
              offer letters.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
