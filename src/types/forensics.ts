export type RiskClassification = 'GREEN' | 'AMBER' | 'RED';

export type DocumentCategory = 'OFFER_LETTER' | 'CERTIFICATE';

export type PageRoute =
  | 'landing'
  | 'dashboard'
  | 'offer-verification'
  | 'certificate-verification'
  | 'analysis-results'
  | 'history'
  | 'how-it-works'
  | 'about'
  | 'settings';

export type ExecutionMode = 'DEMO' | 'LIVE_BACKEND';

export interface ExtractedOfferInfo {
  companyName: string;
  candidateName: string;
  jobDesignation: string;
  salary: string;
  joiningDate: string;
  offerDate: string;
  paymentStatements: string;
  contactInfo: string;
  companyWebsite: string;
  emailAddresses: string;
  extractionMethod: 'PDFPlumber (PDF Stream Parser)' | 'Tesseract OCR (Image Text Pipeline)';
  rawTextExcerpt: string;
}

export interface MLAnalysisFindings {
  modelUsed: 'Support Vector Machine (SVM)';
  featureExtraction: 'TF-IDF (Term Frequency–Inverse Document Frequency)';
  nlpPreprocessing: 'NLTK (Tokenization, Stopword Removal, Lemmatization)';
  dataset: 'EMSCAD (Employment Scam Aegean Dataset)';
  datasetStats: {
    totalPostings: 17880;
    fraudulentPostings: 866;
  };
  benchmarkMetrics: {
    f1Score: 0.81;
    precision: 0.79;
    recall: 0.83;
  };
  mlClassification: 'Low Recruitment Pattern Risk' | 'Elevated Recruitment Pattern Risk' | 'High-Risk Recruitment Language Detected';
  extractedSuspiciousPatterns: string[];
  cleanedTokenCount: number;
  matchedVocabularyTerms: string[];
  explanation: string;
  technicalLimitationNote: string;
}

export interface RuleViolation {
  id: string;
  phrase: string;
  category: 'Advance Fee / Financial Scam' | 'Urgency & Coercion' | 'Unverified Communication Channel' | 'Contractual Anomaly';
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  explanation: string;
  extractedContext: string;
}

export interface MetadataProperty {
  label: string;
  value: string;
  isAvailable: boolean;
}

export interface MetadataAnomaly {
  id: string;
  indicator: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  detail: string;
}

export interface MetadataAnalysisFindings {
  creationDate: string;
  modificationDate: string;
  author: string;
  creatorSoftware: string;
  producerEngine: string;
  pdfVersion: string;
  fileSizeFormatted: string;
  mimeType: string;
  detectedProperties: MetadataProperty[];
  inferredIndicators: MetadataAnomaly[];
  summaryNote: string;
}

export interface OfferLetterAnalysisResult {
  id: string;
  category: 'OFFER_LETTER';
  documentName: string;
  fileSize: string;
  analyzedAt: string;
  isDemoSample: boolean;
  executionSource: 'Demonstration Sample' | 'Local Client Inspection Engine' | 'Python FastAPI/Flask Backend (src/analyze_v2.py)';
  classification: RiskClassification;
  classificationTitle: string;
  classificationSummary: string;
  scoringBreakdown: {
    mlSignal: RiskClassification;
    ruleSignal: RiskClassification;
    metadataSignal: RiskClassification;
    formulaExplanation: string;
  };
  extractedInfo: ExtractedOfferInfo;
  mlAnalysis: MLAnalysisFindings;
  ruleAnalysis: {
    triggeredCount: number;
    findings: RuleViolation[];
    contextNote: string;
  };
  metadataAnalysis: MetadataAnalysisFindings;
  overallAssessment: string[];
  recommendedActions: string[];
}

export interface CertificateCheckItem {
  id: 'CERTIFICATE_ID' | 'QR_CODE' | 'DOMAIN_MATCH' | 'DATE_VALIDATION' | 'SIGNATORY';
  title: string;
  question: string;
  status: 'PASSED' | 'WARNING' | 'FAILED';
  finding: string;
  detail: string;
}

export interface CertificateExtractedInfo {
  certificateHolder: string;
  certificateId: string;
  issuingOrganization: string;
  issueDate: string;
  expiryDate: string;
  printedWebsite: string;
  qrCodeUrl: string;
  signatoryDetails: string;
}

export interface CertificateAnalysisResult {
  id: string;
  category: 'CERTIFICATE';
  documentName: string;
  fileSize: string;
  analyzedAt: string;
  isDemoSample: boolean;
  executionSource: 'Demonstration Sample' | 'Local Client Inspection Engine' | 'Python FastAPI/Flask Backend (src/check_certificate.py)';
  classification: RiskClassification;
  classificationTitle: string;
  classificationSummary: string;
  extractedInfo: CertificateExtractedInfo;
  checks: CertificateCheckItem[];
  overallAssessment: string[];
  recommendedActions: string[];
}

export type ForensicAnalysisResult = OfferLetterAnalysisResult | CertificateAnalysisResult;

export interface AppSettings {
  maxUploadSizeMB: number;
  backendApiUrl: string;
  preferLiveBackend: boolean;
  persistHistoryLocally: boolean;
  strictRuleContextCheck: boolean;
}
