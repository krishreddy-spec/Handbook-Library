#!/usr/bin/env python3
"""Generate placeholder PDFs for the Big 4 Handbook Library.

Reuses the dependency-free PDF builder from generate_pdfs.py. Writes one PDF per
handbook id into ./handbooks/. Replace these with real licensed handbooks later
(keep the same filenames), or regenerate with:  python3 big4_pdfs.py
"""
import os
from generate_pdfs import build_pdf

# (id, firm, title, topic)
ITEMS = [
    ("kpmg-revenue", "KPMG", "Handbook: Revenue Recognition", "ASC 606"),
    ("kpmg-leases", "KPMG", "Handbook: Leases", "ASC 842"),
    ("kpmg-fsp", "KPMG", "Handbook: Financial Statement Presentation", "Presentation"),
    ("deloitte-revenue", "Deloitte", "Roadmap: Revenue Recognition", "ASC 606"),
    ("deloitte-sec-comments", "Deloitte", "Roadmap: SEC Comment Letter Considerations", "SEC Reporting"),
    ("deloitte-nongaap", "Deloitte", "Roadmap: Non-GAAP Financial Measures", "SEC Reporting"),
    ("pwc-revenue", "PwC", "Revenue from Contracts with Customers Guide", "ASC 606"),
    ("pwc-leases", "PwC", "Leases Guide", "ASC 842"),
    ("pwc-sec-reporting", "PwC", "SEC Reporting Guide", "SEC Reporting"),
    ("ey-revenue", "EY", "Financial Reporting Developments: Revenue", "ASC 606"),
    ("ey-leases", "EY", "FRD: Lease Accounting", "ASC 842"),
    ("ey-income-taxes", "EY", "FRD: Income Taxes", "ASC 740"),
]


def main():
    here = os.path.dirname(os.path.abspath(__file__))
    out_dir = os.path.join(here, "handbooks")
    os.makedirs(out_dir, exist_ok=True)
    for hid, firm, title, topic in ITEMS:
        lines = [
            "Source: " + firm + "  |  Topic: " + topic,
            "",
            "Overview",
            "A concise reference for " + topic + " as covered in this handbook,",
            "prepared for filing-readiness benchmarking against peer registrants.",
            "",
            "Contents",
            "1. Scope and key definitions",
            "2. Recognition and measurement",
            "3. Presentation and disclosure",
            "4. SEC reporting considerations",
            "",
            "This is a placeholder document for the finrep Handbook Library demo.",
            "Replace it with the licensed handbook, keeping the same filename.",
        ]
        path = os.path.join(out_dir, hid + ".pdf")
        with open(path, "wb") as f:
            f.write(build_pdf(title, lines))
        print("wrote", path)
    print("\nDone:", len(ITEMS), "Big 4 handbook PDFs generated.")


if __name__ == "__main__":
    main()
