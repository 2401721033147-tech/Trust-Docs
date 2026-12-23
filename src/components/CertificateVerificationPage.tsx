import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  AlertTriangle,
  Award,
  CheckCircle2,
  FileText,
  Image as ImageIcon,
  Loader2,
  QrCode,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  analyzeUploadedCertificate,
  DEMO_CERTIFICATE_SAMPLES,
} from '../services/forensicEngine';
import { AppSettings, CertificateAnalysisResult } from '../types/forensics';
import certBg3d from '../assets/cert-bg-3d.jpg';
import { RoyalScrollScene } from './RoyalScrollScene';

interface CertificateVerificationPageProps {
  settings: AppSettings;
  backendOnline: boolean;
  onAnalysisComplete: (result: CertificateAnalysisResult) => void;
}

const CERTIFICATE_PIPELINE_STAGES = [
  'Certificate image / PDF ingestion',
  'Certificate ID extraction',
  'QR code detection and reading',
  'QR destination URL extraction',
  'QR domain comparison with printed website',
  'Date validation',
  'Signatory information validation',
  'Final verification assessment',
];

export const CertificateVerificationPage: React.FC<
  CertificateVerificationPageProps
> = ({ settings, backendOnline, onAnalysisComplete }) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Optional / Assisted inspection fields for local browser verification
  const [certificateHolder, setCertificateHolder] = useState('');
  const [certificateId, setCertificateId] = useState('');
  const [issuingOrganization, setIssuingOrganization] = useState('');
  const [issueDate, setIssueDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [printedWebsite, setPrintedWebsite] = useState('');
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [signatoryDetails, setSignatoryDetails] = useState('');

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeStageIndex, setActiveStageIndex] = useState(-1);

  const handleFileSelection = (file: File) => {
    setErrorMessage(null);
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (!['png', 'jpg', 'jpeg', 'pdf'].includes(ext)) {
      setErrorMessage('Please upload a PNG, JPG, JPEG, or PDF certificate file.');
      return;
    }

    const maxBytes = settings.maxUploadSizeMB * 1024 * 1024;
    if (file.size > maxBytes) {
      setErrorMessage(
        `File exceeds maximum configured size of ${settings.maxUploadSizeMB} MB.`
      );
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemoveFile = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl(null);
    setErrorMessage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleRunVerification = async () => {
    if (!selectedFile) return;
    setIsAnalyzing(true);
    setErrorMessage(null);

    try {
      for (let i = 0; i < CERTIFICATE_PIPELINE_STAGES.length; i++) {
        setActiveStageIndex(i);
        await new Promise((r) => setTimeout(r, 180));
      }

      let result: CertificateAnalysisResult | null = null;
      if (settings.preferLiveBackend && backendOnline) {
        try {
          const formData = new FormData();
          formData.append('file', selectedFile);
          const resp = await fetch(
            `${settings.backendApiUrl}/api/analyze/certificate`,
            {
              method: 'POST',
              body: formData,
            }
          );
          if (resp.ok) {
            result = (await resp.json()) as CertificateAnalysisResult;
          }
        } catch {
          // Fall back to local inspection
        }
      }

      if (!result) {
        result = await analyzeUploadedCertificate(selectedFile, {
          certificateHolder,
          certificateId,
          issuingOrganization,
          issueDate,
          expiryDate,
          printedWebsite,
          qrCodeUrl,
          signatoryDetails,
        });
      }

      onAnalysisComplete(result);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Failed to complete certificate verification.'
      );
    } finally {
      setIsAnalyzing(false);
      setActiveStageIndex(-1);
    }
  };

  return (
    <RoyalScrollScene backgroundImage={certBg3d} accentVariant="red-blue">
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
            Module Two · Certificate Tampering & QR Domain Forensics
            (src/check_certificate.py)
          </div>
          <h1 className="text-2xl font-bold text-[#101827] font-display">
            Certificate Verification Module
          </h1>
          <p className="text-sm text-slate-600 mt-0.5 max-w-2xl">
            Inspect certificates for possible tampering indicators by validating
            Certificate IDs, QR destination URLs, domain alignment with printed websites,
            date chronology, and signatory attribution.
          </p>
        </div>

        <div className="text-xs text-slate-600 bg-[#F8FAFC] border border-slate-200 rounded-lg px-4 py-2.5 shrink-0">
          <div>Supported Formats: PNG, JPG, JPEG, PDF</div>
          <div className="mt-0.5">
            Max Upload Size:{' '}
            <strong className="font-mono text-[#101827]">
              {settings.maxUploadSizeMB} MB
            </strong>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: File Upload & Certificate Parameters */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-base font-bold text-[#101827] font-display mb-1">
              01. Upload Certificate Image or PDF
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              Upload the certificate file to run the 8-stage verification pipeline.
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept=".png,.jpg,.jpeg,.pdf,image/png,image/jpeg,application/pdf"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleFileSelection(e.target.files[0]);
                }
              }}
              className="hidden"
            />

            {!selectedFile ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-300 hover:border-[#3B82F6] bg-[#F8FAFC] rounded-xl p-8 text-center transition-colors cursor-pointer"
              >
                <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 flex items-center justify-center mx-auto mb-3">
                  <QrCode className="w-5 h-5 text-[#3B82F6]" />
                </div>
                <div className="text-sm font-bold text-[#101827] mb-1">
                  Click to upload a Certificate (PNG, JPG, JPEG, PDF)
                </div>
                <p className="text-xs text-slate-500 mb-4">
                  Extracts available text and cross-checks QR destination domain against
                  printed organization domain
                </p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#101827] hover:bg-[#1E293B] rounded-lg transition-colors cursor-pointer"
                >
                  Select Certificate File
                </button>
              </div>
            ) : (
              <div className="border border-slate-200 rounded-xl p-4 bg-[#F8FAFC] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-[#101827] text-white flex items-center justify-center shrink-0">
                      {selectedFile.type.startsWith('image/') ? (
                        <ImageIcon className="w-4 h-4 text-[#3B82F6]" />
                      ) : (
                        <FileText className="w-4 h-4 text-[#3B82F6]" />
                      )}
                    </div>
                    <div>
                      <div className="text-xs font-bold font-mono text-[#101827] break-all">
                        {selectedFile.name}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                        {(selectedFile.size / 1024).toFixed(1)} KB
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Replace</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleRemoveFile}
                      className="px-3 py-1.5 text-xs font-semibold text-[#DC2626] bg-white border border-red-200 rounded-lg flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>

                {previewUrl && selectedFile.type.startsWith('image/') && (
                  <div className="bg-white border border-slate-200 rounded-lg p-2">
                    <img
                      src={previewUrl}
                      alt="Uploaded certificate preview"
                      className="max-h-52 mx-auto object-contain rounded"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Assisted / Extracted Verification Parameters */}
            <div className="mt-6 pt-6 border-t border-slate-200">
              <h3 className="text-sm font-bold text-[#101827] font-display mb-1">
                02. Certificate & QR Domain Parameters (Optional Assisted Input)
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                When running without a live Python OpenCV/Tesseract backend, you may enter
                the printed website, decoded QR URL, or dates from your certificate to
                test the forensic domain-comparison and date-consistency checks. Any field
                left blank will be reported honestly as &ldquo;Not detected&rdquo;.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Certificate Holder Name
                  </label>
                  <input
                    type="text"
                    value={certificateHolder}
                    onChange={(e) => setCertificateHolder(e.target.value)}
                    placeholder="e.g., Swetha M"
                    className="w-full px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#3B82F6]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Certificate ID
                  </label>
                  <input
                    type="text"
                    value={certificateId}
                    onChange={(e) => setCertificateId(e.target.value)}
                    placeholder="e.g., CSFA-2026-99204"
                    className="w-full px-3 py-2 font-mono bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#3B82F6]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Issuing Organization
                  </label>
                  <input
                    type="text"
                    value={issuingOrganization}
                    onChange={(e) => setIssuingOrganization(e.target.value)}
                    placeholder="e.g., CyberSecurity Forensics Alliance"
                    className="w-full px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#3B82F6]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Signatory Details
                  </label>
                  <input
                    type="text"
                    value={signatoryDetails}
                    onChange={(e) => setSignatoryDetails(e.target.value)}
                    placeholder="e.g., Prof. A. K. Natarajan, Chair"
                    className="w-full px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#3B82F6]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Printed Website on Certificate
                  </label>
                  <input
                    type="text"
                    value={printedWebsite}
                    onChange={(e) => setPrintedWebsite(e.target.value)}
                    placeholder="e.g., https://www.csfalliance.org"
                    className="w-full px-3 py-2 font-mono bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#3B82F6]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    QR Code Destination URL
                  </label>
                  <input
                    type="text"
                    value={qrCodeUrl}
                    onChange={(e) => setQrCodeUrl(e.target.value)}
                    placeholder="e.g., https://verify.csfalliance.org/cert/1"
                    className="w-full px-3 py-2 font-mono bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#3B82F6]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Issue Date (YYYY-MM-DD)
                  </label>
                  <input
                    type="date"
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                    className="w-full px-3 py-2 font-mono bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#3B82F6]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Expiry Date (Optional, YYYY-MM-DD)
                  </label>
                  <input
                    type="date"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="w-full px-3 py-2 font-mono bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#3B82F6]"
                  />
                </div>
              </div>
            </div>

            {errorMessage && (
              <div className="mt-4 p-3.5 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2.5 text-xs text-[#DC2626]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                disabled={!selectedFile || isAnalyzing}
                onClick={handleRunVerification}
                className="w-full sm:w-auto px-6 py-3 text-sm font-semibold text-white bg-[#3B82F6] hover:bg-blue-600 disabled:bg-slate-300 disabled:text-slate-500 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Running 8-Stage Certificate Pipeline...</span>
                  </>
                ) : (
                  <>
                    <Award className="w-4 h-4" />
                    <span>Verify Certificate</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 8-Stage Progress Visualization */}
          {isAnalyzing && (
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-[#101827] font-display">
                  Certificate Verification Pipeline
                </h3>
                <span className="text-xs font-mono text-[#3B82F6]">
                  Stage {Math.min(activeStageIndex + 1, 8)} of 8
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {CERTIFICATE_PIPELINE_STAGES.map((stage, idx) => {
                  const isDone = idx < activeStageIndex;
                  const isCurrent = idx === activeStageIndex;
                  return (
                    <div
                      key={stage}
                      className={`p-2.5 rounded-lg border text-xs flex items-center gap-2 ${
                        isCurrent
                          ? 'bg-blue-50 border-blue-200 text-[#101827] font-semibold'
                          : isDone
                          ? 'bg-[#F8FAFC] border-slate-200 text-slate-700'
                          : 'bg-white border-slate-100 text-slate-400'
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                      ) : isCurrent ? (
                        <Loader2 className="w-3.5 h-3.5 text-[#3B82F6] animate-spin shrink-0" />
                      ) : (
                        <span className="w-3.5 h-3.5 rounded-full border border-slate-300 shrink-0" />
                      )}
                      <span>
                        0{idx + 1}. {stage}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Certificate Demo Samples & Important Verification Advisory */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="text-xs font-semibold text-[#3B82F6] mb-1">
              Mode B · Certificate Demonstration Samples
            </div>
            <h2 className="text-base font-bold text-[#101827] font-display mb-2">
              Pre-Analyzed Certificate Benchmark Cases
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed mb-5">
              Inspect fictional certificate verification scenarios showing QR domain
              spoofing (RED), missing QR code (AMBER), and consistent domain alignment
              (GREEN).
            </p>

            <div className="space-y-3">
              {DEMO_CERTIFICATE_SAMPLES.map((sample) => (
                <div
                  key={sample.id}
                  className="p-4 bg-[#F8FAFC] border border-slate-200 rounded-xl space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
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
                        <span>AMBER – Review</span>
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
                  <p className="text-xs text-slate-600 line-clamp-2">
                    {sample.classificationSummary}
                  </p>

                  <button
                    type="button"
                    onClick={() => onAnalysisComplete(sample)}
                    className="w-full py-2 px-3 text-xs font-semibold text-[#101827] bg-white hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors cursor-pointer"
                  >
                    Inspect Certificate Report →
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Mandatory QR Authenticity Advisory */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 text-xs space-y-2.5">
            <h3 className="text-sm font-bold text-[#101827] font-display">
              Important Certificate Forensics Advisory
            </h3>
            <p className="text-slate-600 leading-relaxed">
              1. <strong>Reading a QR code does not prove authenticity:</strong> Anyone
              can generate a QR code encoding an arbitrary URL.
            </p>
            <p className="text-slate-600 leading-relaxed">
              2. <strong>Domain alignment is a consistency check:</strong> While a
              mismatch between the QR destination domain and the printed website strongly
              indicates tampering, a matching domain still requires verifying the
              Certificate ID directly on the issuing authority’s official registry.
            </p>
          </div>
        </div>
      </div>
    </div>
    </RoyalScrollScene>
  );
};
