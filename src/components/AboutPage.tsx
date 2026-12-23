import React from 'react';
import {
  Award,
  BookOpen,
  Code2,
  Cpu,
  Database,
  GraduationCap,
  Layers,
  Shield,
  Smartphone,
  Terminal,
  Users,
} from 'lucide-react';
import { PageRoute } from '../types/forensics';

interface AboutPageProps {
  onNavigate: (page: PageRoute) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-8">
      {/* Institution & Project Header Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <div className="text-xs font-semibold text-[#3B82F6] mb-2">
          Academic Final-Semester Capstone Project
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#101827] font-display mb-2">
          VeriWork: An AI-Powered Document Forensic Analysis Engine for Detecting
          Fraudulent Corporate Offer Letters
        </h1>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
          Developed at the Department of Computer Applications (BCA), Madras Christian
          College, VeriWork is an accessible document screening system that helps fresh
          graduates and job seekers identify suspicious corporate offer letters and
          certificates before making important career or financial decisions.
        </p>

        <div className="mt-6 pt-6 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
          <div>
            <div className="text-xs text-slate-500">Institution</div>
            <div className="font-bold text-[#101827] mt-0.5">
              Madras Christian College
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Department</div>
            <div className="font-bold text-[#101827] mt-0.5">
              Department of Computer Applications (BCA)
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Project Guide</div>
            <div className="font-bold text-[#101827] mt-0.5">Mrs. Sathiya Priya</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Project Domains</div>
            <div className="font-bold text-[#101827] mt-0.5">
              AI & Machine Learning · Cybersecurity & Digital Forensics
            </div>
          </div>
        </div>
      </div>

      {/* Project Team & Academic Supervision */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center gap-2.5 mb-4">
            <Users className="w-5 h-5 text-[#3B82F6]" />
            <h2 className="text-lg font-bold text-[#101827] font-display">
              Project Team & Academic Guide
            </h2>
          </div>

          <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
            <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="text-sm font-bold text-[#101827]">Swetha M</div>
                <div className="text-xs text-slate-500">
                  Department of Computer Applications (BCA) · Madras Christian College
                </div>
              </div>
              <div className="text-xs font-mono font-semibold text-[#101827] tabular-nums">
                Reg. No: 24017213318
              </div>
            </div>

            <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="text-sm font-bold text-[#101827]">Sai Prasad S</div>
                <div className="text-xs text-slate-500">
                  Department of Computer Applications (BCA) · Madras Christian College
                </div>
              </div>
              <div className="text-xs font-mono font-semibold text-[#101827] tabular-nums">
                Reg. No: 24017213347
              </div>
            </div>

            <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="text-sm font-bold text-[#101827]">
                  Mrs. Sathiya Priya
                </div>
                <div className="text-xs text-slate-500">
                  Project Guide · Department of Computer Applications (BCA)
                </div>
              </div>
              <div className="text-xs font-medium text-[#3B82F6]">
                Faculty Supervisor
              </div>
            </div>
          </div>

          <div className="mt-6">
            <h3 className="text-sm font-bold text-[#101827] font-display mb-2">
              Project Objective
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              To develop an accessible, explainable document screening system that helps
              job seekers identify suspicious corporate offer letters and certificates
              before making important employment decisions, combining supervised machine
              learning on recruitment datasets with deterministic fraud rules and file
              metadata forensics.
            </p>
          </div>
        </div>

        {/* Preserved Python Scripts & Future Roadmap */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <Terminal className="w-5 h-5 text-[#3B82F6]" />
              <h2 className="text-lg font-bold text-[#101827] font-display">
                Core Python Engine & Roadmap
              </h2>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-3.5 bg-[#F8FAFC] border border-slate-200 rounded-lg">
                <div className="font-mono font-bold text-[#101827]">
                  src/analyze_v2.py
                </div>
                <p className="text-slate-600 mt-1">
                  Primary Python offer letter forensic module integrating PDFPlumber,
                  Tesseract OCR, NLTK text preprocessing, TF-IDF vectorization, EMSCAD
                  SVM classification, rule-based checks, and PDF metadata inspection.
                </p>
              </div>

              <div className="p-3.5 bg-[#F8FAFC] border border-slate-200 rounded-lg">
                <div className="font-mono font-bold text-[#101827]">
                  src/check_certificate.py
                </div>
                <p className="text-slate-600 mt-1">
                  Dedicated Python certificate verification module supporting Certificate
                  ID extraction, OpenCV QR code detection and URL decoding, domain
                  comparison, chronological date validation, and signatory checks.
                </p>
              </div>

              <div className="p-3.5 bg-[#F8FAFC] border border-slate-200 rounded-lg">
                <div className="font-bold text-[#101827]">
                  Upcoming Roadmap Features (In Development)
                </div>
                <p className="text-slate-600 mt-1">
                  1. Server-generated PDF Forensic Report export · 2. Automated Email
                  verification & report dispatch · 3. Cross-platform Flutter & Hive
                  mobile companion app.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between">
            <button
              onClick={() => onNavigate('how-it-works')}
              className="text-xs font-semibold text-[#3B82F6] hover:text-blue-700 cursor-pointer"
            >
              Inspect Technical Pipeline →
            </button>
            <button
              onClick={() => onNavigate('offer-verification')}
              className="px-4 py-2 bg-[#101827] hover:bg-[#1E293B] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
            >
              Verify Document
            </button>
          </div>
        </div>
      </div>

      {/* Full Intended Architecture Matrix */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="text-base font-bold text-[#101827] font-display mb-4">
          Intended Multi-Platform Technology Architecture
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="p-4 bg-[#F8FAFC] border border-slate-200 rounded-lg">
            <div className="font-bold text-[#101827] mb-1">Frontend & Mobile</div>
            <div className="text-slate-600">
              React · TypeScript · Tailwind CSS · Flutter & Dart (Mobile Companion)
            </div>
          </div>
          <div className="p-4 bg-[#F8FAFC] border border-slate-200 rounded-lg">
            <div className="font-bold text-[#101827] mb-1">Backend & ML Engine</div>
            <div className="text-slate-600">
              Python · FastAPI / Flask · Scikit-learn · NLTK · TF-IDF · SVM
            </div>
          </div>
          <div className="p-4 bg-[#F8FAFC] border border-slate-200 rounded-lg">
            <div className="font-bold text-[#101827] mb-1">
              Document & QR Processing
            </div>
            <div className="text-slate-600">
              PDFPlumber · Tesseract OCR · OpenCV · QR Code Decoder
            </div>
          </div>
          <div className="p-4 bg-[#F8FAFC] border border-slate-200 rounded-lg">
            <div className="font-bold text-[#101827] mb-1">
              Persistence & Tooling
            </div>
            <div className="text-slate-600">
              SQLite · Firebase Authentication · Hive (Flutter) · VS Code · Anaconda ·
              Android Studio · GitHub
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
