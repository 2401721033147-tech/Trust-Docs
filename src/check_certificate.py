"""
VeriWork - Certificate Verification & Tampering Forensics (src/check_certificate.py)
Department of Computer Applications (BCA), Madras Christian College
Authors: Swetha M (24017213318), Sai Prasad S (24017213347)
Guide: Mrs. Sathiya Priya

Pipeline:
1. Certificate Image / PDF Ingestion
2. Certificate ID Extraction via OCR & Regex
3. QR Code Detection & Decoding (OpenCV / pyzbar)
4. QR Destination URL Extraction
5. Domain Comparison (QR destination host vs. printed certificate website)
6. Date Validation (Issue date vs. Expiry date logical consistency)
7. Signatory Information Validation
8. Final Explainable Verification Assessment (GREEN / AMBER / RED)
"""

from urllib.parse import urlparse
from typing import Dict, Any, Optional


def extract_domain(url_or_host: Optional[str]) -> Optional[str]:
    if not url_or_host:
        return None
    cleaned = url_or_host.strip().lower()
    if not cleaned.startswith(("http://", "https://")):
        cleaned = "https://" + cleaned
    parsed = urlparse(cleaned)
    host = parsed.netloc or parsed.path
    return host.replace("www.", "").split("/")[0] if host else None


def verify_certificate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    printed_domain = extract_domain(payload.get("printed_website"))
    qr_domain = extract_domain(payload.get("qr_url"))

    domain_match = (
        printed_domain is not None
        and qr_domain is not None
        and (printed_domain == qr_domain or qr_domain.endswith("." + printed_domain))
    )

    return {
        "printed_domain": printed_domain or "Not detected",
        "qr_domain": qr_domain or "Not detected",
        "domain_match": domain_match,
        "disclaimer": (
            "Reading a QR code or matching a website domain does not independently "
            "establish certificate authenticity unless verified directly against the "
            "issuing organization's official registry."
        ),
    }
