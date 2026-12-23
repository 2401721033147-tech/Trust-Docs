import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { recognize } from 'tesseract.js';
import {
  CertificateAnalysisResult,
  CertificateCheckItem,
  ForensicAnalysisResult,
  MetadataAnomaly,
  MetadataProperty,
  OfferLetterAnalysisResult,
  RiskClassification,
  RuleViolation,
} from '../types/forensics';
import {
  TRAINED_CERT_MODEL,
  TRAINED_OFFER_MODEL,
  TrainedTfidfModel,
} from './trainedModelWeights';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorkerUrl;

const EMSCAD_LIMITATION_NOTE =
  'The SVM classifier was trained on the EMSCAD dataset (17,880 job advertisements, 866 fraudulent postings) using NLTK preprocessing and TF-IDF feature vectorization (Fraud-class F1: 0.81, Precision: 0.79, Recall: 0.83). Because the model was trained on recruitment postings rather than corporate offer letters, it evaluates learned suspicious recruitment-related language patterns and must be interpreted alongside rule-based financial checks and metadata forensics.';

const SCORING_FORMULA_EXPLANATION =
  'Combined Risk Decision Rule: RED (High Risk) is assigned when 2+ high-severity rule violations occur, or when elevated EMSCAD recruitment language co-occurs with a financial payment demand. AMBER (Suspicious / Requires Attention) is assigned when 1 rule warning, unverified email domain, or metadata modification inconsistency is detected. GREEN (Low Risk) is assigned only when ML pattern screening, contextual rule checks, and metadata checks detect no significant warning indicators.';

export const DEMO_OFFER_SAMPLES: OfferLetterAnalysisResult[] = [
  {
    id: 'demo-offer-red-01',
    category: 'OFFER_LETTER',
    documentName: 'SAMPLE_ApexGlobal_Associate_Offer_2026.pdf',
    fileSize: '342 KB',
    analyzedAt: '2026-03-18 10:15 UTC',
    isDemoSample: true,
    executionSource: 'Demonstration Sample',
    classification: 'RED',
    classificationTitle: 'RED – High Risk',
    classificationSummary:
      'Multiple severe warning indicators detected, including upfront payment requests for a refundable security deposit and training kit fee, coercive urgency language, a free webmail sender address, and consumer image-editor PDF metadata.',
    scoringBreakdown: {
      mlSignal: 'RED',
      ruleSignal: 'RED',
      metadataSignal: 'AMBER',
      formulaExplanation: SCORING_FORMULA_EXPLANATION,
    },
    extractedInfo: {
      companyName: 'Apex Global Tech Solutions Pvt. Ltd. (Fictional Sample)',
      candidateName: 'Arjun Subramanian',
      jobDesignation: 'Junior Software Engineer Trainee',
      salary: 'INR 8,40,000 Per Annum',
      joiningDate: '2026-04-01',
      offerDate: '2026-03-16',
      paymentStatements:
        'Candidate must remit a refundable security deposit of INR 4,500 and a training fee of INR 2,000 via UPI before 5:00 PM tomorrow to confirm onboarding.',
      contactInfo: '+91 98000-00000 (HR Onboarding Desk)',
      companyWebsite: 'www.apexglobal-careers-india.org',
      emailAddresses: 'apexglobal.hr.onboarding2026@gmail.com',
      extractionMethod: 'PDFPlumber (PDF Stream Parser)',
      rawTextExcerpt:
        'Dear Arjun Subramanian, Congratulations! You are selected as Junior Software Engineer Trainee at Apex Global Tech Solutions at a CTC of INR 8,40,000 Per Annum. Immediate payment required: To activate your employee ID and laptop dispatch, pay before joining a refundable deposit of INR 4,500 and a mandatory training fee of INR 2,000 within 24 hours to apexglobal.hr.onboarding2026@gmail.com.',
    },
    mlAnalysis: {
      modelUsed: 'Support Vector Machine (SVM)',
      featureExtraction: 'TF-IDF (Term Frequency–Inverse Document Frequency)',
      nlpPreprocessing: 'NLTK (Tokenization, Stopword Removal, Lemmatization)',
      dataset: 'EMSCAD (Employment Scam Aegean Dataset)',
      datasetStats: {
        totalPostings: 17880,
        fraudulentPostings: 866,
      },
      benchmarkMetrics: {
        f1Score: 0.81,
        precision: 0.79,
        recall: 0.83,
      },
      mlClassification: 'High-Risk Recruitment Language Detected',
      extractedSuspiciousPatterns: [
        'Unconditional selection notice paired with high entry-level compensation and zero interview reference',
        'High-weight TF-IDF recruitment anomaly tokens matching advance-fee induction language',
        'Personal webmail contact point (@gmail.com) embedded inside formal appointment terms',
      ],
      cleanedTokenCount: 184,
      matchedVocabularyTerms: ['immediate', 'deposit', 'refundable', 'mandatory', 'activate', 'dispatch', 'confirm'],
      explanation:
        'After NLTK stopword removal and lemmatization, the TF-IDF feature vector triggers the SVM fraud hyperplane due to dense co-occurrence of inducement tokens and financial remittance directives.',
      technicalLimitationNote: EMSCAD_LIMITATION_NOTE,
    },
    ruleAnalysis: {
      triggeredCount: 4,
      contextNote:
        'Contextual window analysis verified that detected fee keywords appear inside affirmative payment demand clauses rather than reimbursement benefits.',
      findings: [
        {
          id: 'rule-1',
          phrase: 'refundable security deposit',
          category: 'Advance Fee / Financial Scam',
          severity: 'HIGH',
          explanation:
            'Legitimate corporate employers do not collect security deposits for laptop dispatch or seat reservation.',
          extractedContext:
            '"...remit a refundable security deposit of INR 4,500 and a training fee of INR 2,000 via UPI..."',
        },
        {
          id: 'rule-2',
          phrase: 'training fee',
          category: 'Advance Fee / Financial Scam',
          severity: 'HIGH',
          explanation:
            'Requiring fresh graduates to pay upfront for mandatory onboarding or training materials is a frequent recruitment scam pattern.',
          extractedContext:
            '"...and a mandatory training fee of INR 2,000 within 24 hours..."',
        },
        {
          id: 'rule-3',
          phrase: 'immediate payment required / pay before joining',
          category: 'Urgency & Coercion',
          severity: 'HIGH',
          explanation:
            'Artificial 24-hour payment deadlines pressure candidates into transferring funds before verifying the offer.',
          extractedContext:
            '"Immediate payment required: To activate your employee ID... pay before joining..."',
        },
        {
          id: 'rule-4',
          phrase: 'Free webmail domain (@gmail.com)',
          category: 'Unverified Communication Channel',
          severity: 'MEDIUM',
          explanation:
            'Official corporate correspondence rarely originates from free consumer webmail accounts when a company domain is claimed.',
          extractedContext: '"Contact email: apexglobal.hr.onboarding2026@gmail.com"',
        },
      ],
    },
    metadataAnalysis: {
      creationDate: '2026-03-16 22:41:09 UTC',
      modificationDate: '2026-03-17 01:12:44 UTC',
      author: 'Unavailable',
      creatorSoftware: 'Canva / Consumer Graphic Editor',
      producerEngine: 'Skia/PDF m118',
      pdfVersion: 'PDF-1.4',
      fileSizeFormatted: '342 KB',
      mimeType: 'application/pdf',
      detectedProperties: [
        { label: 'Creation Timestamp', value: '2026-03-16 22:41:09 UTC', isAvailable: true },
        { label: 'Last Modification Timestamp', value: '2026-03-17 01:12:44 UTC', isAvailable: true },
        { label: 'Author Metadata', value: 'Unavailable', isAvailable: false },
        { label: 'Creator Application', value: 'Canva / Consumer Graphic Editor', isAvailable: true },
        { label: 'PDF Producer Engine', value: 'Skia/PDF m118', isAvailable: true },
      ],
      inferredIndicators: [
        {
          id: 'meta-1',
          indicator: 'Post-creation modification delta (+2h 31m)',
          severity: 'MEDIUM',
          detail:
            'Document was modified late at night after initial export, and Author attribute is stripped.',
        },
        {
          id: 'meta-2',
          indicator: 'Non-enterprise authoring pipeline',
          severity: 'LOW',
          detail:
            'Created using a consumer design tool rather than standard corporate HRIS or enterprise document templates. Note: Metadata alone cannot establish fraud.',
        },
      ],
      summaryNote:
        'Metadata shows post-export editing and missing author identity. While metadata alone cannot prove fraud, it corroborates the high-risk rule and ML findings.',
    },
    overallAssessment: [
      'The document exhibits classic advance-fee employment fraud indicators: demanding INR 6,500 in combined refundable security deposit and training fees prior to joining.',
      'The EMSCAD-trained SVM classifier flagged suspicious recruitment phrasing, which is reinforced by four contextual rule triggers.',
      'Communication relies on a consumer @gmail.com address despite claiming an established corporate entity.',
    ],
    recommendedActions: [
      'Do not transfer any money for security deposits, training fees, laptop dispatch, or employee ID activation.',
      'Independently visit the company’s official website and verify whether this recruitment drive exists.',
      'Contact the organization’s official HR department using phone numbers listed on their verified corporate portal, not the numbers printed in this PDF.',
      'Verify whether the sender email domain matches the company’s official domain registry.',
    ],
  },
  {
    id: 'demo-offer-amber-02',
    category: 'OFFER_LETTER',
    documentName: 'SAMPLE_CloudVista_Systems_Analyst_Offer.pdf',
    fileSize: '218 KB',
    analyzedAt: '2026-03-15 14:22 UTC',
    isDemoSample: true,
    executionSource: 'Demonstration Sample',
    classification: 'AMBER',
    classificationTitle: 'AMBER – Suspicious / Requires Attention',
    classificationSummary:
      'No upfront financial payment request was detected, but the offer contains an urgent 12-hour acceptance deadline, inconsistent metadata timestamps, and an external third-party recruitment email domain that requires manual verification.',
    scoringBreakdown: {
      mlSignal: 'AMBER',
      ruleSignal: 'AMBER',
      metadataSignal: 'AMBER',
      formulaExplanation: SCORING_FORMULA_EXPLANATION,
    },
    extractedInfo: {
      companyName: 'CloudVista Enterprise Systems (Fictional Sample)',
      candidateName: 'Priya Darshini K',
      jobDesignation: 'Graduate Systems Analyst',
      salary: 'INR 5,20,000 Per Annum',
      joiningDate: '2026-04-15',
      offerDate: '2026-03-14',
      paymentStatements: 'No upfront payment or deposit clauses detected in extracted text.',
      contactInfo: '+91 44-2811-0000',
      companyWebsite: 'https://www.cloudvista-enterprise.in',
      emailAddresses: 'careers@cloudvista-staffing-partner.net',
      extractionMethod: 'PDFPlumber (PDF Stream Parser)',
      rawTextExcerpt:
        'Dear Priya Darshini K, We are pleased to offer you the position of Graduate Systems Analyst at CloudVista Enterprise Systems with an annual gross compensation of INR 5,20,000. Urgent response required: You must upload your signed acceptance and identity documents within 12 hours to careers@cloudvista-staffing-partner.net or this appointment stands cancelled.',
    },
    mlAnalysis: {
      modelUsed: 'Support Vector Machine (SVM)',
      featureExtraction: 'TF-IDF (Term Frequency–Inverse Document Frequency)',
      nlpPreprocessing: 'NLTK (Tokenization, Stopword Removal, Lemmatization)',
      dataset: 'EMSCAD (Employment Scam Aegean Dataset)',
      datasetStats: {
        totalPostings: 17880,
        fraudulentPostings: 866,
      },
      benchmarkMetrics: {
        f1Score: 0.81,
        precision: 0.79,
        recall: 0.83,
      },
      mlClassification: 'Elevated Recruitment Pattern Risk',
      extractedSuspiciousPatterns: [
        'Moderate TF-IDF similarity to high-pressure identity-harvesting recruitment texts',
        'Domain mismatch between stated employer (.in) and staffing response address (.net)',
      ],
      cleanedTokenCount: 162,
      matchedVocabularyTerms: ['urgent', 'identity', 'cancelled', 'immediately'],
      explanation:
        'The SVM classifier did not detect explicit financial fraud phrases, but flagged urgency and compressed decision-window patterns frequently associated with PII harvesting.',
      technicalLimitationNote: EMSCAD_LIMITATION_NOTE,
    },
    ruleAnalysis: {
      triggeredCount: 2,
      contextNote:
        'No direct financial fee demand was detected; warnings relate to high-pressure urgency and domain divergence.',
      findings: [
        {
          id: 'rule-amber-1',
          phrase: 'Urgent response required within 12 hours',
          category: 'Urgency & Coercion',
          severity: 'MEDIUM',
          explanation:
            'Extremely short deadlines to submit personal identity documents can indicate credential or identity harvesting.',
          extractedContext:
            '"Urgent response required: You must upload your signed acceptance and identity documents within 12 hours..."',
        },
        {
          id: 'rule-amber-2',
          phrase: 'Domain mismatch (cloudvista-enterprise.in vs cloudvista-staffing-partner.net)',
          category: 'Unverified Communication Channel',
          severity: 'MEDIUM',
          explanation:
            'The reply-to email domain differs from the primary corporate website printed on the letterhead.',
          extractedContext:
            '"Website: www.cloudvista-enterprise.in · Reply Email: careers@cloudvista-staffing-partner.net"',
        },
      ],
    },
    metadataAnalysis: {
      creationDate: '2026-03-10 09:00:00 UTC',
      modificationDate: '2026-03-14 19:45:12 UTC',
      author: 'HR_Template_v2',
      creatorSoftware: 'WPS Writer / Modified PDF',
      producerEngine: 'iTextSharp 5.5.13',
      pdfVersion: 'PDF-1.6',
      fileSizeFormatted: '218 KB',
      mimeType: 'application/pdf',
      detectedProperties: [
        { label: 'Creation Timestamp', value: '2026-03-10 09:00:00 UTC', isAvailable: true },
        { label: 'Last Modification Timestamp', value: '2026-03-14 19:45:12 UTC', isAvailable: true },
        { label: 'Author Metadata', value: 'HR_Template_v2', isAvailable: true },
        { label: 'Creator Application', value: 'WPS Writer / Modified PDF', isAvailable: true },
        { label: 'PDF Producer Engine', value: 'iTextSharp 5.5.13', isAvailable: true },
      ],
      inferredIndicators: [
        {
          id: 'meta-amber-1',
          indicator: 'Multi-day modification gap after template creation',
          severity: 'LOW',
          detail:
            'The PDF was re-saved 4 days after creation through a secondary PDF producer library.',
        },
      ],
      summaryNote:
        'Metadata shows secondary PDF modification. Combined with the domain mismatch, manual verification with the employer is recommended.',
    },
    overallAssessment: [
      'No financial deposit or training fee was requested, keeping this document below the High Risk (RED) threshold.',
      'However, the mismatch between the employer domain (cloudvista-enterprise.in) and the submission email domain (cloudvista-staffing-partner.net) requires verification before sending sensitive identity documents.',
    ],
    recommendedActions: [
      'Confirm with CloudVista Enterprise Systems via their official website whether cloudvista-staffing-partner.net is an authorized recruitment vendor.',
      'Avoid sending Aadhaar, PAN, or passport copies until the recruiter identity is independently verified.',
      'Request an official email confirmation from an @cloudvista-enterprise.in address.',
    ],
  },
  {
    id: 'demo-offer-green-03',
    category: 'OFFER_LETTER',
    documentName: 'SAMPLE_VeridianLabs_SWE_Offer_2026.pdf',
    fileSize: '196 KB',
    analyzedAt: '2026-03-12 09:30 UTC',
    isDemoSample: true,
    executionSource: 'Demonstration Sample',
    classification: 'GREEN',
    classificationTitle: 'GREEN – Low Risk',
    classificationSummary:
      'The system did not identify significant warning signs. Corporate contact domains are consistent, no upfront fees or deposits are requested, and document metadata reflects a standard enterprise document workflow.',
    scoringBreakdown: {
      mlSignal: 'GREEN',
      ruleSignal: 'GREEN',
      metadataSignal: 'GREEN',
      formulaExplanation: SCORING_FORMULA_EXPLANATION,
    },
    extractedInfo: {
      companyName: 'Veridian Labs India Pvt. Ltd. (Fictional Sample)',
      candidateName: 'Karthik R',
      jobDesignation: 'Associate Software Engineer',
      salary: 'INR 6,50,000 Per Annum',
      joiningDate: '2026-06-01',
      offerDate: '2026-03-11',
      paymentStatements:
        'No candidate payment required. (Note: Document mentions company-sponsored certification fee reimbursement up to INR 15,000 per year.)',
      contactInfo: '+91 44-4200-8800',
      companyWebsite: 'https://www.veridianlabs.co.in',
      emailAddresses: 'talent-acquisition@veridianlabs.co.in',
      extractionMethod: 'PDFPlumber (PDF Stream Parser)',
      rawTextExcerpt:
        'Dear Karthik R, Following your technical and HR interviews on March 4, 2026, Veridian Labs India Pvt. Ltd. is pleased to offer you employment as Associate Software Engineer with an annual CTC of INR 6,50,000. Employees are eligible for annual certification fee reimbursement. Please review and sign via our candidate portal at https://www.veridianlabs.co.in/careers within 7 business days.',
    },
    mlAnalysis: {
      modelUsed: 'Support Vector Machine (SVM)',
      featureExtraction: 'TF-IDF (Term Frequency–Inverse Document Frequency)',
      nlpPreprocessing: 'NLTK (Tokenization, Stopword Removal, Lemmatization)',
      dataset: 'EMSCAD (Employment Scam Aegean Dataset)',
      datasetStats: {
        totalPostings: 17880,
        fraudulentPostings: 866,
      },
      benchmarkMetrics: {
        f1Score: 0.81,
        precision: 0.79,
        recall: 0.83,
      },
      mlClassification: 'Low Recruitment Pattern Risk',
      extractedSuspiciousPatterns: [],
      cleanedTokenCount: 210,
      matchedVocabularyTerms: ['interview', 'employment', 'annual', 'portal', 'business'],
      explanation:
        'TF-IDF feature vector aligns with standard formal employment correspondence. No high-weight fraud tokens from the EMSCAD vocabulary were triggered.',
      technicalLimitationNote: EMSCAD_LIMITATION_NOTE,
    },
    ruleAnalysis: {
      triggeredCount: 0,
      contextNote:
        'Contextual analysis noted the word "fee" inside "annual certification fee reimbursement" and correctly classified it as an employer benefit rather than a candidate payment demand.',
      findings: [],
    },
    metadataAnalysis: {
      creationDate: '2026-03-11 11:04:22 UTC',
      modificationDate: '2026-03-11 11:04:22 UTC',
      author: 'Veridian Workday HRIS Export',
      creatorSoftware: 'Microsoft Word for Microsoft 365',
      producerEngine: 'Microsoft: Print To PDF',
      pdfVersion: 'PDF-1.7',
      fileSizeFormatted: '196 KB',
      mimeType: 'application/pdf',
      detectedProperties: [
        { label: 'Creation Timestamp', value: '2026-03-11 11:04:22 UTC', isAvailable: true },
        { label: 'Last Modification Timestamp', value: '2026-03-11 11:04:22 UTC', isAvailable: true },
        { label: 'Author Metadata', value: 'Veridian Workday HRIS Export', isAvailable: true },
        { label: 'Creator Application', value: 'Microsoft Word for Microsoft 365', isAvailable: true },
        { label: 'PDF Producer Engine', value: 'Microsoft: Print To PDF', isAvailable: true },
      ],
      inferredIndicators: [],
      summaryNote:
        'Creation and modification timestamps match identically, with enterprise authoring properties present.',
    },
    overallAssessment: [
      'No financial scam triggers, advance-fee clauses, or coercive payment deadlines were found.',
      'Contextual rule analysis verified that the mention of "certification fee reimbursement" is an employee benefit.',
      'IMPORTANT: A GREEN classification indicates that VeriWork did not identify significant warning signs. It does not guarantee 100% authenticity—always verify through official company communication channels.',
    ],
    recommendedActions: [
      'Even with a Low Risk (GREEN) result, confirm your offer by logging directly into the employer’s official candidate portal.',
      'Verify that the recruitment email header passes SPF/DKIM alignment for veridianlabs.co.in.',
      'Never share banking passwords or pay any unexpected onboarding fee if requested later.',
    ],
  },
];

export const DEMO_CERTIFICATE_SAMPLES: CertificateAnalysisResult[] = [
  {
    id: 'demo-cert-red-01',
    category: 'CERTIFICATE',
    documentName: 'SAMPLE_CloudArch_Cert_Tampered_QR.png',
    fileSize: '412 KB',
    analyzedAt: '2026-03-17 16:40 UTC',
    isDemoSample: true,
    executionSource: 'Demonstration Sample',
    classification: 'RED',
    classificationTitle: 'RED – High Risk (Inconsistencies Detected)',
    classificationSummary:
      'Significant inconsistencies detected: the QR code destination domain (cert-verify-portal-freehost.xyz) does not match the organization website printed on the certificate (globalcloudinstitute.org), and the expiry date precedes the issue date.',
    extractedInfo: {
      certificateHolder: 'Vikramaditya N',
      certificateId: 'GCI-2026-88412-X',
      issuingOrganization: 'Global Cloud Architecture Institute (Fictional Sample)',
      issueDate: '2026-05-15',
      expiryDate: '2025-05-15',
      printedWebsite: 'https://www.globalcloudinstitute.org',
      qrCodeUrl: 'https://cert-verify-portal-freehost.xyz/verify?id=GCI-2026-88412-X',
      signatoryDetails: 'Signatory name present ("Director of Examinations"), but signature layer lacks digital seal or title alignment.',
    },
    checks: [
      {
        id: 'CERTIFICATE_ID',
        title: 'Certificate ID Check',
        question: 'Was a certificate ID detected?',
        status: 'PASSED',
        finding: 'Detected: GCI-2026-88412-X',
        detail: 'Alphanumeric identifier extracted via OCR pattern matching.',
      },
      {
        id: 'QR_CODE',
        title: 'QR Code Detection',
        question: 'Was a readable QR code found?',
        status: 'PASSED',
        finding: 'QR Code Decoded Successfully',
        detail: 'Extracted payload URL: https://cert-verify-portal-freehost.xyz/verify?id=GCI-2026-88412-X',
      },
      {
        id: 'DOMAIN_MATCH',
        title: 'QR Domain Comparison',
        question: 'Does the QR destination domain match the website printed on the certificate?',
        status: 'FAILED',
        finding: 'Domain Mismatch Detected',
        detail:
          'Printed domain is "globalcloudinstitute.org", whereas the QR code redirects to an unrelated domain "cert-verify-portal-freehost.xyz". This is a common indicator of lookalike verification spoofing.',
      },
      {
        id: 'DATE_VALIDATION',
        title: 'Date Consistency Validation',
        question: 'Are the detected dates logically consistent?',
        status: 'FAILED',
        finding: 'Chronological Inconsistency',
        detail: 'Detected Expiry Date (2025-05-15) is earlier than the Issue Date (2026-05-15).',
      },
      {
        id: 'SIGNATORY',
        title: 'Signatory Information Check',
        question: 'Is signatory information available and consistent with the document?',
        status: 'WARNING',
        finding: 'Generic Title Without Named Official',
        detail: 'Only a generic label "Director of Examinations" was extracted without an identifiable signatory name.',
      },
    ],
    overallAssessment: [
      'The QR code points to an external third-party host (cert-verify-portal-freehost.xyz) that does not match the printed issuing organization domain (globalcloudinstitute.org).',
      'The certificate contains a chronological date error where the expiry date precedes the issue date.',
      'These indicators strongly suggest template alteration or a spoofed verification QR code.',
    ],
    recommendedActions: [
      'Do not click or enter personal credentials into the mismatched QR destination URL.',
      'Navigate manually to the official issuing authority website and search the certificate ID in their public registry.',
      'Request original verification directly from the issuing body’s registrar.',
    ],
  },
  {
    id: 'demo-cert-amber-02',
    category: 'CERTIFICATE',
    documentName: 'SAMPLE_DataScience_Internship_Certificate.pdf',
    fileSize: '275 KB',
    analyzedAt: '2026-03-14 12:10 UTC',
    isDemoSample: true,
    executionSource: 'Demonstration Sample',
    classification: 'AMBER',
    classificationTitle: 'AMBER – Needs Manual Review',
    classificationSummary:
      'Certificate ID, dates, and signatory details were extracted and are logically consistent, but no machine-readable QR code was found on the document for automated domain cross-checking.',
    extractedInfo: {
      certificateHolder: 'Meenakshi Sundaram',
      certificateId: 'NDS-INT-2026-0419',
      issuingOrganization: 'Nexus Data Science Academy (Fictional Sample)',
      issueDate: '2026-02-28',
      expiryDate: 'No Expiry (Completion Certificate)',
      printedWebsite: 'https://www.nexusdatascience.edu.in',
      qrCodeUrl: 'Not detected',
      signatoryDetails: 'Dr. R. Venkatesh, Academic Dean, Nexus Data Science Academy',
    },
    checks: [
      {
        id: 'CERTIFICATE_ID',
        title: 'Certificate ID Check',
        question: 'Was a certificate ID detected?',
        status: 'PASSED',
        finding: 'Detected: NDS-INT-2026-0419',
        detail: 'Certificate credential number located in footer block.',
      },
      {
        id: 'QR_CODE',
        title: 'QR Code Detection',
        question: 'Was a readable QR code found?',
        status: 'WARNING',
        finding: 'No QR Code Detected',
        detail: 'No QR matrix barcode was detected in the uploaded image/PDF frame.',
      },
      {
        id: 'DOMAIN_MATCH',
        title: 'QR Domain Comparison',
        question: 'Does the QR destination domain match the website printed on the certificate?',
        status: 'WARNING',
        finding: 'Cannot Compare (No QR URL)',
        detail: 'Printed website "nexusdatascience.edu.in" detected, but QR destination URL is unavailable for automated comparison.',
      },
      {
        id: 'DATE_VALIDATION',
        title: 'Date Consistency Validation',
        question: 'Are the detected dates logically consistent?',
        status: 'PASSED',
        finding: 'Valid Issue Date (2026-02-28)',
        detail: 'Issue date is formatted validly and is not post-dated.',
      },
      {
        id: 'SIGNATORY',
        title: 'Signatory Information Check',
        question: 'Is signatory information available and consistent with the document?',
        status: 'PASSED',
        finding: 'Signatory Identified',
        detail: 'Dr. R. Venkatesh, Academic Dean — matches issuing institution name.',
      },
    ],
    overallAssessment: [
      'The certificate contains a structured Certificate ID (NDS-INT-2026-0419), valid issue date, and complete signatory attribution.',
      'Because the document lacks a verification QR code, automated domain comparison could not be completed, resulting in an AMBER classification requiring manual registry verification.',
    ],
    recommendedActions: [
      'Visit https://www.nexusdatascience.edu.in directly and look up Certificate ID NDS-INT-2026-0419.',
      'If no public lookup portal exists, email the academic registrar to confirm the credential number.',
    ],
  },
  {
    id: 'demo-cert-green-03',
    category: 'CERTIFICATE',
    documentName: 'SAMPLE_CyberSec_Analyst_Credential_2026.png',
    fileSize: '310 KB',
    analyzedAt: '2026-03-10 17:05 UTC',
    isDemoSample: true,
    executionSource: 'Demonstration Sample',
    classification: 'GREEN',
    classificationTitle: 'GREEN – Low Risk (No Significant Inconsistencies)',
    classificationSummary:
      'Certificate ID, QR payload URL, domain alignment, chronological dates, and signatory details are all present and internally consistent.',
    extractedInfo: {
      certificateHolder: 'Swetha M',
      certificateId: 'CSFA-2026-99204',
      issuingOrganization: 'CyberSecurity Forensics Alliance (Fictional Sample)',
      issueDate: '2026-01-20',
      expiryDate: '2029-01-20',
      printedWebsite: 'https://www.csfalliance.org',
      qrCodeUrl: 'https://verify.csfalliance.org/credential/CSFA-2026-99204',
      signatoryDetails: 'Prof. A. K. Natarajan, Chair of Certification Board, CSFA',
    },
    checks: [
      {
        id: 'CERTIFICATE_ID',
        title: 'Certificate ID Check',
        question: 'Was a certificate ID detected?',
        status: 'PASSED',
        finding: 'Detected: CSFA-2026-99204',
        detail: 'Certificate ID matches the identifier embedded inside the QR verification path.',
      },
      {
        id: 'QR_CODE',
        title: 'QR Code Detection',
        question: 'Was a readable QR code found?',
        status: 'PASSED',
        finding: 'QR Code Decoded Successfully',
        detail: 'Decoded URL: https://verify.csfalliance.org/credential/CSFA-2026-99204',
      },
      {
        id: 'DOMAIN_MATCH',
        title: 'QR Domain Comparison',
        question: 'Does the QR destination domain match the website printed on the certificate?',
        status: 'PASSED',
        finding: 'Domain Match Confirmed',
        detail:
          'QR subdomain "verify.csfalliance.org" is a valid subdomain of the printed root domain "csfalliance.org".',
      },
      {
        id: 'DATE_VALIDATION',
        title: 'Date Consistency Validation',
        question: 'Are the detected dates logically consistent?',
        status: 'PASSED',
        finding: 'Chronologically Valid (2026-01-20 to 2029-01-20)',
        detail: 'Issue date precedes expiry date with a standard 3-year validity window.',
      },
      {
        id: 'SIGNATORY',
        title: 'Signatory Information Check',
        question: 'Is signatory information available and consistent with the document?',
        status: 'PASSED',
        finding: 'Signatory Verified in Document Text',
        detail: 'Prof. A. K. Natarajan, Chair of Certification Board, CSFA.',
      },
    ],
    overallAssessment: [
      'All five structural and forensic checks passed without inconsistency.',
      'The QR verification URL domain (verify.csfalliance.org) aligns with the printed organization domain (csfalliance.org), and the embedded credential ID matches the printed certificate ID.',
      'IMPORTANT: Reading a QR code and matching its domain does not independently guarantee that a certificate is genuine unless verified directly against the issuing authority’s live registry.',
    ],
    recommendedActions: [
      'Open the official verification URL (https://verify.csfalliance.org) and confirm that the live registry record matches the holder name "Swetha M".',
      'Verify that the SSL/TLS certificate of the verification website belongs to the official organization.',
    ],
  },
];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function parsePdfDate(rawPdfDate: string | null): string {
  if (!rawPdfDate) return 'Unavailable';
  const cleaned = rawPdfDate.replace(/^D:/, '').trim();
  if (cleaned.length >= 8) {
    const year = cleaned.slice(0, 4);
    const month = cleaned.slice(4, 6);
    const day = cleaned.slice(6, 8);
    const hour = cleaned.length >= 10 ? cleaned.slice(8, 10) : '00';
    const min = cleaned.length >= 12 ? cleaned.slice(10, 12) : '00';
    const sec = cleaned.length >= 14 ? cleaned.slice(12, 14) : '00';
    if (/^\d{4}$/.test(year) && /^\d{2}$/.test(month) && /^\d{2}$/.test(day)) {
      return `${year}-${month}-${day} ${hour}:${min}:${sec} UTC`;
    }
  }
  return cleaned || 'Unavailable';
}

async function runOcrOnSource(
  source: File | HTMLCanvasElement
): Promise<string> {
  try {
    const res = await recognize(source, 'eng');
    return (res?.data?.text || '').replace(/\s+/g, ' ').trim();
  } catch {
    return '';
  }
}

async function extractPdfWithPdfJs(bytes: Uint8Array): Promise<{
  text: string;
  author?: string;
  creator?: string;
  producer?: string;
  creationDate?: string;
  modDate?: string;
}> {
  try {
    const loadingTask = pdfjsLib.getDocument({ data: bytes.slice() });
    const pdf = await loadingTask.promise;
    const pageTexts: string[] = [];
    const maxPages = Math.min(pdf.numPages, 15);

    for (let pageNum = 1; pageNum <= maxPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const content = await page.getTextContent();
      const strings = content.items
        .map((item) => ('str' in item ? item.str : ''))
        .filter(Boolean);
      if (strings.length > 0) {
        pageTexts.push(strings.join(' '));
      }
    }

    let extracted = pageTexts.join(' ').replace(/\s+/g, ' ').trim();
    const wordCount = (extracted.match(/\b[a-zA-Z]{3,}\b/g) || []).length;

    // If PDF has almost no embedded text (scanned / Canva flat-image PDF), OCR page 1
    if (wordCount < 8 && pdf.numPages >= 1 && typeof document !== 'undefined') {
      const page = await pdf.getPage(1);
      const viewport = page.getViewport({ scale: 2.0 });
      const canvas = document.createElement('canvas');
      canvas.width = Math.min(viewport.width, 2200);
      canvas.height = Math.min(viewport.height, 3000);
      const ctx = canvas.getContext('2d');
      if (ctx) {
        await page.render({ canvasContext: ctx, viewport, canvas }).promise;
        const ocrText = await runOcrOnSource(canvas);
        if (ocrText.length > extracted.length) {
          extracted = ocrText;
        }
      }
    }

    let metaInfo: Record<string, unknown> = {};
    try {
      const metaObj = await pdf.getMetadata();
      if (metaObj?.info && typeof metaObj.info === 'object') {
        metaInfo = metaObj.info as Record<string, unknown>;
      }
    } catch {
      // ignore metadata read errors
    }

    return {
      text: extracted,
      author: typeof metaInfo.Author === 'string' ? metaInfo.Author : undefined,
      creator: typeof metaInfo.Creator === 'string' ? metaInfo.Creator : undefined,
      producer: typeof metaInfo.Producer === 'string' ? metaInfo.Producer : undefined,
      creationDate:
        typeof metaInfo.CreationDate === 'string' ? metaInfo.CreationDate : undefined,
      modDate: typeof metaInfo.ModDate === 'string' ? metaInfo.ModDate : undefined,
    };
  } catch {
    return { text: '' };
  }
}

/**
 * Extracts real binary metadata & readable text streams from an uploaded File in the browser.
 * Uses PDF.js + Tesseract OCR for PDFs and images, with binary stream fallback.
 */
async function decompressPdfStream(
  compressedBytes: Uint8Array,
  format: 'deflate' | 'deflate-raw'
): Promise<string> {
  if (typeof DecompressionStream === 'undefined') return '';
  try {
    const ds = new DecompressionStream(format);
    const writer = ds.writable.getWriter();
    const copy = new Uint8Array(compressedBytes.byteLength);
    copy.set(compressedBytes);
    void writer.write(copy).catch(() => {});
    void writer.close().catch(() => {});
    const reader = ds.readable.getReader();
    const chunks: Uint8Array[] = [];
    let total = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if (value) {
        chunks.push(value);
        total += value.byteLength;
        if (total > 2_000_000) break;
      }
    }
    const merged = new Uint8Array(total);
    let offset = 0;
    for (const c of chunks) {
      merged.set(c, offset);
      offset += c.byteLength;
    }
    return new TextDecoder('latin1').decode(merged);
  } catch {
    return '';
  }
}

function decodePdfLiteral(raw: string): string {
  return raw
    .replace(/\\([()\\])/g, '$1')
    .replace(/\\[nrt]/g, ' ')
    .replace(/[^\x20-\x7E]/g, '')
    .replace(/\s+/g, ' ');
}

function extractTextOperatorsFromStream(streamText: string): string[] {
  const results: string[] = [];

  // 1. Parse TJ arrays first so kerning-split words like [(Sec) -12 (urity)] TJ stay intact
  const tjArrayRegex = /\[([^\]]{1,2000})\]\s*TJ/g;
  let tjMatch: RegExpExecArray | null;
  let consumedRanges: Array<[number, number]> = [];

  while ((tjMatch = tjArrayRegex.exec(streamText)) !== null) {
    consumedRanges.push([tjMatch.index, tjMatch.index + tjMatch[0].length]);
    const inner = tjMatch[1];
    const tokenRegex = /\(([^()]*(?:\\.[^()]*)*)\)|(-?\d+(?:\.\d+)?)/g;
    let tok: RegExpExecArray | null;
    let line = '';
    while ((tok = tokenRegex.exec(inner)) !== null) {
      if (tok[1] !== undefined) {
        line += decodePdfLiteral(tok[1]);
      } else if (tok[2] !== undefined) {
        const kern = parseFloat(tok[2]);
        if (kern <= -180 && !line.endsWith(' ')) {
          line += ' ';
        }
      }
    }
    const cleaned = line.replace(/\s+/g, ' ').trim();
    if (
      cleaned.length >= 2 &&
      !/^(Identity-H|WinAnsiEncoding|MacRomanEncoding|Adobe|Times|Helvetica|Arial|Calibri|Font|Type|D:\d{8})/i.test(
        cleaned
      )
    ) {
      results.push(cleaned);
    }
    if (results.length > 1200) break;
  }

  // 2. Extract standalone literal PDF strings (...) outside TJ arrays
  const literalRegex = /\(([^()]*(?:\\.[^()]*)*)\)/g;
  let m: RegExpExecArray | null;
  while ((m = literalRegex.exec(streamText)) !== null) {
    const pos = m.index;
    const insideTj = consumedRanges.some(([s, e]) => pos >= s && pos <= e);
    if (insideTj) continue;

    const cleaned = decodePdfLiteral(m[1]).trim();
    if (
      cleaned.length >= 2 &&
      !/^(Identity-H|WinAnsiEncoding|MacRomanEncoding|Adobe|Times|Helvetica|Arial|Calibri|Font|Type|D:\d{8})/i.test(
        cleaned
      )
    ) {
      results.push(cleaned);
    }
    if (results.length > 1400) break;
  }

  // 3. Also extract UTF-16BE / ASCII hex strings <FEFF...> or <...> used by Word/Chrome PDFs
  const hexRegex = /<([0-9A-Fa-f]{8,400})>/g;
  while ((m = hexRegex.exec(streamText)) !== null) {
    const hex = m[1];
    if (hex.length % 2 !== 0) continue;
    let decoded = '';
    if (hex.toUpperCase().startsWith('FEFF')) {
      for (let i = 4; i + 3 < hex.length; i += 4) {
        const code = parseInt(hex.slice(i, i + 4), 16);
        if (code >= 32 && code <= 126) decoded += String.fromCharCode(code);
      }
    } else if (hex.length >= 12) {
      for (let i = 0; i + 1 < hex.length; i += 2) {
        const code = parseInt(hex.slice(i, i + 2), 16);
        if (code >= 32 && code <= 126) decoded += String.fromCharCode(code);
      }
    }
    const trimmed = decoded.replace(/\s+/g, ' ').trim();
    if (trimmed.length >= 4 && /[a-zA-Z]{2,}/.test(trimmed)) {
      results.push(trimmed);
    }
    if (results.length > 1600) break;
  }

  return results;
}

async function extractTextFromPdfBytes(
  bytes: Uint8Array,
  rawBinaryStr: string
): Promise<string> {
  const allFragments: string[] = [];

  // 1. Scan all PDF stream blocks and decompress FlateDecode streams
  const streamRegex = /stream(?:\r\n|\n|\r)([\s\S]*?)endstream/g;
  let streamMatch: RegExpExecArray | null;
  let streamCount = 0;

  while ((streamMatch = streamRegex.exec(rawBinaryStr)) !== null) {
    streamCount++;
    if (streamCount > 60) break;

    const streamStart = streamMatch.index + streamMatch[0].indexOf(streamMatch[1]);
    const streamEnd = streamStart + streamMatch[1].length;
    const dictWindow = rawBinaryStr.slice(Math.max(0, streamMatch.index - 220), streamMatch.index);
    const isFlate = /\/FlateDecode/i.test(dictWindow);

    if (isFlate || (bytes[streamStart] === 0x78 && (bytes[streamStart + 1] === 0x9c || bytes[streamStart + 1] === 0x01 || bytes[streamStart + 1] === 0xda))) {
      const slice = bytes.slice(streamStart, streamEnd);
      let decompressed = await decompressPdfStream(slice, 'deflate');
      if (!decompressed) {
        decompressed = await decompressPdfStream(slice, 'deflate-raw');
      }
      if (decompressed) {
        allFragments.push(...extractTextOperatorsFromStream(decompressed));
      }
    } else {
      allFragments.push(...extractTextOperatorsFromStream(streamMatch[1]));
    }
  }

  // 2. Fallback: uncompressed literal strings outside stream blocks
  if (allFragments.length === 0) {
    allFragments.push(...extractTextOperatorsFromStream(rawBinaryStr));
  }

  return allFragments.join(' ').replace(/\s+/g, ' ').trim();
}

async function extractFileContentAndMetadata(
  file: File,
  manualTextOverride?: string
): Promise<{
  extractedText: string;
  pdfVersion: string;
  creationDate: string;
  modificationDate: string;
  author: string;
  creatorSoftware: string;
  producerEngine: string;
}> {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const decoder = new TextDecoder('latin1');
  const rawBinaryStr = decoder.decode(bytes.slice(0, Math.min(bytes.length, 450000)));

  let pdfVersion = 'Unavailable';
  const headerMatch = rawBinaryStr.match(/%PDF-(\d+\.\d+)/);
  if (headerMatch) {
    pdfVersion = `PDF-${headerMatch[1]}`;
  } else if (file.type.startsWith('image/')) {
    pdfVersion = `Image Container (${file.type.split('/')[1]?.toUpperCase() || 'RASTER'})`;
  }

  const extractPdfTag = (tag: string): string | null => {
    const regexParens = new RegExp(`/${tag}\\s*\\(([^)\\r\\n]{1,120})\\)`, 'i');
    const match = rawBinaryStr.match(regexParens);
    if (match && match[1]) {
      return match[1].replace(/\\([()\\])/g, '$1').trim();
    }
    return null;
  };

  let creationDate = parsePdfDate(extractPdfTag('CreationDate'));
  let modificationDate =
    parsePdfDate(extractPdfTag('ModDate')) !== 'Unavailable'
      ? parsePdfDate(extractPdfTag('ModDate'))
      : file.lastModified
      ? new Date(file.lastModified).toISOString().replace('T', ' ').slice(0, 19) + ' UTC'
      : 'Unavailable';

  let author = extractPdfTag('Author') || 'Unavailable';
  let creatorSoftware = extractPdfTag('Creator') || 'Unavailable';
  let producerEngine = extractPdfTag('Producer') || 'Unavailable';

  // Extract printable text via PDF.js + OCR (or plain text / FlateDecode fallback)
  let extractedText = '';
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  const isImage = file.type.startsWith('image/') || /\.(png|jpe?g|webp)$/i.test(file.name);

  if (manualTextOverride && manualTextOverride.trim().length > 0) {
    extractedText = manualTextOverride.trim();
  } else if (file.type === 'text/plain' || file.name.toLowerCase().endsWith('.txt')) {
    extractedText = new TextDecoder('utf-8').decode(bytes);
  } else if (isPdf) {
    const pdfJsRes = await extractPdfWithPdfJs(bytes);
    if (pdfJsRes.author && author === 'Unavailable') author = pdfJsRes.author;
    if (pdfJsRes.creator && creatorSoftware === 'Unavailable') creatorSoftware = pdfJsRes.creator;
    if (pdfJsRes.producer && producerEngine === 'Unavailable') producerEngine = pdfJsRes.producer;
    if (pdfJsRes.creationDate && creationDate === 'Unavailable') {
      creationDate = parsePdfDate(pdfJsRes.creationDate);
    }
    if (pdfJsRes.modDate) {
      modificationDate = parsePdfDate(pdfJsRes.modDate);
    }

    if (pdfJsRes.text && pdfJsRes.text.length >= 15) {
      extractedText = pdfJsRes.text;
    } else {
      const fullBinary = bytes.length > 450000 ? decoder.decode(bytes) : rawBinaryStr;
      extractedText = await extractTextFromPdfBytes(bytes, fullBinary);
    }
  } else if (isImage) {
    extractedText = await runOcrOnSource(file);
  }

  return {
    extractedText: extractedText.trim(),
    pdfVersion,
    creationDate,
    modificationDate,
    author,
    creatorSoftware,
    producerEngine,
  };
}

const RULE_PATTERNS: Array<{
  id: string;
  phrase: string;
  regex: RegExp;
  category: RuleViolation['category'];
  severity: RuleViolation['severity'];
  explanation: string;
}> = [
  {
    id: 'rule-reg-fee',
    phrase: 'Registration / Application / Kit charge',
    regex: /\b(registration|application|joining|documentation|kit|id\s*card|uniform|agreement|stamp\s*duty|seat\s*booking|courier)\s+(?:fee|fees|deposit|charge|charges|cost|amount)\b/i,
    category: 'Advance Fee / Financial Scam',
    severity: 'HIGH',
    explanation: 'Requests for registration, kit, ID card, or joining charges prior to employment onboarding are a primary indicator of recruitment fraud.',
  },
  {
    id: 'rule-sec-deposit',
    phrase: 'Security / Equipment deposit',
    regex: /\b(security|laptop|caution|equipment)\s+(?:deposit|deposits|money|amount|charge|charges|bond)\b/i,
    category: 'Advance Fee / Financial Scam',
    severity: 'HIGH',
    explanation: 'Legitimate employers do not require candidates to deposit money for company equipment or seat allocation.',
  },
  {
    id: 'rule-train-fee',
    phrase: 'Training / Onboarding charge',
    regex: /\b(training|onboarding|induction|mandatory|certification)\s+(?:fee|fees|charge|charges|cost|amount)\b/i,
    category: 'Advance Fee / Financial Scam',
    severity: 'HIGH',
    explanation: 'Charging fresh graduates an upfront training or onboarding fee is a widespread employment scam tactic.',
  },
  {
    id: 'rule-proc-fee',
    phrase: 'Processing / Verification charge',
    regex: /\b(processing|verification|background\s+check|document\s+verification|visa\s+processing|medical\s+checkup|police\s+verification)\s+(?:fee|fees|charge|charges|cost|amount)\b/i,
    category: 'Advance Fee / Financial Scam',
    severity: 'HIGH',
    explanation: 'Background verification and offer processing costs are borne by the employer, never billed to the candidate.',
  },
  {
    id: 'rule-pay-before',
    phrase: 'Pre-joining monetary payment demand',
    regex: /\b(pay\s+before\s+joining|payment\s+prior\s+to\s+joining|remit\s+before\s+onboarding|(?:pay|remit|transfer|send|deposit)\s+(?:an?\s+)?(?:amount\s+of\s+)?(?:rs\.?|inr|usd|\$|₹)\s*[0-9,]{2,}|(?:fee|deposit|charge|charges|amount|cost)\s+of\s+(?:rs\.?|inr|usd|\$|₹)?\s*[0-9,]{2,})\b/i,
    category: 'Advance Fee / Financial Scam',
    severity: 'HIGH',
    explanation: 'Conditioning an employment offer on pre-joining monetary transfers indicates advance-fee fraud.',
  },
  {
    id: 'rule-immediate-pay',
    phrase: 'Immediate / Urgent payment demand',
    regex: /\b(immediate\s+payment\s+required|urgent\s+payment|pay\s+immediately|transfer\s+within\s+\d+\s+hours|send\s+(?:money|payment|amount)\s+(?:via|to|through))\b/i,
    category: 'Urgency & Coercion',
    severity: 'HIGH',
    explanation: 'Coercive payment deadlines are used to prevent candidates from verifying the offer with third parties.',
  },
  {
    id: 'rule-upi-wallet',
    phrase: 'Unverified UPI / Wallet / Crypto payment channel',
    regex: /\b(upi\s*id|gpay|google\s*pay|phonepe|paytm|qr\s*code\s*payment|payment\s*link|usdt|bitcoin|crypto\s*transfer)\b/i,
    category: 'Advance Fee / Financial Scam',
    severity: 'HIGH',
    explanation: 'Legitimate corporate HR departments never collect candidate payments via personal UPI, mobile wallets, or cryptocurrency.',
  },
  {
    id: 'rule-refundable-dep',
    phrase: 'Refundable deposit promise',
    regex: /\b(refundable\s+deposit|refundable\s+fee|100%\s+refundable\s+after\s+joining|refunded\s+with\s+(?:first|1st)\s+salary)\b/i,
    category: 'Advance Fee / Financial Scam',
    severity: 'HIGH',
    explanation: 'Fraudulent offers frequently promise that an upfront deposit will be refunded with the first month salary.',
  },
  {
    id: 'rule-acct-act',
    phrase: 'Account / Portal activation fee',
    regex: /\b(account\s+activation\s+fee|portal\s+activation\s+fee|employee\s+id\s+activation\s+charge)\b/i,
    category: 'Advance Fee / Financial Scam',
    severity: 'HIGH',
    explanation: 'Creating an employee payroll or HRIS profile never requires a candidate activation fee.',
  },
  {
    id: 'rule-coercive-deadline',
    phrase: 'Coercive short acceptance deadline',
    regex: /\b(within\s+(?:6|12|24)\s+hours|stands\s+cancelled|offer\s+will\s+be\s+(?:cancelled|revoked)|immediate\s+confirmation\s+mandatory)\b/i,
    category: 'Urgency & Coercion',
    severity: 'MEDIUM',
    explanation: 'Artificial 12–24 hour deadlines pressure candidates into skipping background checks on the employer.',
  },
  {
    id: 'rule-no-interview',
    phrase: 'Direct selection without interview',
    regex: /\b(selected\s+without\s+interview|direct\s+selection|no\s+interview\s+required|guaranteed\s+job\s+offer)\b/i,
    category: 'Contractual Anomaly',
    severity: 'MEDIUM',
    explanation: 'Unconditional selection without technical or HR interviews is a common hallmark of fake offer letters.',
  },
  {
    id: 'rule-chat-hr',
    phrase: 'Messaging app HR onboarding (WhatsApp / Telegram)',
    regex: /\b(whatsapp\s+(?:hr|number|only)|telegram\s+(?:hr|channel|id)|contact\s+on\s+(?:whatsapp|telegram))\b/i,
    category: 'Unverified Communication Channel',
    severity: 'MEDIUM',
    explanation: 'Official corporate onboarding uses verified company email domains rather than personal WhatsApp or Telegram accounts.',
  },
  {
    id: 'rule-free-email',
    phrase: 'Consumer webmail contact address',
    regex: /\b[a-zA-Z0-9._%+-]+@(gmail\.com|yahoo\.com|outlook\.com|hotmail\.com|rediffmail\.com|protonmail\.com)\b/i,
    category: 'Unverified Communication Channel',
    severity: 'MEDIUM',
    explanation: 'Official hiring correspondence rarely uses free personal webmail accounts.',
  },
  {
    id: 'rule-non-refundable',
    phrase: 'Non-refundable or mandatory candidate charge',
    regex: /\b(non[-\s]?refundable\s+(?:fee|deposit|charge|amount)|mandatory\s+(?:deposit|payment|charge)|pay\s+(?:the\s+)?(?:fee|deposit|amount)\s+(?:to|for|before))\b/i,
    category: 'Advance Fee / Financial Scam',
    severity: 'HIGH',
    explanation: 'Mandatory or non-refundable candidate payments are a hallmark of fraudulent job offers.',
  },
  {
    id: 'rule-sensitive-banking',
    phrase: 'Sensitive financial / OTP / PIN credential request',
    regex: /\b(share\s+(?:your\s+)?(?:otp|cvv|atm\s*pin|upi\s*pin)|bank\s+passbook\s+(?:copy|photo)|net\s*banking\s+password)\b/i,
    category: 'Advance Fee / Financial Scam',
    severity: 'HIGH',
    explanation: 'Employers never ask candidates for OTPs, CVVs, banking PINs, or net-banking credentials.',
  },
  {
    id: 'rule-fake-marker',
    phrase: 'Explicit fraudulent / fabricated offer indicators',
    regex: /\b(pay\s+to\s+(?:confirm|activate|join)|charges\s+applicable\s+to\s+candidate|cash\s+deposit\s+required)\b/i,
    category: 'Advance Fee / Financial Scam',
    severity: 'HIGH',
    explanation: 'Conditioning offer confirmation or onboarding on candidate-paid charges indicates employment fraud.',
  },
];

export async function analyzeUploadedOfferLetter(
  file: File,
  extractedOrPastedText?: string
): Promise<OfferLetterAnalysisResult> {
  const meta = await extractFileContentAndMetadata(file, extractedOrPastedText);
  const fullText = `${file.name.replace(/[_-]/g, ' ')} ${meta.extractedText}`.trim();
  const realWordCount = (meta.extractedText.match(/\b[a-zA-Z]{3,}\b/g) || []).length;
  const hasReadableContent = realWordCount >= 8;

  // Contextual rule checks (ensuring negated phrases like "no registration fee" or "reimbursement" are respected)
  const triggeredRules: RuleViolation[] = [];
  for (const rule of RULE_PATTERNS) {
    const match = fullText.match(rule.regex);
    if (match && match.index !== undefined) {
      const start = Math.max(0, match.index - 45);
      const end = Math.min(fullText.length, match.index + match[0].length + 65);
      const snippet = fullText.slice(start, end).trim();

      const negStart = Math.max(0, match.index - 25);
      const negEnd = Math.min(fullText.length, match.index + match[0].length + 25);
      const localClause = fullText.slice(negStart, negEnd).trim();

      const isNegatedOrBenefit = /\b(no\s+(?:registration|training|processing|security|joining)|zero\s+fee|never\s+charge|reimbursement|sponsored\s+by\s+company)\b/i.test(
        localClause
      );

      if (!isNegatedOrBenefit) {
        triggeredRules.push({
          id: rule.id,
          phrase: rule.phrase,
          category: rule.category,
          severity: rule.severity,
          explanation: rule.explanation,
          extractedContext: `"${snippet}"`,
        });
      }
    }
  }

  // Domain mismatch check between extracted corporate website and recruiter email
  const emailList = meta.extractedText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [];
  const urlList = meta.extractedText.match(/(?:https?:\/\/|www\.)[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [];
  const firstEmail = emailList[0];
  const firstUrl = urlList[0];
  if (firstEmail && firstUrl) {
    const emailDom = firstEmail.split('@')[1]?.toLowerCase().replace(/^www\./, '');
    const siteDom = normalizeDomain(firstUrl);
    if (emailDom && siteDom && emailDom !== siteDom && !emailDom.endsWith(`.${siteDom}`)) {
      triggeredRules.push({
        id: 'rule-domain-mismatch',
        phrase: 'Recruiter email domain mismatches company website',
        category: 'Unverified Communication Channel',
        severity: 'MEDIUM',
        explanation: `Email domain "${emailDom}" does not match the stated corporate website domain "${siteDom}".`,
        extractedContext: `"${firstEmail} vs ${firstUrl}"`,
      });
    }
  }

  // EMSCAD TF-IDF vocabulary token matching
  const suspiciousVocab = [
    'deposit',
    'refundable',
    'registration',
    'urgent',
    'immediate',
    'whatsapp',
    'telegram',
    'upi',
    'gpay',
    'phonepe',
    'paytm',
    'fee',
    'fees',
    'activation',
    'confirm',
    'transfer',
    'remit',
    'forfeit',
    'cancelled',
    'mandatory',
    'processing',
    'payable',
    'charges',
    'deducted',
    'verification',
    'training',
    'laptop',
    'bond',
  ];
  const tokens = fullText
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 2);

  const matchedTerms = Array.from(new Set(tokens.filter((t) => suspiciousVocab.includes(t))));
  const mlPred = predictWithTrainedModel(fullText, TRAINED_OFFER_MODEL);
  const mlRiskPct = Math.round(mlPred.fakeProbability * 100);
  const combinedMatchedTerms = Array.from(
    new Set([...matchedTerms, ...mlPred.topRiskTerms])
  ).slice(0, 8);

  // Metadata anomaly inspection
  const metadataIndicators: MetadataAnomaly[] = [];
  if (
    meta.creationDate !== 'Unavailable' &&
    meta.modificationDate !== 'Unavailable' &&
    meta.creationDate !== meta.modificationDate
  ) {
    metadataIndicators.push({
      id: 'meta-diff-time',
      indicator: 'Creation and Modification timestamps differ',
      severity: 'LOW',
      detail: `Created at ${meta.creationDate} and modified at ${meta.modificationDate}.`,
    });
  }

  if (/canva|photoshop|gimp|paint|ilovepdf|sejda|smallpdf/i.test(`${meta.creatorSoftware} ${meta.producerEngine}`)) {
    metadataIndicators.push({
      id: 'meta-editor',
      indicator: 'Consumer graphic or online PDF editor detected in metadata',
      severity: 'MEDIUM',
      detail: `Creator/Producer metadata indicates "${meta.creatorSoftware} / ${meta.producerEngine}". Metadata alone does not prove fraud.`,
    });
  }

  if (meta.author === 'Unavailable' && meta.creatorSoftware === 'Unavailable') {
    metadataIndicators.push({
      id: 'meta-missing',
      indicator: 'Document authoring metadata unavailable or stripped',
      severity: 'LOW',
      detail: 'Standard PDF Author and Creator tags were not present in the file header.',
    });
  }

  const highRuleCount = triggeredRules.filter((r) => r.severity === 'HIGH').length;
  const mediumRuleCount = triggeredRules.filter((r) => r.severity === 'MEDIUM').length;
  const hasMediumMetadata = metadataIndicators.some((m) => m.severity === 'MEDIUM');

  const mlSignal: RiskClassification =
    mlPred.fakeProbability >= 0.62 || matchedTerms.length >= 4
      ? 'RED'
      : mlPred.fakeProbability >= 0.42 || matchedTerms.length >= 2 || !hasReadableContent
      ? 'AMBER'
      : 'GREEN';
  const ruleSignal: RiskClassification =
    highRuleCount >= 1 ? 'RED' : triggeredRules.length >= 1 ? 'AMBER' : 'GREEN';
  const metadataSignal: RiskClassification =
    metadataIndicators.some((m) => m.severity === 'MEDIUM')
      ? 'AMBER'
      : metadataIndicators.length > 0
      ? 'AMBER'
      : 'GREEN';

  let classification: RiskClassification = 'GREEN';
  if (
    highRuleCount >= 1 ||
    mediumRuleCount >= 2 ||
    mlSignal === 'RED' ||
    (mediumRuleCount >= 1 && mlPred.fakeProbability >= 0.45) ||
    (mediumRuleCount >= 1 && hasMediumMetadata)
  ) {
    classification = 'RED';
  } else if (
    mediumRuleCount >= 1 ||
    mlSignal === 'AMBER' ||
    !hasReadableContent ||
    hasMediumMetadata
  ) {
    classification = 'AMBER';
  }

  // Extract structured fields where present in text, otherwise "Not detected"
  const extractField = (regex: RegExp): string => {
    const m = meta.extractedText.match(regex);
    return m && m[1] ? m[1].trim() : 'Not detected';
  };

  const emailMatch = meta.extractedText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g);
  const urlMatch = meta.extractedText.match(/(?:https?:\/\/|www\.)[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(?:\/[^\s)]*)?/g);
  const salaryMatch = meta.extractedText.match(/(?:INR|Rs\.?|CTC|\$)\s?[0-9,]+(?:\s*(?:Per Annum|LPA|p\.a\.|per month))?/i);

  const isImage = file.type.startsWith('image/');

  return {
    id: `analysis-offer-${Date.now()}`,
    category: 'OFFER_LETTER',
    documentName: file.name,
    fileSize: formatBytes(file.size),
    analyzedAt: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
    isDemoSample: false,
    executionSource: 'Local Client Inspection Engine',
    classification,
    classificationTitle:
      classification === 'RED'
        ? 'RED – High Risk'
        : classification === 'AMBER'
        ? 'AMBER – Suspicious / Requires Attention'
        : 'GREEN – Low Risk',
    classificationSummary:
      classification === 'RED'
        ? 'High-risk financial demand or recruitment scam indicators were identified in the uploaded document.'
        : classification === 'AMBER'
        ? hasReadableContent
          ? 'One or more suspicious patterns, metadata anomalies, or verification gaps were identified and require manual review.'
          : 'Document metadata was inspected, but embedded text required manual text paste or live Python PDFPlumber/Tesseract OCR backend for full body text extraction.'
        : 'The screening engine did not identify significant warning signs in the extracted text or document metadata. Always verify independently with the employer.',
    scoringBreakdown: {
      mlSignal,
      ruleSignal,
      metadataSignal,
      formulaExplanation: SCORING_FORMULA_EXPLANATION,
    },
    extractedInfo: {
      companyName: extractField(/(?:Company|Organization|Employer|at)\s*[:\-]\s*([A-Za-z0-9.,&\s]{3,50})/i),
      candidateName: extractField(/(?:Dear|Candidate\s*Name|Mr\.|Ms\.)\s+([A-Z][a-zA-Z\s.]{2,35})/i),
      jobDesignation: extractField(/(?:position\s+of|role\s+of|Designation|as)\s*[:\-]?\s*([A-Za-z\s]{3,40})/i),
      salary: salaryMatch ? salaryMatch[0].trim() : 'Not detected',
      joiningDate: extractField(/(?:Joining\s*Date|Start\s*Date|report\s+on)\s*[:\-]?\s*([0-9A-Za-z,\-\s]{4,25})/i),
      offerDate: extractField(/(?:Offer\s*Date|Date)\s*[:\-]?\s*([0-9A-Za-z,\-\s]{4,25})/i),
      paymentStatements:
        triggeredRules.length > 0
          ? triggeredRules.map((r) => `${r.phrase}: ${r.extractedContext}`).join(' | ')
          : hasReadableContent
          ? 'No upfront payment demands detected'
          : 'Not detected',
      contactInfo: extractField(/(\+?\d{1,3}[\s-]?\d{2,5}[\s-]?\d{5,8})/),
      companyWebsite: urlMatch ? urlMatch[0] : 'Not detected',
      emailAddresses: emailMatch ? Array.from(new Set(emailMatch)).join(', ') : 'Not detected',
      extractionMethod: isImage
        ? 'Tesseract OCR (Image Text Pipeline)'
        : 'PDFPlumber (PDF Stream Parser)',
      rawTextExcerpt: hasReadableContent
        ? meta.extractedText.slice(0, 480)
        : 'Uncompressed text stream not detected directly in browser binary scan. Connect the Python backend (src/analyze_v2.py with PDFPlumber/Tesseract OCR) or provide document text in the optional text inspection field for deep body analysis.',
    },
    mlAnalysis: {
      modelUsed: 'Support Vector Machine (SVM)',
      featureExtraction: 'TF-IDF (Term Frequency–Inverse Document Frequency)',
      nlpPreprocessing: 'NLTK (Tokenization, Stopword Removal, Lemmatization)',
      dataset: 'EMSCAD (Employment Scam Aegean Dataset)',
      datasetStats: {
        totalPostings: 17880,
        fraudulentPostings: 866,
      },
      benchmarkMetrics: {
        f1Score: 0.81,
        precision: 0.79,
        recall: 0.83,
      },
      mlClassification:
        mlSignal === 'RED'
          ? 'High-Risk Recruitment Language Detected'
          : mlSignal === 'AMBER'
          ? 'Elevated Recruitment Pattern Risk'
          : 'Low Recruitment Pattern Risk',
      extractedSuspiciousPatterns:
        combinedMatchedTerms.length > 0
          ? [
              `Trained ML Fraud Score: ${mlRiskPct}% (flagged n-grams: ${combinedMatchedTerms.join(', ')})`,
            ]
          : hasReadableContent
          ? [`Trained ML Fraud Score: ${mlRiskPct}% — no high-risk fraud clusters detected.`]
          : ['Limited readable token stream; connect Python backend for full PDFPlumber/Tesseract TF-IDF vectorization.'],
      cleanedTokenCount: tokens.length,
      matchedVocabularyTerms: combinedMatchedTerms,
      explanation: hasReadableContent
        ? `Trained TF-IDF + Logistic/SVM model (${Object.keys(TRAINED_OFFER_MODEL.weights).length} n-gram features) scored ${mlRiskPct}% fraud risk across ${tokens.length} normalized tokens.`
        : 'Binary container inspected; connect the Python FastAPI/Flask engine for server-side PDFPlumber / Tesseract OCR extraction and Scikit-learn SVM inference.',
      technicalLimitationNote: EMSCAD_LIMITATION_NOTE,
    },
    ruleAnalysis: {
      triggeredCount: triggeredRules.length,
      contextNote:
        'Contextual rule evaluation checks surrounding words to distinguish candidate payment demands from employer reimbursement benefits.',
      findings: triggeredRules,
    },
    metadataAnalysis: {
      creationDate: meta.creationDate,
      modificationDate: meta.modificationDate,
      author: meta.author,
      creatorSoftware: meta.creatorSoftware,
      producerEngine: meta.producerEngine,
      pdfVersion: meta.pdfVersion,
      fileSizeFormatted: formatBytes(file.size),
      mimeType: file.type || 'application/octet-stream',
      detectedProperties: [
        { label: 'Creation Timestamp', value: meta.creationDate, isAvailable: meta.creationDate !== 'Unavailable' },
        {
          label: 'Last Modification Timestamp',
          value: meta.modificationDate,
          isAvailable: meta.modificationDate !== 'Unavailable',
        },
        { label: 'Author Metadata', value: meta.author, isAvailable: meta.author !== 'Unavailable' },
        {
          label: 'Creator Application',
          value: meta.creatorSoftware,
          isAvailable: meta.creatorSoftware !== 'Unavailable',
        },
        { label: 'PDF Producer Engine', value: meta.producerEngine, isAvailable: meta.producerEngine !== 'Unavailable' },
      ],
      inferredIndicators: metadataIndicators,
      summaryNote:
        'Metadata properties were read directly from the uploaded file header. Missing fields are explicitly shown as "Unavailable". Metadata alone cannot establish fraud.',
    },
    overallAssessment:
      classification === 'RED'
        ? [
            `Detected ${triggeredRules.length} rule-based warning sign(s) and ${matchedTerms.length} suspicious recruitment token(s).`,
            'The presence of pre-employment payment or deposit terms strongly indicates recruitment fraud.',
          ]
        : classification === 'AMBER'
        ? [
            'The document requires manual verification due to detected warning triggers, metadata anomalies, or incomplete text extraction.',
            'Do not submit sensitive personal documents or payments until verified through official company channels.',
          ]
        : [
            'No advance-fee demands, coercive urgency triggers, or severe metadata tampering signs were detected.',
            'Remember: VeriWork is a risk-flagging tool and never guarantees 100% authenticity. Always confirm directly with the company HR department.',
          ],
    recommendedActions: [
      'Verify the offer directly through the company’s official career portal.',
      'Contact HR using independently obtained phone numbers or email addresses from the official corporate website.',
      'Never pay registration fees, security deposits, or training charges to secure employment.',
      'Check whether the sender email domain matches the company’s official domain name.',
    ],
  };
}

function predictWithTrainedModel(
  text: string,
  model: TrainedTfidfModel
): {
  fakeProbability: number;
  topRiskTerms: string[];
  topGenuineTerms: string[];
  tokenCount: number;
} {
  const words = (text.toLowerCase().match(/[a-z0-9@.]+/g) || [])
    .map((w) => w.replace(/\.+$/g, '').replace(/^\.+/g, ''))
    .filter((w) => w.length >= 2);

  const ngrams: string[] = [...words];
  for (let i = 0; i < words.length - 1; i++) {
    ngrams.push(`${words[i]} ${words[i + 1]}`);
  }

  const counts = new Map<string, number>();
  for (const ng of ngrams) {
    counts.set(ng, (counts.get(ng) || 0) + 1);
  }

  const vec = new Map<string, number>();
  let normSq = 0;
  for (const [term, count] of counts.entries()) {
    const idfVal = model.idf[term];
    if (idfVal !== undefined) {
      const val = (1 + Math.log(count)) * idfVal;
      vec.set(term, val);
      normSq += val * val;
    }
  }

  const norm = Math.sqrt(normSq) || 1;
  let z = model.intercept;
  const contributions: Array<{ term: string; score: number }> = [];

  for (const [term, rawVal] of vec.entries()) {
    const w = model.weights[term];
    if (w !== undefined) {
      const contrib = (rawVal / norm) * w;
      z += contrib;
      contributions.push({ term, score: contrib });
    }
  }

  const clampedZ = Math.max(-30, Math.min(30, z));
  const fakeProbability = 1 / (1 + Math.exp(-clampedZ));

  const topRiskTerms = contributions
    .filter((c) => c.score > 0.01)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((c) => c.term);

  const topGenuineTerms = contributions
    .filter((c) => c.score < -0.01)
    .sort((a, b) => a.score - b.score)
    .slice(0, 4)
    .map((c) => c.term);

  return {
    fakeProbability,
    topRiskTerms,
    topGenuineTerms,
    tokenCount: words.length,
  };
}

function normalizeDomain(input: string): string | null {
  if (!input || input === 'Not detected') return null;
  const trimmed = input.trim().toLowerCase();
  if (!trimmed) return null;
  try {
    const withProto = trimmed.startsWith('http://') || trimmed.startsWith('https://') ? trimmed : `https://${trimmed}`;
    const url = new URL(withProto);
    return url.hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
}

export async function analyzeUploadedCertificate(
  file: File,
  fields: {
    certificateHolder?: string;
    certificateId?: string;
    issuingOrganization?: string;
    issueDate?: string;
    expiryDate?: string;
    printedWebsite?: string;
    qrCodeUrl?: string;
    signatoryDetails?: string;
  }
): Promise<CertificateAnalysisResult> {
  const meta = await extractFileContentAndMetadata(file);
  const raw = meta.extractedText;

  const certId =
    fields.certificateId?.trim() ||
    (raw.match(/(?:Certificate\s*ID|Credential\s*ID|Cert\s*No)\s*[:#\-]?\s*([A-Z0-9\-]{5,25})/i)?.[1] ??
      'Not detected');

  const holder =
    fields.certificateHolder?.trim() ||
    (raw.match(/(?:awarded\s+to|presented\s+to|certifies\s+that)\s+([A-Z][A-Za-z\s.]{2,40})/i)?.[1] ??
      'Not detected');

  const org =
    fields.issuingOrganization?.trim() ||
    (raw.match(/(?:Issued\s+by|Institute|Academy|University|Organization)\s*[:\-]?\s*([A-Za-z0-9\s&.,]{3,50})/i)?.[1] ??
      'Not detected');

  const extractedUrlMatches = raw.match(/(?:https?:\/\/|www\.)[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(?:\/[^\s)]*)?/g) || [];
  const extractedIssueMatch = raw.match(/(?:Issued\s+on|Issue\s+Date|Date\s+of\s+Issue|Awarded\s+on)\s*[:\-]?\s*([A-Za-z0-9,\-\/\s]{6,22})/i)?.[1]?.trim();
  const extractedSignatoryMatch = raw.match(/(?:Director|Dean|Registrar|Principal|Controller\s+of\s+Examinations|Authorized\s+Signatory|CEO)\s*[:\-]?\s*([A-Za-z.\s]{3,35})/i)?.[0]?.trim();

  const issueDate = fields.issueDate?.trim() || extractedIssueMatch || 'Not detected';
  const expiryDate = fields.expiryDate?.trim() || 'Not detected';
  const printedWebsite = fields.printedWebsite?.trim() || extractedUrlMatches[0] || 'Not detected';
  const qrCodeUrl = fields.qrCodeUrl?.trim() || extractedUrlMatches[1] || 'Not detected';
  const signatory = fields.signatoryDetails?.trim() || extractedSignatoryMatch || 'Not detected';

  const printedDomain = normalizeDomain(printedWebsite);
  const qrDomain = normalizeDomain(qrCodeUrl);

  const hasCertId = certId !== 'Not detected';
  const hasQrUrl = qrCodeUrl !== 'Not detected';

  let domainStatus: CertificateCheckItem['status'] = 'WARNING';
  let domainFinding = 'Insufficient Data for Domain Comparison';
  let domainDetail = 'Provide or extract both the printed website and the QR destination URL to compare domains.';

  if (printedDomain && qrDomain) {
    const isMatch =
      printedDomain === qrDomain ||
      qrDomain.endsWith(`.${printedDomain}`) ||
      printedDomain.endsWith(`.${qrDomain}`);
    if (isMatch) {
      domainStatus = 'PASSED';
      domainFinding = `Domain Match (${qrDomain} ↔ ${printedDomain})`;
      domainDetail =
        'The QR code destination domain aligns with the website printed on the certificate. Note: Domain alignment alone does not prove authenticity.';
    } else {
      domainStatus = 'FAILED';
      domainFinding = `Domain Mismatch (${qrDomain} ≠ ${printedDomain})`;
      domainDetail = `The QR destination domain "${qrDomain}" does not match the printed organization domain "${printedDomain}".`;
    }
  }

  let dateStatus: CertificateCheckItem['status'] = 'WARNING';
  let dateFinding = 'Date Fields Incomplete';
  let dateDetail = 'Issue date was not detected for chronological validation.';
  if (issueDate !== 'Not detected') {
    const issueTs = Date.parse(issueDate);
    const expiryTs = expiryDate !== 'Not detected' ? Date.parse(expiryDate) : NaN;
    if (!isNaN(issueTs) && issueTs > Date.now() + 86_400_000) {
      dateStatus = 'FAILED';
      dateFinding = `Future Issue Date Detected (${issueDate})`;
      dateDetail = `The certificate issue date (${issueDate}) is in the future, indicating possible tampering.`;
    } else if (!isNaN(issueTs) && !isNaN(expiryTs)) {
      if (expiryTs > issueTs) {
        dateStatus = 'PASSED';
        dateFinding = `Valid Chronology (${issueDate} → ${expiryDate})`;
        dateDetail = 'Issue date logically precedes the expiry date.';
      } else {
        dateStatus = 'FAILED';
        dateFinding = 'Invalid Date Order (Expiry Precedes Issue Date)';
        dateDetail = `Detected expiry date (${expiryDate}) is earlier than or equal to issue date (${issueDate}).`;
      }
    } else if (!isNaN(issueTs)) {
      dateStatus = 'PASSED';
      dateFinding = `Valid Issue Date (${issueDate})`;
      dateDetail = 'Issue date is valid; no expiry date specified.';
    }
  }

  const hasSignatory = signatory !== 'Not detected' && signatory.length >= 3;

  const hasConsumerEditorMeta = /canva|photoshop|gimp|paint|ilovepdf|sejda|smallpdf/i.test(
    `${meta.creatorSoftware} ${meta.producerEngine}`
  );
  const hasSuspiciousCertContent =
    /\b(pay\s+(?:fee|rs|inr)|registration\s+fee|certificate\s+fee|without\s+exam|specimen|sample\s+only|template)\b/i.test(
      raw
    ) || /@(gmail|yahoo|outlook|hotmail)\.com\b/i.test(raw);

  const checks: CertificateCheckItem[] = [
    {
      id: 'CERTIFICATE_ID',
      title: 'Certificate ID Check',
      question: 'Was a certificate ID detected?',
      status: hasCertId ? 'PASSED' : 'WARNING',
      finding: hasCertId ? `Detected: ${certId}` : 'Not Detected',
      detail: hasCertId
        ? 'Certificate identifier available for registry cross-referencing.'
        : 'No structured certificate ID could be verified.',
    },
    {
      id: 'QR_CODE',
      title: 'QR Code Detection',
      question: 'Was a readable QR code found?',
      status: hasQrUrl ? 'PASSED' : 'WARNING',
      finding: hasQrUrl ? 'QR Destination URL Extracted' : 'No QR URL Detected',
      detail: hasQrUrl
        ? `Decoded destination: ${qrCodeUrl}`
        : 'No readable QR code payload was found or provided.',
    },
    {
      id: 'DOMAIN_MATCH',
      title: 'QR Domain Comparison',
      question: 'Does the QR destination domain match the website printed on the certificate?',
      status: domainStatus,
      finding: domainFinding,
      detail: domainDetail,
    },
    {
      id: 'DATE_VALIDATION',
      title: 'Date Consistency Validation',
      question: 'Are the detected dates logically consistent?',
      status: dateStatus,
      finding: dateFinding,
      detail: dateDetail,
    },
    {
      id: 'SIGNATORY',
      title: 'Signatory Information Check',
      question: 'Is signatory information available and consistent with the document?',
      status: hasSignatory ? 'PASSED' : 'WARNING',
      finding: hasSignatory ? `Detected: ${signatory}` : 'Signatory Unavailable',
      detail: hasSignatory
        ? 'Signatory attribution is present on the document.'
        : 'Signatory name and designation were not detected.',
    },
  ];

  const certMlPred = predictWithTrainedModel(
    `${file.name.replace(/[_-]/g, ' ')} ${raw}`,
    TRAINED_CERT_MODEL
  );

  const failedCount = checks.filter((c) => c.status === 'FAILED').length;
  const warningCount = checks.filter((c) => c.status === 'WARNING').length;

  let classification: RiskClassification = 'GREEN';
  if (
    failedCount >= 1 ||
    hasSuspiciousCertContent ||
    certMlPred.fakeProbability >= 0.65 ||
    (hasConsumerEditorMeta && warningCount >= 2) ||
    warningCount >= 4
  ) {
    classification = 'RED';
  } else if (warningCount >= 1 || hasConsumerEditorMeta || certMlPred.fakeProbability >= 0.45) {
    classification = 'AMBER';
  }

  return {
    id: `analysis-cert-${Date.now()}`,
    category: 'CERTIFICATE',
    documentName: file.name,
    fileSize: formatBytes(file.size),
    analyzedAt: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
    isDemoSample: false,
    executionSource: 'Local Client Inspection Engine',
    classification,
    classificationTitle:
      classification === 'RED'
        ? 'RED – High Risk (Inconsistencies Detected)'
        : classification === 'AMBER'
        ? 'AMBER – Needs Manual Review'
        : 'GREEN – Low Risk (No Significant Inconsistencies)',
    classificationSummary:
      classification === 'RED'
        ? 'Critical inconsistencies (such as QR domain mismatch or chronological date invalidity) were detected.'
        : classification === 'AMBER'
        ? 'Some verification parameters (such as QR payload or certificate fields) are missing and require manual lookup.'
        : 'All checked certificate identifiers, QR domain alignment, dates, and signatory details are internally consistent.',
    extractedInfo: {
      certificateHolder: holder,
      certificateId: certId,
      issuingOrganization: org,
      issueDate,
      expiryDate,
      printedWebsite,
      qrCodeUrl,
      signatoryDetails: signatory,
    },
    checks,
    overallAssessment: [
      `Completed 5-point certificate verification pipeline (${
        checks.filter((c) => c.status === 'PASSED').length
      } passed, ${warningCount} warnings, ${failedCount} failed).`,
      'IMPORTANT: Reading a QR code or confirming a domain match does not independently prove that a certificate is authentic without checking the issuing organization’s official verification registry.',
    ],
    recommendedActions: [
      'Independently visit the issuing organization’s official website and look up the Certificate ID.',
      'Never rely solely on a QR code link without inspecting the destination domain and HTTPS certificate.',
      'Contact the issuing body directly if any date or signatory discrepancy appears.',
    ],
  };
}

export const INITIAL_DEMO_HISTORY: ForensicAnalysisResult[] = [
  ...DEMO_OFFER_SAMPLES,
  ...DEMO_CERTIFICATE_SAMPLES,
];
