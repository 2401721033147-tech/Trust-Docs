import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  FileCheck,
  FileText,
  FolderSearch,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { ForensicAnalysisResult, PageRoute } from '../types/forensics';

interface DashboardPageProps {
  history: ForensicAnalysisResult[];
  onNavigate: (page: PageRoute) => void;
  onViewReport: (record: ForensicAnalysisResult) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  history,
  onNavigate,
  onViewReport,
}) => {
  const [includeDemoSamples, setIncludeDemoSamples] = useState<boolean>(true);

  const userUploadedRecords = history.filter((item) => !item.isDemoSample);
  const displayedRecords = includeDemoSamples ? history : userUploadedRecords;

  const totalCount = displayedRecords.length;
  const greenCount = displayedRecords.filter((r) => r.classification === 'GREEN').length;
  const amberCount = displayedRecords.filter((r) => r.classification === 'AMBER').length;
  const redCount = displayedRecords.filter((r) => r.classification === 'RED').length;

  const greenPct = totalCount > 0 ? Math.round((greenCount / totalCount) * 100) : 0;
  const amberPct = totalCount > 0 ? Math.round((amberCount / totalCount) * 100) : 0;
  const redPct = totalCount > 0 ? Math.max(0, 100 - greenPct - amberPct) : 0;

  return (
    <div className="space-y-8">
      {/* Workspace Header & Sample Data Notice */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-bold text-[#101827] font-display">
            Welcome to VeriWork.
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Your document verification workspace.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="text-xs text-slate-600 bg-[#F8FAFC] border border-slate-200 rounded-lg px-3.5 py-2">
            {includeDemoSamples ? (
              <span>
                Showing <strong>Sample Demonstration Data</strong> + User Uploads (
                <span className="font-mono tabular-nums">{userUploadedRecords.length}</span>{' '}
                live user scans)
              </span>
            ) : (
              <span>
                Showing <strong>Live User Uploads Only</strong> (
                <span className="font-mono tabular-nums">{userUploadedRecords.length}</span>{' '}
                records)
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIncludeDemoSamples((prev) => !prev)}
            className="px-3.5 py-2 text-xs font-semibold text-[#101827] bg-white hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {includeDemoSamples ? 'Hide Demo Samples' : 'Include Demo Samples'}
          </button>
        </div>
      </div>

      {/* 4 Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>Total Documents Analyzed</span>
            <FolderSearch className="w-4 h-4 text-[#3B82F6]" />
          </div>
          <div className="text-3xl font-bold font-mono tabular-nums text-[#101827]">
            {totalCount}
          </div>
          <div className="text-xs text-slate-500 mt-2">
            {includeDemoSamples ? 'Includes fictional demo samples' : 'User uploads only'}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>Low-Risk Documents (GREEN)</span>
            <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
          </div>
          <div className="text-3xl font-bold font-mono tabular-nums text-[#16A34A]">
            {greenCount}
          </div>
          <div className="text-xs text-slate-500 mt-2">
            No significant warning signs found
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>Suspicious Documents (AMBER)</span>
            <AlertTriangle className="w-4 h-4 text-[#F59E0B]" />
          </div>
          <div className="text-3xl font-bold font-mono tabular-nums text-[#D97706]">
            {amberCount}
          </div>
          <div className="text-xs text-slate-500 mt-2">
            Requires attention or manual verification
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>High-Risk Documents (RED)</span>
            <ShieldAlert className="w-4 h-4 text-[#DC2626]" />
          </div>
          <div className="text-3xl font-bold font-mono tabular-nums text-[#DC2626]">
            {redCount}
          </div>
          <div className="text-xs text-slate-500 mt-2">
            Multiple severe warning signs detected
          </div>
        </div>
      </div>

      {/* Prominent Action Cards + Visual Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Two Prominent Action Cards */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-lg bg-[#101827] text-white flex items-center justify-center mb-4">
                <FileText className="w-5 h-5 text-[#3B82F6]" />
              </div>
              <div className="text-xs font-semibold text-[#3B82F6] mb-1">
                Module One · Primary Engine
              </div>
              <h2 className="text-lg font-bold text-[#101827] font-display mb-2">
                Verify Offer Letter
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Screen corporate offer letters (PDF, JPG, PNG) using EMSCAD TF-IDF + SVM
                classification, contextual advance-fee rule checks, and PDF metadata
                forensics.
              </p>
            </div>
            <button
              onClick={() => onNavigate('offer-verification')}
              className="mt-6 w-full py-2.5 px-4 bg-[#3B82F6] hover:bg-blue-600 text-white text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Launch Offer Verification</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-lg bg-[#101827] text-white flex items-center justify-center mb-4">
                <Award className="w-5 h-5 text-[#3B82F6]" />
              </div>
              <div className="text-xs font-semibold text-[#3B82F6] mb-1">
                Module Two · Credential Forensics
              </div>
              <h2 className="text-lg font-bold text-[#101827] font-display mb-2">
                Verify Certificate
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Analyze academic and professional certificates by validating Certificate
                IDs, decoding QR code URLs, comparing destination domains, and checking
                date consistency.
              </p>
            </div>
            <button
              onClick={() => onNavigate('certificate-verification')}
              className="mt-6 w-full py-2.5 px-4 bg-[#101827] hover:bg-[#1E293B] text-white text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Launch Certificate Check</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Visual Analytics Section: Distribution of Green, Amber, Red */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-base font-bold text-[#101827] font-display">
                Risk Classification Distribution
              </h2>
              <span className="text-xs text-slate-500">
                {includeDemoSamples ? 'Sample + Live Dataset' : 'Live Dataset'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-5">
              Proportional breakdown of GREEN, AMBER, and RED forensic assessments.
            </p>

            {/* Stacked Horizontal Bar */}
            <div className="h-4 w-full bg-slate-100 rounded-lg overflow-hidden flex">
              {totalCount > 0 ? (
                <>
                  <div
                    style={{ width: `${greenPct}%` }}
                    className="bg-[#16A34A] h-full transition-all"
                    title={`GREEN: ${greenCount} (${greenPct}%)`}
                  />
                  <div
                    style={{ width: `${amberPct}%` }}
                    className="bg-[#F59E0B] h-full transition-all"
                    title={`AMBER: ${amberCount} (${amberPct}%)`}
                  />
                  <div
                    style={{ width: `${redPct}%` }}
                    className="bg-[#DC2626] h-full transition-all"
                    title={`RED: ${redCount} (${redPct}%)`}
                  />
                </>
              ) : (
                <div className="w-full h-full bg-slate-200" />
              )}
            </div>

            {/* Breakdown Legend Rows */}
            <div className="mt-5 divide-y divide-slate-200 border-t border-b border-slate-200 text-xs">
              <div className="py-2.5 flex items-center justify-between">
                <span className="font-semibold text-[#16A34A]">
                  GREEN – Low Risk
                </span>
                <span className="font-mono tabular-nums text-[#101827]">
                  {greenCount} docs ({greenPct}%)
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="font-semibold text-[#D97706]">
                  AMBER – Suspicious / Review
                </span>
                <span className="font-mono tabular-nums text-[#101827]">
                  {amberCount} docs ({amberPct}%)
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="font-semibold text-[#DC2626]">
                  RED – High Risk
                </span>
                <span className="font-mono tabular-nums text-[#101827]">
                  {redCount} docs ({redPct}%)
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 text-[11px] text-slate-500">
            Note: Demo items are fictional benchmark cases clearly prefixed with{' '}
            <code className="font-mono text-slate-700">SAMPLE_</code>.
          </div>
        </div>
      </div>

      {/* Recent Activity Section */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[#101827] font-display">
              Recent Verification Activity
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Click any analyzed document to inspect its full multi-layer forensic report.
            </p>
          </div>
          <button
            onClick={() => onNavigate('history')}
            className="text-xs font-semibold text-[#3B82F6] hover:text-blue-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            View All History ({history.length}) →
          </button>
        </div>

        {displayedRecords.length === 0 ? (
          <div className="p-10 text-center">
            <div className="text-sm font-semibold text-[#101827] mb-1">
              No live user documents analyzed yet
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Upload an offer letter or certificate, or toggle Demo Samples back on to
              explore sample forensic reports.
            </p>
            <button
              onClick={() => onNavigate('offer-verification')}
              className="px-4 py-2 bg-[#3B82F6] text-white text-xs font-semibold rounded-lg hover:bg-blue-600 transition-colors cursor-pointer"
            >
              Verify Your First Document
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-[#F8FAFC] text-[11px] font-semibold text-slate-500">
                  <th className="py-3 px-6">Document Name</th>
                  <th className="py-3 px-4">Document Type</th>
                  <th className="py-3 px-4">Data Source</th>
                  <th className="py-3 px-4">Date Analyzed</th>
                  <th className="py-3 px-4">Risk Classification</th>
                  <th className="py-3 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {displayedRecords.slice(0, 6).map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3.5 px-6 font-mono font-medium text-[#101827]">
                      {item.documentName}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {item.category === 'OFFER_LETTER'
                        ? 'Corporate Offer Letter'
                        : 'Certificate'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {item.isDemoSample ? 'Demo Sample (Fictional)' : 'User Upload'}
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums text-slate-500">
                      {item.analyzedAt}
                    </td>
                    <td className="py-3.5 px-4">
                      {item.classification === 'GREEN' && (
                        <span className="font-bold text-[#16A34A] flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 shrink-0" />
                          <span>GREEN · Low Risk</span>
                        </span>
                      )}
                      {item.classification === 'AMBER' && (
                        <span className="font-bold text-[#D97706] flex items-center gap-1.5">
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                          <span>AMBER · Suspicious</span>
                        </span>
                      )}
                      {item.classification === 'RED' && (
                        <span className="font-bold text-[#DC2626] flex items-center gap-1.5">
                          <ShieldAlert className="w-4 h-4 shrink-0" />
                          <span>RED · High Risk</span>
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <button
                        onClick={() => onViewReport(item)}
                        className="px-3 py-1.5 text-xs font-semibold text-[#3B82F6] hover:text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        View Report
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
