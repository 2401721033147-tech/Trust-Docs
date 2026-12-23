import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  CheckCircle2,
  Cpu,
  Download,
  FileSearch,
  FileText,
  Printer,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  CertificateAnalysisResult,
  ForensicAnalysisResult,
  OfferLetterAnalysisResult,
  PageRoute,
} from '../types/forensics';

interface AnalysisResultsPageProps {
  result: ForensicAnalysisResult;
  onNavigate: (page: PageRoute) => void;
  onSelectResult: (record: ForensicAnalysisResult) => void;
  allHistory: ForensicAnalysisResult[];
}

export const AnalysisResultsPage: React.FC<AnalysisResultsPageProps> = ({
  result,
  onNavigate,
  onSelectResult,
  allHistory,
}) => {
  const isOffer = result.category === 'OFFER_LETTER';

  const handleDownloadTextReport = () => {
    const lines: string[] = [
      '====================================================================',
      'VERIWORK — FORENSIC DOCUMENT ANALYSIS REPORT',
      'Department of Computer Applications (BCA), Madras Christian College',
      '====================================================================',
      `Document Name       : ${result.documentName}`,
      `Document Category   : ${
        result.category === 'OFFER_LETTER' ? 'Corporate Offer Letter' : 'Certificate'
      }`,
      `Date Analyzed       : ${result.analyzedAt}`,
      `Execution Source    : ${result.executionSource}`,
      `Final Classification: ${result.classificationTitle}`,
      `Summary             : ${result.classificationSummary}`,
      '',
    ];

    if (result.category === 'OFFER_LETTER') {
      const offer = result as OfferLetterAnalysisResult;
      lines.push(
        '--- A. DOCUMENT INFORMATION ---',
        `Company Name        : ${offer.extractedInfo.companyName}`,
        `Candidate Name      : ${offer.extractedInfo.candidateName}`,
        `Job Role            : ${offer.extractedInfo.jobDesignation}`,
        `Salary              : ${offer.extractedInfo.salary}`,
        `Joining Date        : ${offer.extractedInfo.joiningDate}`,
        `Offer Date          : ${offer.extractedInfo.offerDate}`,
        `Company Website     : ${offer.extractedInfo.companyWebsite}`,
        `Email Addresses     : ${offer.extractedInfo.emailAddresses}`,
        `Extraction Pipeline : ${offer.extractedInfo.extractionMethod}`,
        '',
        '--- B. MACHINE LEARNING ANALYSIS ---',
        `Model Used          : ${offer.mlAnalysis.modelUsed}`,
        `Feature Extraction  : ${offer.mlAnalysis.featureExtraction}`,
        `NLP Preprocessing   : ${offer.mlAnalysis.nlpPreprocessing}`,
        `Dataset             : ${offer.mlAnalysis.dataset} (17,880 postings, 866 fraudulent)`,
        `Fraud-Class Metrics : F1=${offer.mlAnalysis.benchmarkMetrics.f1Score}, Precision=${offer.mlAnalysis.benchmarkMetrics.precision}, Recall=${offer.mlAnalysis.benchmarkMetrics.recall}`,
        `ML Assessment       : ${offer.mlAnalysis.mlClassification}`,
        `Explanation         : ${offer.mlAnalysis.explanation}`,
        `Limitation Notice   : ${offer.mlAnalysis.technicalLimitationNote}`,
        '',
        '--- C. RULE-BASED RISK ANALYSIS ---',
        `Triggered Rules     : ${offer.ruleAnalysis.triggeredCount}`,
        ...offer.ruleAnalysis.findings.map(
          (f, i) =>
            `  ${i + 1}. [${f.severity}] ${f.phrase} (${f.category})\n     Reason: ${
              f.explanation
            }\n     Context: ${f.extractedContext}`
        ),
        '',
        '--- D. METADATA FORENSICS ---',
        `Creation Date       : ${offer.metadataAnalysis.creationDate}`,
        `Modification Date   : ${offer.metadataAnalysis.modificationDate}`,
        `Author              : ${offer.metadataAnalysis.author}`,
        `Creator Software    : ${offer.metadataAnalysis.creatorSoftware}`,
        `Producer Engine     : ${offer.metadataAnalysis.producerEngine}`,
        `Metadata Note       : ${offer.metadataAnalysis.summaryNote}`,
        ''
      );
    } else {
      const cert = result as CertificateAnalysisResult;
      lines.push(
        '--- A. EXTRACTED CERTIFICATE INFORMATION ---',
        `Certificate Holder  : ${cert.extractedInfo.certificateHolder}`,
        `Certificate ID      : ${cert.extractedInfo.certificateId}`,
        `Issuing Organization: ${cert.extractedInfo.issuingOrganization}`,
        `Issue Date          : ${cert.extractedInfo.issueDate}`,
        `Expiry Date         : ${cert.extractedInfo.expiryDate}`,
        `Printed Website     : ${cert.extractedInfo.printedWebsite}`,
        `QR Code URL         : ${cert.extractedInfo.qrCodeUrl}`,
        `Signatory Details   : ${cert.extractedInfo.signatoryDetails}`,
        '',
        '--- B. 5-POINT VERIFICATION CHECKS ---',
        ...cert.checks.map(
          (c, i) =>
            `  ${i + 1}. ${c.title} [${c.status}]: ${c.finding}\n     Detail: ${c.detail}`
        ),
        ''
      );
    }

    lines.push(
      '--- E. OVERALL ASSESSMENT ---',
      ...result.overallAssessment.map((item) => `* ${item}`),
      '',
      '--- F. RECOMMENDED ACTIONS ---',
      ...result.recommendedActions.map((act) => `* ${act}`),
      '',
      'DISCLAIMER: VeriWork is a preliminary risk-screening and flagging tool. It never claims a document is 100% genuine or fraudulent. Always verify directly through official employer or issuing organization communication channels.'
    );

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `VeriWork_Report_${result.documentName.replace(/[^a-zA-Z0-9._-]/g, '_')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Demo Mode Indicator Banner (when viewing sample demonstration records) */}
      {result.isDemoSample && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-xs text-slate-800">
            <strong className="font-bold text-[#101827]">
              DEMO MODE — Fictional Sample Document:
            </strong>{' '}
            You are inspecting a pre-loaded fictional benchmark sample (
            <code className="font-mono">{result.documentName}</code>). Upload your own
            document in the verification module to analyze live files.
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {allHistory
              .filter((h) => h.isDemoSample && h.category === result.category)
              .map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => onSelectResult(sample)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded border transition-colors cursor-pointer ${
                    sample.id === result.id
                      ? 'bg-[#101827] text-white border-[#101827]'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {sample.classification}
                </button>
              ))}
          </div>
        </div>
      )}

      {/* TOP FORENSIC REPORT HEADER */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-200">
          <div>
            <div className="text-xs font-mono font-bold text-[#3B82F6] tracking-wide mb-1">
              DOCUMENT ANALYSIS COMPLETE
            </div>
            <h1 className="text-xl sm:text-2xl font-bold font-mono text-[#101827] break-all">
              {result.documentName}
            </h1>
            <div className="text-xs text-slate-500 mt-1.5 flex flex-wrap items-center gap-2">
              <span>
                Category:{' '}
                <strong className="text-[#101827]">
                  {isOffer ? 'Corporate Offer Letter' : 'Certificate Verification'}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">Size: {result.fileSize}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                Analyzed: {result.analyzedAt}
              </span>
              <span aria-hidden="true">·</span>
              <span>Source: {result.executionSource}</span>
            </div>
          </div>

          {/* Prominent Classification Box */}
          <div
            className={`p-4 rounded-xl border flex items-center gap-3.5 shrink-0 ${
              result.classification === 'GREEN'
                ? 'bg-emerald-50/70 border-emerald-200 text-[#16A34A]'
                : result.classification === 'AMBER'
                ? 'bg-amber-50/70 border-amber-200 text-[#D97706]'
                : 'bg-red-50/70 border-red-200 text-[#DC2626]'
            }`}
          >
            {result.classification === 'GREEN' && (
              <ShieldCheck className="w-8 h-8 shrink-0" />
            )}
            {result.classification === 'AMBER' && (
              <AlertTriangle className="w-8 h-8 shrink-0" />
            )}
            {result.classification === 'RED' && (
              <ShieldAlert className="w-8 h-8 shrink-0" />
            )}
            <div>
              <div className="text-[11px] font-mono uppercase text-slate-500">
                Final Classification
              </div>
              <div className="text-lg font-bold font-display">
                {result.classificationTitle}
              </div>
            </div>
          </div>
        </div>

        {/* Executive Summary & Screening Reminder */}
        <div className="mt-5">
          <p className="text-sm text-slate-700 leading-relaxed">
            {result.classificationSummary}
          </p>
          <div className="mt-4 p-3.5 bg-[#F8FAFC] border border-slate-200 rounded-lg text-xs text-slate-600">
            <strong className="text-[#101827]">Screening Advisory:</strong> VeriWork is a
            risk-flagging engine and never claims a document is 100% genuine or 100%
            fraudulent. Always verify employment offers and credentials directly through
            official organization communication channels.
          </div>
        </div>
      </div>

      {isOffer ? (
        <OfferForensicSections offer={result as OfferLetterAnalysisResult} />
      ) : (
        <CertificateForensicSections cert={result as CertificateAnalysisResult} />
      )}

      {/* E. OVERALL ASSESSMENT & F. RECOMMENDED ACTIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6">
          <div className="text-xs font-semibold text-[#3B82F6] mb-1">
            Section E · Synthesis
          </div>
          <h2 className="text-base font-bold text-[#101827] font-display mb-4">
            Overall Forensic Assessment
          </h2>
          <ul className="space-y-3 text-xs text-slate-700 leading-relaxed">
            {result.overallAssessment.map((point, idx) => (
              <li
                key={idx}
                className="p-3 bg-[#F8FAFC] border border-slate-200 rounded-lg"
              >
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6">
          <div className="text-xs font-semibold text-[#3B82F6] mb-1">
            Section F · Candidate Guidance
          </div>
          <h2 className="text-base font-bold text-[#101827] font-display mb-4">
            Recommended Verification Actions
          </h2>
          <ul className="space-y-2.5 text-xs text-slate-700">
            {result.recommendedActions.map((action, idx) => (
              <li
                key={idx}
                className="p-3 bg-[#F8FAFC] border border-slate-200 rounded-lg flex items-start gap-2.5"
              >
                <span className="font-mono font-bold text-[#3B82F6] shrink-0">
                  0{idx + 1}.
                </span>
                <span className="leading-relaxed">{action}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="px-4 py-2.5 text-xs font-semibold text-slate-700 bg-[#F8FAFC] hover:bg-slate-100 border border-slate-300 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Dashboard</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onNavigate(
                isOffer ? 'offer-verification' : 'certificate-verification'
              )
            }
            className="px-4 py-2.5 text-xs font-semibold text-white bg-[#101827] hover:bg-[#1E293B] rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Analyze Another Document</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleDownloadTextReport}
            className="px-4 py-2.5 text-xs font-semibold text-white bg-[#3B82F6] hover:bg-blue-600 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Forensic Report (.TXT)</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2.5 text-xs font-semibold text-[#101827] bg-white hover:bg-slate-100 border border-slate-300 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / Save as PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
};

const OfferForensicSections: React.FC<{ offer: OfferLetterAnalysisResult }> = ({
  offer,
}) => {
  return (
    <div className="space-y-8">
      {/* 3-Layer Combined Risk Scoring Breakdown */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="text-xs font-semibold text-[#3B82F6] mb-1">
          Multi-Layer Risk Scoring Matrix
        </div>
        <h2 className="text-base font-bold text-[#101827] font-display mb-4">
          Combined Forensic Findings Breakdown
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="p-4 bg-[#F8FAFC] border border-slate-200 rounded-lg">
            <div className="text-xs text-slate-500">01. Machine Learning Signal</div>
            <div
              className={`text-sm font-bold mt-1 ${
                offer.scoringBreakdown.mlSignal === 'GREEN'
                  ? 'text-[#16A34A]'
                  : offer.scoringBreakdown.mlSignal === 'AMBER'
                  ? 'text-[#D97706]'
                  : 'text-[#DC2626]'
              }`}
            >
              {offer.scoringBreakdown.mlSignal} · {offer.mlAnalysis.mlClassification}
            </div>
          </div>

          <div className="p-4 bg-[#F8FAFC] border border-slate-200 rounded-lg">
            <div className="text-xs text-slate-500">02. Rule-Based Checks Signal</div>
            <div
              className={`text-sm font-bold mt-1 ${
                offer.scoringBreakdown.ruleSignal === 'GREEN'
                  ? 'text-[#16A34A]'
                  : offer.scoringBreakdown.ruleSignal === 'AMBER'
                  ? 'text-[#D97706]'
                  : 'text-[#DC2626]'
              }`}
            >
              {offer.scoringBreakdown.ruleSignal} · {offer.ruleAnalysis.triggeredCount}{' '}
              Warning Phrase(s)
            </div>
          </div>

          <div className="p-4 bg-[#F8FAFC] border border-slate-200 rounded-lg">
            <div className="text-xs text-slate-500">03. Metadata Checks Signal</div>
            <div
              className={`text-sm font-bold mt-1 ${
                offer.scoringBreakdown.metadataSignal === 'GREEN'
                  ? 'text-[#16A34A]'
                  : offer.scoringBreakdown.metadataSignal === 'AMBER'
                  ? 'text-[#D97706]'
                  : 'text-[#DC2626]'
              }`}
            >
              {offer.scoringBreakdown.metadataSignal} ·{' '}
              {offer.metadataAnalysis.inferredIndicators.length} Indicator(s)
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-500 leading-relaxed">
          {offer.scoringBreakdown.formulaExplanation}
        </p>
      </div>

      {/* SECTION A. DOCUMENT INFORMATION */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-5 border-b border-slate-200">
          <div>
            <div className="text-xs font-semibold text-[#3B82F6]">
              Section A · Structured Text Extraction
            </div>
            <h2 className="text-base font-bold text-[#101827] font-display">
              Document Information
            </h2>
          </div>
          <span className="text-xs font-mono text-slate-500">
            Pipeline: {offer.extractedInfo.extractionMethod}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          {[
            { label: 'Company Name', value: offer.extractedInfo.companyName },
            { label: 'Candidate Name', value: offer.extractedInfo.candidateName },
            { label: 'Job Role / Designation', value: offer.extractedInfo.jobDesignation },
            { label: 'Salary / Compensation', value: offer.extractedInfo.salary },
            { label: 'Joining Date', value: offer.extractedInfo.joiningDate },
            { label: 'Offer Date', value: offer.extractedInfo.offerDate },
            { label: 'Company Website', value: offer.extractedInfo.companyWebsite },
            { label: 'Email Addresses', value: offer.extractedInfo.emailAddresses },
            { label: 'Contact Information', value: offer.extractedInfo.contactInfo },
          ].map((field) => (
            <div
              key={field.label}
              className="p-3.5 bg-[#F8FAFC] border border-slate-200 rounded-lg"
            >
              <div className="text-slate-500 mb-1">{field.label}</div>
              <div
                className={`font-semibold break-words ${
                  field.value === 'Not detected' ? 'text-slate-400 italic' : 'text-[#101827]'
                }`}
              >
                {field.value}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 p-4 bg-[#F8FAFC] border border-slate-200 rounded-lg text-xs">
          <div className="text-slate-500 mb-1">
            Extracted Payment-Related Statements
          </div>
          <div className="font-medium text-[#101827]">
            {offer.extractedInfo.paymentStatements}
          </div>
        </div>

        <div className="mt-4 p-4 bg-[#101827] text-slate-200 rounded-lg text-xs font-mono">
          <div className="text-blue-400 mb-1">Extracted Text Excerpt</div>
          <p className="leading-relaxed">{offer.extractedInfo.rawTextExcerpt}</p>
        </div>
      </div>

      {/* SECTION B. MACHINE LEARNING ANALYSIS */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="text-xs font-semibold text-[#3B82F6] mb-1">
          Section B · Supervised Classification Engine
        </div>
        <h2 className="text-base font-bold text-[#101827] font-display mb-5">
          Machine Learning Analysis
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 divide-y divide-slate-200 border border-slate-200 rounded-lg px-4 text-xs bg-[#F8FAFC]">
            <div className="py-3 flex justify-between gap-4">
              <span className="text-slate-500">Model Used</span>
              <span className="font-bold text-[#101827]">
                {offer.mlAnalysis.modelUsed}
              </span>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <span className="text-slate-500">Feature Extraction</span>
              <span className="font-semibold text-[#101827]">TF-IDF</span>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <span className="text-slate-500">NLP Preprocessing</span>
              <span className="font-semibold text-[#101827]">NLTK</span>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <span className="text-slate-500">Dataset</span>
              <span className="font-semibold text-[#101827]">
                EMSCAD (17,880 postings / 866 fraud)
              </span>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <span className="text-slate-500">Fraud-Class F1 Score</span>
              <span className="font-mono tabular-nums font-bold text-[#16A34A]">
                {offer.mlAnalysis.benchmarkMetrics.f1Score}
              </span>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <span className="text-slate-500">Precision / Recall</span>
              <span className="font-mono tabular-nums font-semibold text-[#101827]">
                {offer.mlAnalysis.benchmarkMetrics.precision} /{' '}
                {offer.mlAnalysis.benchmarkMetrics.recall}
              </span>
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between space-y-4 text-xs">
            <div className="p-4 bg-[#F8FAFC] border border-slate-200 rounded-lg space-y-2">
              <div className="text-slate-500">ML Pattern Classification</div>
              <div className="text-sm font-bold text-[#101827]">
                {offer.mlAnalysis.mlClassification}
              </div>
              <p className="text-slate-600 leading-relaxed">
                {offer.mlAnalysis.explanation}
              </p>

              {offer.mlAnalysis.extractedSuspiciousPatterns.length > 0 && (
                <div className="pt-2">
                  <div className="font-semibold text-[#101827] mb-1">
                    Extracted Suspicious Patterns:
                  </div>
                  <ul className="list-disc list-inside space-y-1 text-slate-700">
                    {offer.mlAnalysis.extractedSuspiciousPatterns.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-lg text-slate-700 leading-relaxed">
              <strong className="text-[#101827]">
                Technical Scope & Dataset Limitation:
              </strong>{' '}
              {offer.mlAnalysis.technicalLimitationNote}
            </div>
          </div>
        </div>
      </div>

      {/* SECTION C. RULE-BASED RISK ANALYSIS */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-5 border-b border-slate-200">
          <div>
            <div className="text-xs font-semibold text-[#3B82F6]">
              Section C · Deterministic Fraud Heuristics
            </div>
            <h2 className="text-base font-bold text-[#101827] font-display">
              Rule-Based Risk Analysis
            </h2>
          </div>
          <span className="text-xs font-mono text-slate-600">
            Detected Warning Triggers: {offer.ruleAnalysis.triggeredCount}
          </span>
        </div>

        <p className="text-xs text-slate-500 mb-4">{offer.ruleAnalysis.contextNote}</p>

        {offer.ruleAnalysis.findings.length === 0 ? (
          <div className="p-5 bg-emerald-50/50 border border-emerald-200 rounded-lg text-xs text-slate-700 flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0" />
            <div>
              <strong className="text-[#101827]">
                No Rule-Based Fraud Triggers Detected:
              </strong>{' '}
              The document did not contain suspicious demands for registration fees,
              security deposits, training fees, processing fees, or urgent pre-joining
              payments.
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {offer.ruleAnalysis.findings.map((rule) => (
              <div
                key={rule.id}
                className="p-4 bg-[#F8FAFC] border border-slate-200 rounded-lg text-xs space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-bold text-sm text-[#101827]">
                    Detected Phrase: &ldquo;{rule.phrase}&rdquo;
                  </div>
                  <div className="text-slate-600 font-mono">
                    Category: {rule.category} · Severity:{' '}
                    <strong
                      className={
                        rule.severity === 'HIGH'
                          ? 'text-[#DC2626]'
                          : 'text-[#D97706]'
                      }
                    >
                      {rule.severity}
                    </strong>
                  </div>
                </div>
                <p className="text-slate-700 leading-relaxed">
                  <strong>Why it is suspicious:</strong> {rule.explanation}
                </p>
                <div className="p-2.5 bg-white border border-slate-200 rounded font-mono text-slate-600">
                  Relevant Extracted Text: {rule.extractedContext}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SECTION D. METADATA FORENSICS */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="text-xs font-semibold text-[#3B82F6] mb-1">
          Section D · File Header & Timestamp Inspection
        </div>
        <h2 className="text-base font-bold text-[#101827] font-display mb-5">
          Metadata Forensics
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
          {/* Detected Properties */}
          <div className="lg:col-span-6">
            <h3 className="font-bold text-[#101827] mb-3">
              01. Detected Document Metadata Properties
            </h3>
            <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg px-4 bg-[#F8FAFC]">
              {offer.metadataAnalysis.detectedProperties.map((prop) => (
                <div
                  key={prop.label}
                  className="py-3 flex items-center justify-between gap-4"
                >
                  <span className="text-slate-500">{prop.label}</span>
                  <span
                    className={`font-mono text-right ${
                      prop.isAvailable
                        ? 'text-[#101827] font-semibold'
                        : 'text-slate-400 italic'
                    }`}
                  >
                    {prop.value}
                  </span>
                </div>
              ))}
              <div className="py-3 flex items-center justify-between gap-4">
                <span className="text-slate-500">Container Format</span>
                <span className="font-mono text-[#101827] font-semibold">
                  {offer.metadataAnalysis.pdfVersion}
                </span>
              </div>
            </div>
          </div>

          {/* Inferred Risk Indicators */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-[#101827] mb-3">
                02. Inferred Metadata Risk Indicators
              </h3>
              {offer.metadataAnalysis.inferredIndicators.length === 0 ? (
                <div className="p-4 bg-emerald-50/50 border border-emerald-200 rounded-lg text-slate-700">
                  No timestamp discrepancies or unexpected consumer image-editing metadata
                  signatures were detected.
                </div>
              ) : (
                <div className="space-y-3">
                  {offer.metadataAnalysis.inferredIndicators.map((ind) => (
                    <div
                      key={ind.id}
                      className="p-3.5 bg-[#F8FAFC] border border-slate-200 rounded-lg space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#101827]">
                          {ind.indicator}
                        </span>
                        <span className="font-mono text-slate-500">
                          Severity: {ind.severity}
                        </span>
                      </div>
                      <p className="text-slate-600 leading-relaxed">{ind.detail}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-4 p-3.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-600">
              <strong className="text-[#101827]">Forensic Note:</strong>{' '}
              {offer.metadataAnalysis.summaryNote}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const CertificateForensicSections: React.FC<{
  cert: CertificateAnalysisResult;
}> = ({ cert }) => {
  return (
    <div className="space-y-8">
      {/* Extracted Certificate Fields */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="text-xs font-semibold text-[#3B82F6] mb-1">
          Section A · Credential Information
        </div>
        <h2 className="text-base font-bold text-[#101827] font-display mb-4">
          Extracted Certificate Details
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          {[
            { label: 'Certificate Holder', value: cert.extractedInfo.certificateHolder },
            { label: 'Certificate ID', value: cert.extractedInfo.certificateId },
            {
              label: 'Issuing Organization',
              value: cert.extractedInfo.issuingOrganization,
            },
            { label: 'Signatory Details', value: cert.extractedInfo.signatoryDetails },
            { label: 'Issue Date', value: cert.extractedInfo.issueDate },
            { label: 'Expiry Date', value: cert.extractedInfo.expiryDate },
            { label: 'Printed Website', value: cert.extractedInfo.printedWebsite },
            { label: 'Decoded QR Code URL', value: cert.extractedInfo.qrCodeUrl },
          ].map((item) => (
            <div
              key={item.label}
              className="p-3.5 bg-[#F8FAFC] border border-slate-200 rounded-lg"
            >
              <div className="text-slate-500 mb-1">{item.label}</div>
              <div
                className={`font-semibold break-words ${
                  item.value === 'Not detected'
                    ? 'text-slate-400 italic'
                    : 'text-[#101827]'
                }`}
              >
                {item.value}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5-Point Certificate Forensic Verification Checks */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="text-xs font-semibold text-[#3B82F6] mb-1">
          Section B · Tampering & Consistency Analysis
        </div>
        <h2 className="text-base font-bold text-[#101827] font-display mb-4">
          Five-Point Certificate Verification Checks
        </h2>

        <div className="space-y-3">
          {cert.checks.map((chk) => (
            <div
              key={chk.id}
              className="p-4 bg-[#F8FAFC] border border-slate-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
            >
              <div className="space-y-1">
                <div className="font-bold text-sm text-[#101827]">
                  {chk.title} — <span className="font-normal text-slate-600">{chk.question}</span>
                </div>
                <p className="text-slate-600">{chk.detail}</p>
              </div>

              <div className="shrink-0 flex items-center gap-2 font-bold">
                {chk.status === 'PASSED' && (
                  <span className="text-[#16A34A] flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{chk.finding}</span>
                  </span>
                )}
                {chk.status === 'WARNING' && (
                  <span className="text-[#D97706] flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" />
                    <span>{chk.finding}</span>
                  </span>
                )}
                {chk.status === 'FAILED' && (
                  <span className="text-[#DC2626] flex items-center gap-1.5">
                    <XCircle className="w-4 h-4" />
                    <span>{chk.finding}</span>
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
