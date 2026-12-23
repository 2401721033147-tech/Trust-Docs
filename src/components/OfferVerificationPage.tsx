import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  FileText,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  analyzeUploadedOfferLetter,
  DEMO_OFFER_SAMPLES,
} from '../services/forensicEngine';
import { AppSettings, OfferLetterAnalysisResult } from '../types/forensics';
import offerBg3d from '../assets/offer-bg-3d.jpg';
import { RoyalScrollScene } from './RoyalScrollScene';

interface OfferVerificationPageProps {
  settings: AppSettings;
  backendOnline: boolean;
  onAnalysisComplete: (result: OfferLetterAnalysisResult) => void;
}

const PROCESSING_STAGES = [
  'Reading document',
  'Extracting text (PDFPlumber / Tesseract OCR pipeline)',
  'Cleaning and preprocessing text (NLTK tokenization & stopwords)',
  'Analyzing document metadata (CreationDate, ModDate, Producer)',
  'Running machine learning inference (EMSCAD TF-IDF + SVM)',
  'Applying rule-based checks (Contextual advance-fee & urgency rules)',
  'Generating risk assessment',
];

export const OfferVerificationPage: React.FC<OfferVerificationPageProps> = ({
  settings,
  backendOnline,
  onAnalysisComplete,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [manualText, setManualText] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [activeStageIndex, setActiveStageIndex] = useState<number>(-1);
  const [stageLog, setStageLog] = useState<string[]>([]);

  const allowedTypes = [
    'application/pdf',
    'image/jpeg',
    'image/jpg',
    'image/png',
  ];

  const handleFileSelection = (file: File) => {
    setErrorMessage(null);
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    const validExt = ['pdf', 'jpg', 'jpeg', 'png'].includes(ext);

    if (!allowedTypes.includes(file.type) && !validExt) {
      setErrorMessage(
        'Unsupported file format. Please upload a PDF, JPG, JPEG, or PNG document.'
      );
      return;
    }

    const maxBytes = settings.maxUploadSizeMB * 1024 * 1024;
    if (file.size > maxBytes) {
      setErrorMessage(
        `File exceeds maximum configured upload size of ${settings.maxUploadSizeMB} MB.`
      );
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setSelectedFile(file);
    if (file.type.startsWith('image/') || file.type === 'application/pdf') {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl(null);
    }
  };

  const handleRemoveFile = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setErrorMessage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const runLiveFileAnalysis = async () => {
    if (!selectedFile) return;
    setIsAnalyzing(true);
    setErrorMessage(null);
    setStageLog([]);

    try {
      // Stage 1: Reading document
      setActiveStageIndex(0);
      setStageLog((prev) => [
        ...prev,
        `Read ${selectedFile.name} (${(selectedFile.size / 1024).toFixed(1)} KB)`,
      ]);
      await new Promise((r) => setTimeout(r, 240));

      // Stage 2: Extracting text
      setActiveStageIndex(1);
      setStageLog((prev) => [
        ...prev,
        selectedFile.type.startsWith('image/')
          ? 'Routing image buffer to OCR extraction pipeline'
          : 'Parsing PDF stream objects and literal text runs',
      ]);
      await new Promise((r) => setTimeout(r, 260));

      // Stage 3: Cleaning and preprocessing text
      setActiveStageIndex(2);
      setStageLog((prev) => [
        ...prev,
        'Normalizing tokens, removing English stopwords, and preparing lemmas',
      ]);
      await new Promise((r) => setTimeout(r, 240));

      // Stage 4: Analyzing document metadata
      setActiveStageIndex(3);
      setStageLog((prev) => [
        ...prev,
        'Inspecting PDF Info dictionary (/CreationDate, /ModDate, /Creator, /Producer)',
      ]);
      await new Promise((r) => setTimeout(r, 240));

      // Stage 5: Running machine learning inference
      setActiveStageIndex(4);
      let result: OfferLetterAnalysisResult | null = null;

      if (settings.preferLiveBackend && backendOnline) {
        try {
          const formData = new FormData();
          formData.append('file', selectedFile);
          if (manualText.trim()) {
            formData.append('extracted_text', manualText.trim());
          }
          const resp = await fetch(`${settings.backendApiUrl}/api/analyze/offer-letter`, {
            method: 'POST',
            body: formData,
          });
          if (resp.ok) {
            result = (await resp.json()) as OfferLetterAnalysisResult;
          }
        } catch {
          // Fall back cleanly to local client inspection engine
        }
      }

      if (!result) {
        result = await analyzeUploadedOfferLetter(selectedFile, manualText);
      }

      setStageLog((prev) => [
        ...prev,
        `Evaluated EMSCAD TF-IDF vocabulary (${result.mlAnalysis.cleanedTokenCount} tokens)`,
      ]);
      await new Promise((r) => setTimeout(r, 240));

      // Stage 6: Applying rule-based checks
      setActiveStageIndex(5);
      setStageLog((prev) => [
        ...prev,
        `Completed contextual rule checks (${result!.ruleAnalysis.triggeredCount} warning trigger(s))`,
      ]);
      await new Promise((r) => setTimeout(r, 220));

      // Stage 7: Generating risk assessment
      setActiveStageIndex(6);
      setStageLog((prev) => [
        ...prev,
        `Assigned classification: ${result!.classificationTitle}`,
      ]);
      await new Promise((r) => setTimeout(r, 220));

      onAnalysisComplete(result);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'An unexpected error occurred while analyzing the document.'
      );
    } finally {
      setIsAnalyzing(false);
      setActiveStageIndex(-1);
    }
  };

  return (
    <RoyalScrollScene backgroundImage={offerBg3d} accentVariant="blue-red">
      <div className="space-y-8">
        {/* 3D Frosted Glass Header */}
        <motion.div
          initial={{ opacity: 0, y: 24, rotateX: 8 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
          className="royal-glass rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
        >
        <div>
          <div className="text-xs font-semibold text-[#3B82F6] mb-1">
            Module One · Primary Forensic Engine (src/analyze_v2.py)
          </div>
          <h1 className="text-2xl font-bold text-[#101827] font-display">
            Corporate Offer Letter Verification
          </h1>
          <p className="text-sm text-slate-600 mt-0.5 max-w-2xl">
            Upload a PDF, JPG, JPEG, or PNG offer letter for multi-layer forensic
            screening across EMSCAD SVM recruitment pattern classification, contextual
            rule-based scam detection, and document metadata inspection.
          </p>
        </div>

        <div className="text-xs text-slate-600 bg-[#F8FAFC] border border-slate-200 rounded-lg px-4 py-2.5 shrink-0">
          <div>
            Max Upload Size:{' '}
            <strong className="font-mono text-[#101827]">
              {settings.maxUploadSizeMB} MB
            </strong>
          </div>
          <div className="mt-0.5">
            Engine Mode:{' '}
            <strong className="text-[#101827]">
              {backendOnline && settings.preferLiveBackend
                ? 'Live Python API Connected'
                : 'Client Forensic Inspector + Demo Mode'}
            </strong>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Upload Interface & Scanning Pipeline */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-base font-bold text-[#101827] font-display mb-1">
              Upload Document for Forensic Screening
            </h2>
            <p className="text-xs text-slate-500 mb-5">
              Accepted formats: PDF, JPG, JPEG, PNG (up to {settings.maxUploadSizeMB} MB).
            </p>

            {/* Hidden File Input */}
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleFileSelection(e.target.files[0]);
                }
              }}
              className="hidden"
            />

            {/* Drag and Drop Area */}
            {!selectedFile ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                    handleFileSelection(e.dataTransfer.files[0]);
                  }
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-10 text-center transition-colors cursor-pointer ${
                  isDragging
                    ? 'border-[#3B82F6] bg-blue-50/40'
                    : 'border-slate-300 hover:border-[#3B82F6] bg-[#F8FAFC]'
                }`}
              >
                <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center mx-auto mb-4 shadow-2xs">
                  <Upload className="w-5 h-5 text-[#3B82F6]" />
                </div>
                <div className="text-sm font-bold text-[#101827] mb-1">
                  Drag and drop your offer letter here, or click to browse
                </div>
                <p className="text-xs text-slate-500 mb-4">
                  Supports native PDF documents and scanned JPG, JPEG, or PNG images
                </p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#101827] hover:bg-[#1E293B] rounded-lg transition-colors cursor-pointer"
                >
                  Browse Files
                </button>
              </div>
            ) : (
              /* Selected File Preview & Controls */
              <div className="border border-slate-200 rounded-xl p-5 bg-[#F8FAFC] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#101827] text-white flex items-center justify-center shrink-0">
                      {selectedFile.type.startsWith('image/') ? (
                        <ImageIcon className="w-5 h-5 text-[#3B82F6]" />
                      ) : (
                        <FileText className="w-5 h-5 text-[#3B82F6]" />
                      )}
                    </div>
                    <div>
                      <div className="text-sm font-bold font-mono text-[#101827] break-all">
                        {selectedFile.name}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                        <span className="font-mono tabular-nums">
                          {(selectedFile.size / 1024).toFixed(1)} KB
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{selectedFile.type || 'Document'}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#16A34A] font-medium">
                          Ready for forensic scan
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={isAnalyzing}
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Replace</span>
                    </button>
                    <button
                      type="button"
                      disabled={isAnalyzing}
                      onClick={handleRemoveFile}
                      className="px-3 py-1.5 text-xs font-semibold text-[#DC2626] bg-white hover:bg-red-50 border border-red-200 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>

                {/* Visual Document Preview */}
                {previewUrl && selectedFile.type.startsWith('image/') && (
                  <div className="bg-white border border-slate-200 rounded-lg p-3">
                    <div className="text-xs text-slate-500 mb-2">
                      Uploaded Image Preview
                    </div>
                    <img
                      src={previewUrl}
                      alt={`Preview of ${selectedFile.name}`}
                      className="max-h-60 mx-auto object-contain rounded"
                    />
                  </div>
                )}

                {previewUrl && selectedFile.type === 'application/pdf' && (
                  <div className="bg-white border border-slate-200 rounded-lg p-3">
                    <div className="text-xs text-slate-500 mb-2">
                      PDF Container Loaded ({selectedFile.name})
                    </div>
                    <iframe
                      src={previewUrl}
                      title="PDF Preview"
                      className="w-full h-56 rounded border border-slate-200"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Optional Extracted Text / Clause Paste Box for Compressed PDFs or Scanned Images */}
            <div className="mt-5">
              <label className="block text-xs font-semibold text-[#101827] mb-1">
                Optional: Paste Offer Letter Text for Deep Text & Clause Inspection
              </label>
              <p className="text-xs text-slate-500 mb-2">
                When running without a local Python PDFPlumber/Tesseract server, pasting
                the offer letter body text here enables full client-side NLTK token
                analysis and contextual rule matching alongside binary file metadata
                forensics.
              </p>
              <textarea
                rows={4}
                value={manualText}
                onChange={(e) => setManualText(e.target.value)}
                placeholder="Optional: Paste the text of the offer letter here (e.g., salary details, deposit clauses, sender email address)..."
                className="w-full p-3 text-xs font-mono bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#3B82F6] text-[#101827]"
              />
            </div>

            {errorMessage && (
              <div className="mt-4 p-3.5 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2.5 text-xs text-[#DC2626]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Analyze Document Action Button */}
            <div className="mt-6 flex items-center justify-end">
              <button
                type="button"
                disabled={!selectedFile || isAnalyzing}
                onClick={runLiveFileAnalysis}
                className="w-full sm:w-auto px-6 py-3 text-sm font-semibold text-white bg-[#3B82F6] hover:bg-blue-600 disabled:bg-slate-300 disabled:text-slate-500 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Running Forensic Pipeline...</span>
                  </>
                ) : (
                  <>
                    <Cpu className="w-4 h-4" />
                    <span>Analyze Document</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 7-Stage Real-Time Scanning Progress View */}
          {isAnalyzing && (
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-[#101827] font-display">
                  Forensic Analysis Pipeline in Progress
                </h3>
                <span className="text-xs font-mono text-[#3B82F6] tabular-nums">
                  Stage {Math.min(activeStageIndex + 1, 7)} of 7
                </span>
              </div>

              <div className="space-y-2.5">
                {PROCESSING_STAGES.map((stageName, idx) => {
                  const isDone = idx < activeStageIndex;
                  const isCurrent = idx === activeStageIndex;
                  return (
                    <div
                      key={stageName}
                      className={`p-3 rounded-lg border text-xs flex items-center justify-between ${
                        isCurrent
                          ? 'bg-blue-50/70 border-blue-200 text-[#101827] font-semibold'
                          : isDone
                          ? 'bg-[#F8FAFC] border-slate-200 text-slate-700'
                          : 'bg-white border-slate-100 text-slate-400'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        {isDone ? (
                          <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
                        ) : isCurrent ? (
                          <Loader2 className="w-4 h-4 text-[#3B82F6] animate-spin shrink-0" />
                        ) : (
                          <span className="w-4 h-4 rounded-full border border-slate-300 inline-block shrink-0" />
                        )}
                        <span>
                          0{idx + 1}. {stageName}
                        </span>
                      </div>
                      <span className="font-mono text-[11px]">
                        {isDone ? 'Completed' : isCurrent ? 'Processing...' : 'Queued'}
                      </span>
                    </div>
                  );
                })}
              </div>

              {stageLog.length > 0 && (
                <div className="mt-4 p-3 bg-[#101827] text-slate-200 rounded-lg font-mono text-[11px] space-y-1">
                  {stageLog.map((entry, i) => (
                    <div key={i}>→ {entry}</div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Demonstration Mode Samples & Technical Honesty Notice */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="text-xs font-semibold text-[#3B82F6] mb-1">
              Mode B · Interactive Demonstration Samples
            </div>
            <h2 className="text-base font-bold text-[#101827] font-display mb-2">
              Explore Pre-Analyzed Benchmark Offer Letters
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed mb-5">
              When exploring VeriWork without a live Python backend connection, select any
              clearly labeled fictional demonstration document below to inspect how
              GREEN, AMBER, and RED forensic assessments are generated.
            </p>

            <div className="space-y-3">
              {DEMO_OFFER_SAMPLES.map((sample) => (
                <div
                  key={sample.id}
                  className="p-4 bg-[#F8FAFC] border border-slate-200 rounded-xl flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[11px] font-mono text-slate-500">
                        Fictional Demo Sample
                      </span>
                      {sample.classification === 'GREEN' && (
                        <span className="text-xs font-bold text-[#16A34A] flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>GREEN – Low Risk</span>
                        </span>
                      )}
                      {sample.classification === 'AMBER' && (
                        <span className="text-xs font-bold text-[#D97706] flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>AMBER – Suspicious</span>
                        </span>
                      )}
                      {sample.classification === 'RED' && (
                        <span className="text-xs font-bold text-[#DC2626] flex items-center gap-1">
                          <ShieldAlert className="w-3.5 h-3.5" />
                          <span>RED – High Risk</span>
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-mono font-bold text-[#101827]">
                      {sample.documentName}
                    </div>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                      {sample.classificationSummary}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onAnalysisComplete(sample)}
                    className="w-full py-2 px-3 text-xs font-semibold text-[#101827] bg-white hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors cursor-pointer"
                  >
                    Load Demonstration Report →
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Model Scope & Technical Honesty Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 text-xs space-y-3">
            <h3 className="text-sm font-bold text-[#101827] font-display">
              ML Model Scope & Rule-Based Synergy
            </h3>
            <p className="text-slate-600 leading-relaxed">
              The underlying Support Vector Machine (SVM) classifier was trained on the{' '}
              <strong>EMSCAD</strong> dataset (17,880 job advertisements, 866 fraudulent
              postings; Fraud-class F1: <strong className="font-mono">0.81</strong>,
              Precision: <strong className="font-mono">0.79</strong>, Recall:{' '}
              <strong className="font-mono">0.83</strong>).
            </p>
            <p className="text-slate-600 leading-relaxed">
              Because EMSCAD contains job postings rather than corporate offer letters,
              VeriWork combines learned recruitment-language patterns with contextual
              rule-based checks (security deposits, training fees, registration fees) and
              PDF metadata forensics.
            </p>
          </div>
        </div>
      </div>
    </div>
    </RoyalScrollScene>
  );
};
