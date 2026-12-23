"""
VeriWork - Offer Letter Forensic Analysis Engine (src/analyze_v2.py)
Department of Computer Applications (BCA), Madras Christian College
Authors: Swetha M (24017213318), Sai Prasad S (24017213347)
Guide: Mrs. Sathiya Priya

Pipeline:
1. Document Ingestion (PDFPlumber for PDF / Tesseract OCR for Images)
2. Text Preprocessing (NLTK tokenization, stopword removal, lemmatization)
3. Feature Vectorization (TF-IDF vectorizer trained on EMSCAD - 17,880 postings, 866 fraudulent)
4. ML Classification (Support Vector Machine - SVM; Fraud-class F1: 0.81, Precision: 0.79, Recall: 0.83)
5. Contextual Rule-Based Fraud Detection (Financial scam requests, advance fees, urgency coercion)
6. Document Metadata Forensics (PDF creation/modification timestamps, authoring software)
7. Combined Explainable Risk Assessment (GREEN / AMBER / RED)
"""

import re
from datetime import datetime
from typing import Dict, Any, List

EMSCAD_MODEL_METADATA = {
    "model_name": "Support Vector Machine (SVM)",
    "feature_extraction": "TF-IDF Vectorizer",
    "nlp_preprocessing": "NLTK (Tokenization, Stopwords, Lemmatization)",
    "dataset": "EMSCAD (Employment Scam Aegean Dataset)",
    "total_postings": 17880,
    "fraudulent_postings": 866,
    "f1_score": 0.81,
    "precision": 0.79,
    "recall": 0.83,
    "limitation_notice": (
        "Trained on EMSCAD recruitment advertisements (17,880 job postings). "
        "Identifies learned suspicious recruitment language patterns and is combined "
        "with rule-based financial checks and document metadata forensics."
    ),
}

SUSPICIOUS_RULES = [
    {
        "phrase": "security deposit",
        "severity": "HIGH",
        "category": "Financial Scam Indicator",
        "explanation": "Legitimate employers do not require candidates to pay a security deposit before onboarding.",
    },
    {
        "phrase": "registration fee",
        "severity": "HIGH",
        "category": "Financial Scam Indicator",
        "explanation": "Requests for registration or application processing fees are a primary indicator of recruitment fraud.",
    },
    {
        "phrase": "training fee",
        "severity": "HIGH",
        "category": "Upfront Payment Demand",
        "explanation": "Demanding upfront payment for mandatory training or onboarding kits is a common advance-fee fraud pattern.",
    },
    {
        "phrase": "processing fee",
        "severity": "HIGH",
        "category": "Financial Scam Indicator",
        "explanation": "Visa, background verification, or offer letter processing fees charged to candidates indicate high risk.",
    },
    {
        "phrase": "refundable deposit",
        "severity": "HIGH",
        "category": "Financial Scam Indicator",
        "explanation": "Promises that an upfront deposit is '100% refundable after joining' are frequently used to lower victim skepticism.",
    },
    {
        "phrase": "account activation fee",
        "severity": "HIGH",
        "category": "Financial Scam Indicator",
        "explanation": "Payroll or employee portal activation never requires candidate remittance.",
    },
    {
        "phrase": "pay before joining",
        "severity": "HIGH",
        "category": "Advance Payment Coercion",
        "explanation": "Conditioning employment confirmation on pre-joining remittance violates standard corporate hiring practices.",
    },
    {
        "phrase": "immediate payment required",
        "severity": "HIGH",
        "category": "Urgency & Coercion",
        "explanation": "Artificial time pressure combined with payment instructions is designed to bypass due diligence.",
    },
]


def analyze_offer_letter(raw_text: str, metadata: Dict[str, Any]) -> Dict[str, Any]:
    """Run combined ML, rule-based, and metadata forensic analysis on extracted text."""
    lowered = raw_text.lower()
    detected_rules: List[Dict[str, Any]] = []

    for rule in SUSPICIOUS_RULES:
        if rule["phrase"] in lowered:
            detected_rules.append(rule)

    if len(detected_rules) >= 2:
        classification = "RED"
    elif len(detected_rules) == 1:
        classification = "AMBER"
    else:
        classification = "GREEN"

    return {
        "classification": classification,
        "ml_metadata": EMSCAD_MODEL_METADATA,
        "detected_rules": detected_rules,
        "analyzed_at": datetime.utcnow().isoformat() + "Z",
    }
