#!/usr/bin/env python3
"""Dependency-free generator for the sample handbook PDFs.

Produces one simple, multi-page-safe text PDF per handbook into ./handbooks/.
Run:  python3 generate_pdfs.py
These are placeholder documents so the Download buttons work end to end;
replace them with real FINREP handbooks later (keep the same filenames).
"""
import os

HANDBOOKS = [
    ("home-gardening.pdf", "The Complete Guide to Home Gardening", [
        "Chapter 1 - Getting Started",
        "Choosing the right spot, understanding your soil, and planning",
        "your first beds for a productive and low-maintenance garden.",
        "",
        "Chapter 2 - Seasonal Planting",
        "What to plant and when, from early spring greens to autumn roots.",
        "",
        "Chapter 3 - Watering & Feeding",
        "Simple routines that keep plants healthy without wasting water.",
        "",
        "This is placeholder sample content for the Handbooks Store demo.",
    ]),
    ("personal-finance.pdf", "Beginner's Handbook to Personal Finance", [
        "Chapter 1 - Budgeting Basics",
        "Build a budget that fits real life and actually sticks.",
        "",
        "Chapter 2 - Saving & Emergency Funds",
        "How much to save, where to keep it, and how to stay consistent.",
        "",
        "Chapter 3 - Understanding Debt",
        "Good debt, bad debt, and strategies to pay it down faster.",
        "",
        "This is placeholder sample content for the Handbooks Store demo.",
    ]),
    ("remote-work.pdf", "The Remote Work Playbook", [
        "Chapter 1 - Setting Up Your Space",
        "Ergonomics, tools, and habits for focused work from anywhere.",
        "",
        "Chapter 2 - Communication",
        "Async vs. sync, writing clearly, and running good meetings.",
        "",
        "Chapter 3 - Work-Life Balance",
        "Boundaries and routines that prevent burnout.",
        "",
        "This is placeholder sample content for the Handbooks Store demo.",
    ]),
    ("home-cooking.pdf", "Essential Home Cooking Techniques", [
        "Chapter 1 - Knife Skills",
        "Safe, efficient cutting for faster, more even cooking.",
        "",
        "Chapter 2 - Building Flavor",
        "Salt, fat, acid, and heat: the foundations of good food.",
        "",
        "Chapter 3 - Weeknight Meals",
        "Fast, reliable dishes with everyday ingredients.",
        "",
        "This is placeholder sample content for the Handbooks Store demo.",
    ]),
    ("photography.pdf", "Digital Photography Fundamentals", [
        "Chapter 1 - Exposure",
        "Aperture, shutter speed, and ISO explained simply.",
        "",
        "Chapter 2 - Composition",
        "Framing, light, and the rules worth breaking.",
        "",
        "Chapter 3 - Editing",
        "A clean workflow from import to export.",
        "",
        "This is placeholder sample content for the Handbooks Store demo.",
    ]),
    ("mindfulness.pdf", "The Mindfulness & Wellness Handbook", [
        "Chapter 1 - Daily Practice",
        "Short, sustainable habits for a calmer mind.",
        "",
        "Chapter 2 - Managing Stress",
        "Practical techniques you can use anywhere.",
        "",
        "Chapter 3 - Sleep & Recovery",
        "Building routines that actually restore you.",
        "",
        "This is placeholder sample content for the Handbooks Store demo.",
    ]),
    ("web-development.pdf", "Web Development Starter Guide", [
        "Chapter 1 - HTML & CSS",
        "Structure and style: the building blocks of every website.",
        "",
        "Chapter 2 - JavaScript",
        "Adding behavior and interactivity to your pages.",
        "",
        "Chapter 3 - Going Live",
        "Hosting, domains, and deploying your first site.",
        "",
        "This is placeholder sample content for the Handbooks Store demo.",
    ]),
    ("small-business-marketing.pdf", "Small Business Marketing Handbook", [
        "Chapter 1 - Knowing Your Customer",
        "Finding and understanding the people you serve.",
        "",
        "Chapter 2 - Channels That Work",
        "Choosing where to spend limited time and budget.",
        "",
        "Chapter 3 - Measuring Results",
        "Simple metrics that tell you what's working.",
        "",
        "This is placeholder sample content for the Handbooks Store demo.",
    ]),
]


def esc(s):
    return s.replace("\\", r"\\").replace("(", r"\(").replace(")", r"\)")


def build_pdf(title, lines):
    # Content stream: title + body lines, top-down.
    parts = ["BT", "/F1 20 Tf", "72 720 Td", f"({esc(title)}) Tj", "/F1 12 Tf"]
    parts.append("0 -36 Td")
    for ln in lines:
        parts.append(f"({esc(ln)}) Tj")
        parts.append("0 -18 Td")
    parts.append("ET")
    stream = "\n".join(parts)

    objs = []
    objs.append("<< /Type /Catalog /Pages 2 0 R >>")
    objs.append("<< /Type /Pages /Kids [3 0 R] /Count 1 >>")
    objs.append(
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] "
        "/Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>"
    )
    objs.append(f"<< /Length {len(stream)} >>\nstream\n{stream}\nendstream")
    objs.append("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>")

    out = "%PDF-1.4\n"
    offsets = []
    for i, body in enumerate(objs, start=1):
        offsets.append(len(out.encode("latin-1")))
        out += f"{i} 0 obj\n{body}\nendobj\n"
    xref_pos = len(out.encode("latin-1"))
    out += f"xref\n0 {len(objs)+1}\n0000000000 65535 f \n"
    for off in offsets:
        out += f"{off:010d} 00000 n \n"
    out += (
        f"trailer\n<< /Size {len(objs)+1} /Root 1 0 R >>\n"
        f"startxref\n{xref_pos}\n%%EOF"
    )
    return out.encode("latin-1")


def main():
    here = os.path.dirname(os.path.abspath(__file__))
    out_dir = os.path.join(here, "handbooks")
    os.makedirs(out_dir, exist_ok=True)
    for filename, title, lines in HANDBOOKS:
        path = os.path.join(out_dir, filename)
        with open(path, "wb") as f:
            f.write(build_pdf(title, lines))
        print(f"wrote {path}")
    print(f"\nDone: {len(HANDBOOKS)} handbook PDFs generated.")


if __name__ == "__main__":
    main()
