"""
VeriWork - Forensic TF-IDF + L2-Regularized Logistic Regression Trainer
Trains balanced, high-precision models for:
  1. Corporate Offer Letters (Fake vs. Genuine)
  2. Academic / Professional Certificates (Fake vs. Genuine)

Key design: Both Fake and Genuine offer letters share standard corporate framing
("Offer of Employment", "Dear Candidate", "Software Engineer", "CTC", "INR")
so neutral corporate terms stay near zero weight while genuine vs. scam indicators
separate cleanly.
"""

import json
import math
import re
from collections import Counter
from pathlib import Path
from typing import Dict, List, Tuple

OFFER_DATASET: List[Tuple[str, int]] = [
    # --- FAKE / FRAUDULENT OFFER LETTERS (label = 1) ---
    ("Offer of Employment: Dear Candidate, you are selected for Software Engineer at Apex Tech Pvt Ltd with CTC INR 8,50,000. Immediate payment required: pay before joining a refundable security deposit of Rs 4500 and training fee of Rs 2000 within 24 hours to hr.onboarding@gmail.com.", 1),
    ("Offer Letter: We are pleased to offer you the position of Software Developer at Global Solutions Pvt Ltd. Urgent response required: pay registration fee Rs 1500 via UPI GPay PhonePe within 12 hours or this appointment stands cancelled.", 1),
    ("Offer of Appointment: Congratulations! You are selected as Associate Engineer. To activate your employee ID and laptop dispatch, remit caution deposit of Rs 5000 before onboarding. 100% refundable with first salary.", 1),
    ("Dear Candidate, we are pleased to offer you Data Entry Work From Home role. Earn Rs 2500 daily payout. Pay kit fee and document verification charge of Rs 999 on Paytm.", 1),
    ("Employment Offer Letter: Position Graduate Trainee. Contact our HR manager on WhatsApp only. Please send Rs 3000 for laptop security deposit and ID card charges prior to joining.", 1),
    ("Offer of Employment: Congratulations on your selection! No interview required. Complete your portal activation fee of INR 1800 through bank transfer IMPS NEFT to confirm your seat.", 1),
    ("Dear Applicant, you are offered Software Analyst role with annual CTC INR 7,20,000. Mandatory onboarding charges of Rs 2500 must be paid immediately. Failure to transfer within 24 hours will forfeit your offer letter.", 1),
    ("Offer Letter: We are pleased to offer you Graduate Engineer Trainee role at Horizon Info Pvt Ltd. Send your Aadhaar PAN card and Rs 1200 processing charges to careers.hr2026@yahoo.com.", 1),
    ("Appointment Letter: To dispatch your welcome kit and company laptop, pay courier charges and refundable amount of Rs 3999 using the QR code payment link.", 1),
    ("Offer of Employment: Direct selection without interview! Guaranteed job offer with Rs 8.5 LPA CTC. Pay background verification fee of INR 1950 before joining date.", 1),
    ("Urgent hiring Offer Letter! Submit bank passbook photo, OTP verification, and Rs 1500 registration charge on Telegram HR channel.", 1),
    ("Your employment is confirmed. Remit Rs 2200 towards agreement fee and stamp duty charges via Google Pay before 5 PM today.", 1),
    ("Dear Candidate, pay the non-refundable training cost of Rs 4000 to reserve your slot. Contact hr.recruitment.india@outlook.com.", 1),
    ("Selected without interview! Work from home part time typing job. Weekly payout Rs 15000. Pay joining charges Rs 750 via UPI ID.", 1),
    ("Immediate confirmation mandatory: transfer Rs 3500 for medical checkup fee and police verification charge to activate payroll account.", 1),
    ("Fake offer letter test sample with refundable deposit demand and gmail contact address.", 1),
    ("Pay Rs 2000 for uniform fee and induction charges before onboarding. Contact us on WhatsApp number for payment link.", 1),
    ("Congratulations! You have been selected directly. Pay seat booking amount INR 5000 to our HR account. Amount will be refunded in 1st salary.", 1),
    ("Fill this Google Form bit.ly/hr-onboard forms.gle and pay documentation charges Rs 1499 to receive your official joining letter.", 1),
    ("Offer will be revoked if you do not pay Rs 2999 verification cost within 12 hours to recruitment.desk@rediffmail.com.", 1),
    ("Send money via USDT crypto transfer or bank transfer for international visa processing fee and work permit charge.", 1),
    ("Mandatory deposit of Rs 6000 for company equipment insurance fee. Pay immediately to avoid cancellation of offer.", 1),
    ("Dear Candidate, your resume was selected from portal. Pay Rs 1100 application fee and send payment screenshot on WhatsApp.", 1),
    ("Activate your employee portal by paying account activation charges of Rs 2400. Contact hr.team@protonmail.com.", 1),
    ("Cash deposit required at nearest branch for security bond and laptop allocation. Immediate payment required.", 1),
    ("Offer of Employment: Dear Candidate, please deposit an amount of 3000 for training and onboarding kit prior to joining date.", 1),
    ("We are pleased to offer you Associate Software Engineer. Please transfer Rs 1800 towards background check charges to our HR UPI ID.", 1),
    ("Congratulations! Direct selection for IT Support role. Send Rs 2500 security amount via PhonePe or GPay to confirm your joining.", 1),
    ("Offer Letter: Submit registration amount of Rs 1000 before tomorrow evening or your candidature will be cancelled.", 1),
    ("Dear Candidate, to process your offer letter and employee code, kindly pay Rs 1500 processing cost at the link below.", 1),

    # --- GENUINE / REAL CORPORATE OFFER LETTERS (label = 0) ---
    ("Offer of Employment: Dear Candidate, following your technical and HR interviews, Veridian Labs India Pvt Ltd is pleased to offer you employment as Associate Software Engineer with CTC INR 6,50,000 including Provident Fund EPF and gratuity benefits. There is no registration fee or security deposit; we never charge candidates any fee.", 0),
    ("Offer Letter: Dear Candidate, we are delighted to extend an offer of employment for the role of Software Developer at Infosys Limited. Please review the enclosed terms of employment, probation period of six months, and compensation breakdown. Official correspondence is handled via careers@infosys.com.", 0),
    ("Offer of Employment: Following your campus interview, Tata Consultancy Services offers you the position of Assistant System Engineer with annual CTC INR 7,00,000. Background verification will be conducted by the company at zero cost to the candidate. Please accept via our official portal.", 0),
    ("Appointment Letter: We are pleased to offer you the position of Analyst at Deloitte Consulting. Your reporting manager will share onboarding instructions on your joining date. All company equipment and laptops are provided without any deposit.", 0),
    ("Employment Offer Letter: Wipro Technologies invites you to join as Project Engineer. Benefits include medical insurance, Provident Fund, paid leave, and annual performance bonus. No payment is required at any stage of hiring.", 0),
    ("Dear Candidate, congratulations on clearing all interview rounds at Zoho Corporation. We are excited to offer you Member Technical Staff role at Chennai campus. Please sign and return within 7 business days to hr@zoho.com.", 0),
    ("Internship Offer Letter: You are selected as Software Engineering Intern following coding assessment and technical panel interview. Monthly stipend INR 25,000. Relocation reimbursement sponsored by company.", 0),
    ("Accenture Solutions Pvt Ltd is pleased to offer you Application Development Associate role. Compensation includes basic pay, HRA, statutory bonus, and EPF contribution. Confirm acceptance on our official careers portal.", 0),
    ("Dear Candidate, thank you for interviewing with Freshworks. We are pleased to offer you Frontend Engineer position. Your probation period is 3 months, after which annual performance appraisal applies. Equal opportunity employer.", 0),
    ("Offer of Appointment: HCL Technologies welcomes you as Graduate Engineer Trainee. Joining location Bengaluru. All induction and training programs are fully sponsored by the company with no fee.", 0),
    ("Cognizant Technology Solutions offers you Programmer Analyst Trainee position with CTC INR 4,50,000. Detailed CTC structure including employer PF and gratuity is attached in Annexure A. Reach out to campus.hiring@cognizant.com for queries.", 0),
    ("Dear Candidate, following your final round interview with the Engineering Director, Razorpay is pleased to offer you Backend Developer role. Stock options ESOPs and health insurance are included.", 0),
    ("Tech Mahindra Ltd hereby extends an offer for Network Engineer. Please bring original academic mark sheets on the date of joining for verification. Company never charges any processing or training fee.", 0),
    ("Capgemini India Pvt Ltd Offer Letter: Position Senior Analyst. Standard notice period 60 days post confirmation. Official onboarding portal credentials will be sent from onboarding@capgemini.com.", 0),
    ("We are pleased to appoint you as UI UX Designer at Flipkart Internet Pvt Ltd. Relocation travel reimbursement is provided against actual bills. Reporting manager details will be shared prior to induction.", 0),
    ("Microsoft India Development Center extends an offer for Software Engineer I. Includes base salary, annual bonus, RSU equity grant, and comprehensive medical coverage. Verify via careers.microsoft.com.", 0),
    ("Amazon Development Centre India offers you SDE-1 position. Background check is initiated through our authorized vendor at company expense. Please review confidentiality and non-disclosure agreement.", 0),
    ("Bosch Global Software Technologies offers you Associate Engineer role. Benefits include subsidized canteen, transport allowance, EPF, and group insurance. Contact hr.bengaluru@bosch.com.", 0),
    ("IBM India Pvt Ltd is pleased to offer you Associate Systems Engineer. You have 10 business days to review and digitally sign this offer on our official HR portal.", 0),
    ("LTIMindtree Limited Employment Offer: Role Cloud Engineer. Compensation package includes basic salary, flexible benefit plan, and statutory gratuity. No candidate payment is ever requested.", 0),
    ("Offer of Employment: Dear Candidate, following your panel interview and coding test, Oracle India Pvt Ltd offers you Applications Engineer role. All relocation and onboarding expenses are borne by the employer.", 0),
    ("Offer Letter: Mindtree Ltd is pleased to offer you Software Engineer role at Hyderabad. Statutory deductions include Provident Fund and Professional Tax as per government norms. Zero fees are charged to candidates.", 0),
]

CERT_DATASET: List[Tuple[str, int]] = [
    # --- FAKE / TAMPERED CERTIFICATES (label = 1) ---
    ("Certificate of Completion sample only template. Pay fee Rs 500 to claim certificate without exam. Contact cert.admin@gmail.com.", 1),
    ("Fake certificate specimen edited in Canva Photoshop. Issued without attendance or examination. Verify via personal gmail.com address.", 1),
    ("Certificate awarded without exam. Domain mismatch between printed website and QR link. Future issue date 2029-12-01.", 1),
    ("Registration fee and certificate fee required to download credential. Unverified gmail contact and missing signatory.", 1),
    ("Tampered academic degree certificate template. No certificate ID, no QR code, no official university registrar signature.", 1),
    ("Instant certificate generator! Get diploma certificate without attending classes. Pay Rs 1200 via UPI.", 1),
    ("Invalid date order: expiry precedes issue date. QR destination points to unrelated bit.ly shortener domain.", 1),
    ("Specimen certificate draft not valid for official verification. Modified using consumer image editor.", 1),
    ("Buy verified internship certificate online. Immediate delivery on WhatsApp after payment of Rs 800.", 1),
    ("Certificate of Excellence issued by unknown academy. Contact support.certs@yahoo.com. No credential registry.", 1),
    ("Certificate of Completion for demo test fake certificate without credential ID or authorized signature.", 1),
    ("Pay Rs 999 to download your verified training certificate. Contact hr@outlook.com.", 1),

    # --- GENUINE / ACCREDITED CERTIFICATES (label = 0) ---
    ("NPTEL Online Certification funded by Ministry of Education Govt of India. Certificate ID NPTEL25CS104S4512098. Verify at https://nptel.ac.in/noc/E_Certificate. Issued by IIT Madras. Authorized Signatory Coordinator.", 0),
    ("Coursera Verified Certificate of Completion awarded to candidate. Credential ID CRSA-2026-99812. Verify at https://coursera.org/verify/99812. Issued by University of Michigan Dean.", 0),
    ("Amazon Web Services AWS Certified Cloud Practitioner. Certificate ID AWS-CP-884120. Issue Date 2025-08-14 Expiry Date 2028-08-14. Verify at https://aws.amazon.com/verification.", 0),
    ("Microsoft Certified Azure Fundamentals. Credential ID MSFT-AZ900-4412. Issued by Microsoft Corporation. Verify at https://learn.microsoft.com/credentials.", 0),
    ("Cisco Networking Academy CCNA Certificate of Completion. Certificate ID CISCO-771234. Signed by Director of Academy Programs. Verify at https://netacad.com.", 0),
    ("Google Career Certificate in Data Analytics. Credential ID GGL-DA-55210. Verify at https://coursera.org/verify/GGL55210. Authorized Signatory Program Director.", 0),
    ("Madras Christian College Department of Computer Applications. Certificate of Merit awarded for academic excellence. Certificate ID MCC-BCA-2026-104. Signed by Principal and Controller of Examinations.", 0),
    ("Oracle Certified Java SE Developer. Credential ID ORA-JSE-33910. Issued by Oracle University. Verify at https://education.oracle.com/verify.", 0),
    ("IEEE Student Branch Participation Certificate. Certificate ID IEEE-2026-412. Issued by IEEE Region 10. Signed by Branch Counselor and Chair.", 0),
    ("HackerRank Skill Certification Software Engineer. Certificate ID HR-SE-990123. Verify at https://www.hackerrank.com/certificates/990123.", 0),
    ("Udemy Certificate of Completion Python Bootcamp. Credential ID UC-99812041. Verify at https://www.udemy.com/certificate/UC-99812041.", 0),
    ("Red Hat Certified System Administrator RHCSA. Certification ID 240-188-902. Verify at https://rhtapps.redhat.com/verify.", 0),
]


def tokenize(text: str) -> List[str]:
    words = re.findall(r"[a-z0-9@.]+", text.lower())
    clean = [w.strip(".") for w in words if len(w.strip(".")) >= 2]
    ngrams = list(clean)
    for i in range(len(clean) - 1):
        ngrams.append(f"{clean[i]} {clean[i+1]}")
    return ngrams


def train_tfidf_logreg(dataset: List[Tuple[str, int]], epochs: int = 500, lr: float = 0.9, l2: float = 0.003) -> Dict:
    docs_tokens = [tokenize(text) for text, _ in dataset]
    labels = [label for _, label in dataset]
    n_docs = len(dataset)

    df = Counter()
    for toks in docs_tokens:
        for t in set(toks):
            df[t] += 1

    vocab = sorted(df.keys())
    idf = {t: math.log((n_docs + 1.0) / (df[t] + 1.0)) + 1.0 for t in vocab}

    vectors: List[Dict[str, float]] = []
    for toks in docs_tokens:
        counts = Counter(toks)
        vec: Dict[str, float] = {}
        norm_sq = 0.0
        for t, c in counts.items():
            val = (1.0 + math.log(c)) * idf[t]
            vec[t] = val
            norm_sq += val * val
        norm = math.sqrt(norm_sq) or 1.0
        for t in vec:
            vec[t] /= norm
        vectors.append(vec)

    weights = {t: 0.0 for t in vocab}
    intercept = 0.0

    for _ in range(epochs):
        grad_w = {t: 0.0 for t in vocab}
        grad_b = 0.0
        for vec, y in zip(vectors, labels):
            z = intercept + sum(val * weights[t] for t, val in vec.items())
            z = max(-30.0, min(30.0, z))
            pred = 1.0 / (1.0 + math.exp(-z))
            err = pred - y
            grad_b += err
            for t, val in vec.items():
                grad_w[t] += err * val

        intercept -= lr * (grad_b / n_docs)
        for t in vocab:
            weights[t] -= lr * ((grad_w[t] / n_docs) + l2 * weights[t])

    correct = 0
    for vec, y in zip(vectors, labels):
        z = intercept + sum(val * weights[t] for t, val in vec.items())
        pred_label = 1 if z >= 0.0 else 0
        if pred_label == y:
            correct += 1

    compact_idf = {}
    compact_weights = {}
    for t in vocab:
        if abs(weights[t]) >= 0.03:
            compact_idf[t] = round(idf[t], 4)
            compact_weights[t] = round(weights[t], 4)

    return {
        "intercept": round(intercept, 4),
        "idf": compact_idf,
        "weights": compact_weights,
        "trainingSamples": n_docs,
        "trainingAccuracy": round(correct / n_docs, 4),
    }


def main() -> None:
    offer_model = train_tfidf_logreg(OFFER_DATASET)
    cert_model = train_tfidf_logreg(CERT_DATASET)

    out_path = Path(__file__).parent / "services" / "trainedModelWeights.ts"
    ts_content = (
        "// Auto-generated by src/train_forensic_model.py\n"
        "// Trained TF-IDF (unigram + bigram) + L2-Regularized Logistic Regression weights\n\n"
        "export interface TrainedTfidfModel {\n"
        "  intercept: number;\n"
        "  idf: Record<string, number>;\n"
        "  weights: Record<string, number>;\n"
        "  trainingSamples: number;\n"
        "  trainingAccuracy: number;\n"
        "}\n\n"
        f"export const TRAINED_OFFER_MODEL: TrainedTfidfModel = {json.dumps(offer_model, indent=2)};\n\n"
        f"export const TRAINED_CERT_MODEL: TrainedTfidfModel = {json.dumps(cert_model, indent=2)};\n"
    )
    out_path.write_text(ts_content, encoding="utf-8")
    print(f"Saved trained models to {out_path}")
    print(f"Offer model: {len(offer_model['weights'])} features, accuracy={offer_model['trainingAccuracy']*100:.1f}%")
    print(f"Cert model:  {len(cert_model['weights'])} features, accuracy={cert_model['trainingAccuracy']*100:.1f}%")


if __name__ == "__main__":
    main()
