import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Award,
  CheckCircle2,
  Cpu,
  Database,
  FileText,
  QrCode,
  ShieldAlert,
  Sliders,
} from 'lucide-react';
import { PageRoute } from '../types/forensics';

interface HowItWorksPageProps {
  onNavigate: (page: PageRoute) => void;
}

export const HowItWorksPage: React.FC<HowItWorksPageProps> = ({ onNavigate }) => {
  const [activePipeline, setActivePipeline] = useState<'OFFER' | 'CERTIFICATE'>('OFFER');
  const [selectedOfferStep, setSelectedOfferStep] = useState<number>(0);

  const offerSteps = [
    {
      step: '01',
      title: 'USER UPLOAD',
      tech: 'Multipart Form / Browser File API',
      summary: 'Accepts PDF, JPG, JPEG, or PNG files with strict MIME and size validation.',
      detail:
        'Users upload a corporate offer letter via drag-and-drop or file selection. The file is hashed and inspected locally or transmitted to POST /api/analyze/offer-letter.',
    },
    {
      step: '02',
      title: 'DOCUMENT INGESTION',
      tech: 'MIME Router & Binary Stream Reader',
      summary: 'Routes vector/text PDFs to PDFPlumber and raster images to Tesseract OCR.',
      detail:
        'The ingestion layer inspects the file header (%PDF-1.x vs image magic bytes) to determine the optimal extraction route while preserving raw header metadata.',
    },
    {
      step: '03',
      title: 'PDFPLUMBER / TESSERACT OCR',
      tech: 'Python PDFPlumber + Tesseract OCR Engine',
      summary: 'Extracts structured text blocks, tables, emails, domains, and salary clauses.',
      detail:
        'PDFPlumber extracts layout-preserving characters from native PDFs. For photographed or scanned letters, Tesseract OCR performs optical character recognition.',
    },
    {
      step: '04',
      title: 'TEXT PREPROCESSING USING NLTK',
      tech: 'NLTK (Natural Language Toolkit)',
      summary: 'Lowercasing, punctuation stripping, stopword removal, and lemmatization.',
      detail:
        'Raw extracted text is cleaned by removing noise, filtering English stopwords, and reducing inflected words to their root lemmas for consistent feature representation.',
    },
    {
      step: '05',
      title: 'TF-IDF FEATURE EXTRACTION',
      tech: 'Scikit-learn TfidfVectorizer',
      summary: 'Transforms normalized tokens into weighted numerical feature vectors.',
      detail:
        'Term Frequency–Inverse Document Frequency weighs rare, discriminative recruitment fraud terms higher than common administrative words.',
    },
    {
      step: '06',
      title: 'SVM CLASSIFICATION',
      tech: 'Support Vector Machine (Trained on EMSCAD)',
      summary: 'Evaluates learned recruitment fraud language patterns (Fraud F1: 0.81).',
      detail:
        'Trained on 17,880 job postings (866 fraudulent) from the EMSCAD dataset. Evaluates whether the document language exhibits suspicious recruitment patterns (Precision: 0.79, Recall: 0.83).',
    },
    {
      step: '07',
      title: 'RULE-BASED CHECKS',
      tech: 'Contextual Pattern & Clause Analyzer',
      summary: 'Scans for advance fees, deposits, urgency coercion, and webmail domains.',
      detail:
        'Because the EMSCAD SVM model was trained on job advertisements rather than offer letters, contextual rule checks explicitly catch security deposits, training fees, registration fees, and surrounding context.',
    },
    {
      step: '08',
      title: 'METADATA ANALYSIS',
      tech: 'PDF Info Dictionary & EXIF Inspector',
      summary: 'Examines CreationDate, ModDate, Author, Creator software, and Producer.',
      detail:
        'Flags timestamp discrepancies, missing authoring attributes, or consumer graphic editing tools while clearly distinguishing detected metadata from inferred risk.',
    },
    {
      step: '09',
      title: 'COMBINED RISK ASSESSMENT',
      tech: 'Multi-Layer Decision Matrix',
      summary: 'Synthesizes ML classification, rule findings, and metadata forensics.',
      detail:
        'Combines evidence from all three layers without inventing arbitrary probability percentages.',
    },
    {
      step: '10',
      title: 'GREEN / AMBER / RED RESULT',
      tech: 'Explainable Forensic Report',
      summary: 'Generates a transparent breakdown with actionable verification guidance.',
      detail:
        'Presents separate findings for Machine Learning, Rule-Based Checks, and Metadata Forensics alongside recommended verification steps.',
    },
  ];

  const certificateSteps = [
    {
      step: '01',
      title: 'CERTIFICATE UPLOAD',
      tech: 'PNG / JPG / JPEG / PDF Ingestion',
      detail:
        'Ingests the uploaded certificate image or PDF document for structural and optical analysis.',
    },
    {
      step: '02',
      title: 'CERTIFICATE ID EXTRACTION',
      tech: 'OCR + Alphanumeric Pattern Matching',
      detail:
        'Locates and extracts the printed certificate or credential identifier from the document layout.',
    },
    {
      step: '03',
      title: 'QR CODE READING',
      tech: 'OpenCV / QR Matrix Decoder',
      detail:
        'Detects embedded QR barcodes and decodes the embedded destination verification URL.',
    },
    {
      step: '04',
      title: 'DOMAIN COMPARISON',
      tech: 'Hostname & Subdomain Alignment Check',
      detail:
        'Compares the decoded QR destination hostname against the issuing organization website printed on the certificate to catch spoofing redirects.',
    },
    {
      step: '05',
      title: 'DATE VALIDATION',
      tech: 'Chronological Consistency Verifier',
      detail:
        'Validates that the extracted Issue Date and Expiry Date follow logical chronological order.',
    },
    {
      step: '06',
      title: 'SIGNATORY CHECK',
      tech: 'Attribution & Title Inspection',
      detail:
        'Checks whether named signatory details and official designations are present and consistent.',
    },
    {
      step: '07',
      title: 'FINAL ASSESSMENT',
      tech: 'GREEN / AMBER / RED Verification Report',
      detail:
        'Produces an itemized verification report while reminding users that QR decoding alone does not replace checking the official issuing registry.',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="text-xs font-semibold text-[#3B82F6] mb-1">
            System Architecture & Forensic Methodology
          </div>
          <h1 className="text-2xl font-bold text-[#101827] font-display">
            How VeriWork Works
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Explore the dual forensic verification pipelines for Corporate Offer Letters
            (src/analyze_v2.py) and Certificates (src/check_certificate.py).
          </p>
        </div>

        {/* Interactive Pipeline Switcher */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start md:self-auto">
          <button
            type="button"
            onClick={() => setActivePipeline('OFFER')}
            className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activePipeline === 'OFFER'
                ? 'bg-white text-[#101827] shadow-xs'
                : 'text-slate-600 hover:text-[#101827]'
            }`}
          >
            Offer Letter Pipeline (10 Stages)
          </button>
          <button
            type="button"
            onClick={() => setActivePipeline('CERTIFICATE')}
            className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activePipeline === 'CERTIFICATE'
                ? 'bg-white text-[#101827] shadow-xs'
                : 'text-slate-600 hover:text-[#101827]'
            }`}
          >
            Certificate Verification Flow (7 Stages)
          </button>
        </div>
      </div>

      {activePipeline === 'OFFER' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Interactive Vertical Pipeline Flow */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-base font-bold text-[#101827] font-display mb-1">
              Offer Letter Verification Architecture
            </h2>
            <p className="text-xs text-slate-500 mb-6">
              Select any stage in the pipeline below to inspect its technical role and
              data transformation.
            </p>

            <div className="space-y-2">
              {offerSteps.map((item, idx) => {
                const isSelected = selectedOfferStep === idx;
                return (
                  <React.Fragment key={item.step}>
                    <button
                      type="button"
                      onClick={() => setSelectedOfferStep(idx)}
                      className={`w-full text-left p-4 rounded-lg border transition-colors cursor-pointer flex items-start justify-between gap-4 ${
                        isSelected
                          ? 'bg-[#101827] text-white border-[#101827]'
                          : 'bg-[#F8FAFC] hover:bg-slate-100 text-[#101827] border-slate-200'
                      }`}
                    >
                      <div className="flex items-start gap-3.5">
                        <span
                          className={`text-xs font-mono font-semibold px-2 py-0.5 rounded ${
                            isSelected
                              ? 'bg-[#3B82F6] text-white'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {item.step}
                        </span>
                        <div>
                          <div className="text-sm font-bold font-display">
                            {item.title}
                          </div>
                          <div
                            className={`text-xs mt-0.5 ${
                              isSelected ? 'text-slate-300' : 'text-slate-600'
                            }`}
                          >
                            {item.summary}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`text-xs font-mono shrink-0 hidden sm:inline ${
                          isSelected ? 'text-blue-300' : 'text-slate-500'
                        }`}
                      >
                        {item.tech}
                      </span>
                    </button>
                    {idx < offerSteps.length - 1 && (
                      <div className="flex justify-center py-0.5">
                        <ArrowDown className="w-4 h-4 text-slate-400" />
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* Right Column: Selected Stage Deep-Dive & EMSCAD Model Specifications */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="text-xs font-mono text-[#3B82F6] font-semibold mb-2">
                Stage {offerSteps[selectedOfferStep].step} Specification
              </div>
              <h3 className="text-lg font-bold text-[#101827] font-display mb-2">
                {offerSteps[selectedOfferStep].title}
              </h3>
              <div className="text-xs font-mono text-slate-500 pb-4 mb-4 border-b border-slate-200">
                Component: {offerSteps[selectedOfferStep].tech}
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                {offerSteps[selectedOfferStep].detail}
              </p>
            </div>

            {/* Machine Learning Engine Card (Exact Project Specifications) */}
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="text-xs font-semibold text-[#3B82F6] mb-1">
                Machine Learning Benchmark Truth
              </div>
              <h3 className="text-base font-bold text-[#101827] font-display mb-4">
                EMSCAD Supervised Classifier
              </h3>

              <div className="divide-y divide-slate-200 text-xs border-t border-b border-slate-200">
                <div className="py-2.5 flex justify-between gap-4">
                  <span className="text-slate-500">Dataset</span>
                  <span className="font-semibold text-[#101827] text-right">
                    EMSCAD (Employment Scam Aegean Dataset)
                  </span>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <span className="text-slate-500">Total Job Postings</span>
                  <span className="font-mono tabular-nums font-semibold text-[#101827]">
                    17,880
                  </span>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <span className="text-slate-500">Fraudulent Job Postings</span>
                  <span className="font-mono tabular-nums font-semibold text-[#DC2626]">
                    866
                  </span>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <span className="text-slate-500">NLP Preprocessing</span>
                  <span className="font-semibold text-[#101827]">NLTK</span>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <span className="text-slate-500">Feature Vectorization</span>
                  <span className="font-semibold text-[#101827]">TF-IDF</span>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <span className="text-slate-500">Best-Performing Model (of 3 compared)</span>
                  <span className="font-semibold text-[#101827]">
                    Support Vector Machine (SVM)
                  </span>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <span className="text-slate-500">Fraud-Class F1 Score</span>
                  <span className="font-mono tabular-nums font-bold text-[#16A34A]">
                    0.81
                  </span>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <span className="text-slate-500">Fraud-Class Precision / Recall</span>
                  <span className="font-mono tabular-nums font-semibold text-[#101827]">
                    0.79 / 0.83
                  </span>
                </div>
              </div>

              <div className="mt-4 p-4 bg-amber-50/70 border border-amber-200 rounded-lg text-xs text-slate-700 leading-relaxed">
                <span className="font-bold text-[#101827]">
                  Important Technical Limitation:
                </span>{' '}
                The SVM model was trained on the EMSCAD corpus of job advertisements
                rather than corporate offer letters. It identifies learned suspicious
                recruitment language patterns and is therefore combined with deterministic
                rule-based fee checks and document metadata forensics.
              </div>

              <button
                onClick={() => onNavigate('offer-verification')}
                className="mt-5 w-full py-2.5 px-4 bg-[#101827] hover:bg-[#1E293B] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Launch Offer Letter Verification →
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="max-w-3xl mb-6">
            <h2 className="text-base font-bold text-[#101827] font-display mb-1">
              Certificate Verification Flow (src/check_certificate.py)
            </h2>
            <p className="text-xs text-slate-500">
              Seven-stage forensic verification flow inspecting certificate IDs, QR code
              destinations, domain alignment, chronological dates, and signatory
              consistency.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
            {certificateSteps.map((cStep, idx) => (
              <div
                key={cStep.step}
                className="p-4 bg-[#F8FAFC] border border-slate-200 rounded-xl flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-mono font-bold text-[#3B82F6]">
                      Stage {cStep.step}
                    </span>
                    {idx < certificateSteps.length - 1 && (
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 hidden md:inline" />
                    )}
                  </div>
                  <h3 className="text-xs font-bold text-[#101827] font-display mb-1.5">
                    {cStep.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{cStep.detail}</p>
                </div>
                <div className="mt-4 pt-2 border-t border-slate-200 text-[11px] font-mono text-slate-500">
                  {cStep.tech}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 bg-slate-50 border border-slate-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-xs text-slate-600">
              <strong className="text-[#101827]">Forensic Verification Note:</strong>{' '}
              Decoding a QR code or matching its domain to the printed website checks for
              tampering indicators, but does not replace live registry verification with
              the issuing authority.
            </div>
            <button
              onClick={() => onNavigate('certificate-verification')}
              className="px-4 py-2 bg-[#3B82F6] hover:bg-blue-600 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open Certificate Verifier →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
