import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  FileText,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  DocumentCategory,
  ForensicAnalysisResult,
  PageRoute,
  RiskClassification,
} from '../types/forensics';

interface HistoryPageProps {
  history: ForensicAnalysisResult[];
  onViewReport: (record: ForensicAnalysisResult) => void;
  onNavigate: (page: PageRoute) => void;
  onClearUserHistory: () => void;
}

export const HistoryPage: React.FC<HistoryPageProps> = ({
  history,
  onViewReport,
  onNavigate,
  onClearUserHistory,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState<'ALL' | RiskClassification>('ALL');
  const [typeFilter, setTypeFilter] = useState<'ALL' | DocumentCategory>('ALL');
  const [sourceFilter, setSourceFilter] = useState<'ALL' | 'USER_ONLY' | 'DEMO_ONLY'>(
    'ALL'
  );
  const [sortOrder, setSortOrder] = useState<'DESC' | 'ASC'>('DESC');

  const filteredRecords = useMemo(() => {
    return history
      .filter((item) => {
        if (riskFilter !== 'ALL' && item.classification !== riskFilter) return false;
        if (typeFilter !== 'ALL' && item.category !== typeFilter) return false;
        if (sourceFilter === 'USER_ONLY' && item.isDemoSample) return false;
        if (sourceFilter === 'DEMO_ONLY' && !item.isDemoSample) return false;
        if (searchQuery.trim().length > 0) {
          const q = searchQuery.toLowerCase();
          const matchName = item.documentName.toLowerCase().includes(q);
          const matchSummary = item.classificationSummary.toLowerCase().includes(q);
          return matchName || matchSummary;
        }
        return true;
      })
      .sort((a, b) => {
        const cmp = a.analyzedAt.localeCompare(b.analyzedAt);
        return sortOrder === 'DESC' ? -cmp : cmp;
      });
  }, [history, riskFilter, typeFilter, sourceFilter, searchQuery, sortOrder]);

  const userUploadCount = history.filter((h) => !h.isDemoSample).length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-[#3B82F6] mb-1">
            Audit Log & Persistence
          </div>
          <h1 className="text-2xl font-bold text-[#101827] font-display">
            Verification History
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Search, filter, and reopen previous offer letter and certificate forensic
            reports. Fictional demo records are clearly distinguished from your real
            uploads.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {userUploadCount > 0 && (
            <button
              type="button"
              onClick={onClearUserHistory}
              className="px-3.5 py-2 text-xs font-semibold text-[#DC2626] bg-red-50 hover:bg-red-100 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear User Uploads ({userUploadCount})</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('offer-verification')}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#101827] hover:bg-[#1E293B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            New Verification
          </button>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          {/* Search Input */}
          <div className="lg:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by filename or finding keywords..."
              className="w-full pl-9 pr-4 py-2 text-xs bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#3B82F6] text-[#101827]"
            />
          </div>

          {/* Filter by Risk Classification */}
          <div className="lg:col-span-4 flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
            {(['ALL', 'GREEN', 'AMBER', 'RED'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setRiskFilter(status)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  riskFilter === status
                    ? 'bg-white text-[#101827] shadow-xs'
                    : 'text-slate-600 hover:text-[#101827]'
                }`}
              >
                {status === 'ALL' ? 'All Risks' : status}
              </button>
            ))}
          </div>

          {/* Sort by Date */}
          <div className="lg:col-span-3 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() =>
                setSortOrder((prev) => (prev === 'DESC' ? 'ASC' : 'DESC'))
              }
              className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200 rounded-lg flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />
              <span>Date: {sortOrder === 'DESC' ? 'Newest First' : 'Oldest First'}</span>
            </button>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
          {/* Document Category Filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">Document Category:</span>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {[
                { id: 'ALL', label: 'All Types' },
                { id: 'OFFER_LETTER', label: 'Offer Letters' },
                { id: 'CERTIFICATE', label: 'Certificates' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTypeFilter(tab.id as 'ALL' | DocumentCategory)}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    typeFilter === tab.id
                      ? 'bg-white text-[#101827] shadow-xs'
                      : 'text-slate-600 hover:text-[#101827]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Source Filter (Real User Uploads vs Demo Samples) */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">Record Origin:</span>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {[
                { id: 'ALL', label: 'All Records' },
                { id: 'USER_ONLY', label: `User Uploads (${userUploadCount})` },
                { id: 'DEMO_ONLY', label: 'Demo Samples Only' },
              ].map((src) => (
                <button
                  key={src.id}
                  type="button"
                  onClick={() =>
                    setSourceFilter(src.id as 'ALL' | 'USER_ONLY' | 'DEMO_ONLY')
                  }
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    sourceFilter === src.id
                      ? 'bg-white text-[#101827] shadow-xs'
                      : 'text-slate-600 hover:text-[#101827]'
                  }`}
                >
                  {src.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* History Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filteredRecords.length === 0 ? (
          <div className="p-12 text-center">
            <FileText className="w-8 h-8 text-slate-400 mx-auto mb-3" />
            <div className="text-sm font-bold text-[#101827] mb-1">
              No matching verification records found
            </div>
            <p className="text-xs text-slate-500 mb-5 max-w-md mx-auto">
              Adjust your search query or filters, or upload a new corporate offer letter
              or certificate for forensic screening.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setRiskFilter('ALL');
                setTypeFilter('ALL');
                setSourceFilter('ALL');
              }}
              className="px-4 py-2 text-xs font-semibold text-[#101827] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-[#F8FAFC] text-[11px] font-semibold text-slate-500">
                  <th className="py-3.5 px-6">Document Name</th>
                  <th className="py-3.5 px-4">Document Category</th>
                  <th className="py-3.5 px-4">Origin</th>
                  <th className="py-3.5 px-4">Date Analyzed</th>
                  <th className="py-3.5 px-4">Risk Classification</th>
                  <th className="py-3.5 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {filteredRecords.map((record) => (
                  <tr
                    key={record.id}
                    className="hover:bg-slate-50/90 transition-colors"
                  >
                    <td className="py-4 px-6">
                      <div className="font-mono font-semibold text-[#101827]">
                        {record.documentName}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-1 max-w-md">
                        {record.classificationSummary}
                      </div>
                    </td>
                    <td className="py-4 px-4 text-slate-700 font-medium whitespace-nowrap">
                      {record.category === 'OFFER_LETTER'
                        ? 'Offer Letter'
                        : 'Certificate'}
                    </td>
                    <td className="py-4 px-4 text-slate-500 whitespace-nowrap">
                      {record.isDemoSample
                        ? 'Fictional Demo Sample'
                        : 'Live User Upload'}
                    </td>
                    <td className="py-4 px-4 font-mono tabular-nums text-slate-500 whitespace-nowrap">
                      {record.analyzedAt}
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      {record.classification === 'GREEN' && (
                        <span className="font-bold text-[#16A34A] flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 shrink-0" />
                          <span>GREEN – Low Risk</span>
                        </span>
                      )}
                      {record.classification === 'AMBER' && (
                        <span className="font-bold text-[#D97706] flex items-center gap-1.5">
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                          <span>AMBER – Needs Review</span>
                        </span>
                      )}
                      {record.classification === 'RED' && (
                        <span className="font-bold text-[#DC2626] flex items-center gap-1.5">
                          <ShieldAlert className="w-4 h-4 shrink-0" />
                          <span>RED – High Risk</span>
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onViewReport(record)}
                        className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#101827] hover:bg-[#1E293B] rounded-md transition-colors cursor-pointer"
                      >
                        Open Report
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
