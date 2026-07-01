#!/usr/bin/env python3
"""Generate firm-branded handbook cover SVGs (one per row in the Big 4 CSV).

Each cover uses the firm's colour combination (KPMG blue, Deloitte green,
PwC orange/red, EY yellow-on-charcoal). Writes assets/covers/<id>.svg and sets
the `cover_image` column in data/big4-handbooks.csv.

Run:  python3 gen_covers.py   (then: python3 build.py)

These are original, firm-styled homages — not copies of the firms' actual
trademarked covers. Swap in licensed artwork any time via the cover_image column.
"""
import csv
import os

HERE = os.path.dirname(os.path.abspath(__file__))

STYLES = {
    "KPMG": dict(bg="#ffffff", ink="#0b1533", sub="#5b6472", kicker="#8a8f98",
                 brand="#00338d", accent="#00a3a1", series="Financial reporting",
                 word="HANDBOOK", wm="kpmg",
                 shapes=["#00338d", "#005eb8", "#0091da", "#00a3a1", "#483698"]),
    "Deloitte": dict(bg="#ffffff", ink="#101010", sub="#5b5b5b", kicker="#7a7a7a",
                     brand="#000000", accent="#86bc25", series="Roadmap series",
                     word="ROADMAP", wm="deloitte",
                     shapes=["#86bc25", "#43b02a", "#009a44", "#00a3a1", "#0076a8"]),
    "PwC": dict(bg="#ffffff", ink="#2d2d2d", sub="#6b6b6b", kicker="#9a9a9a",
                brand="#2d2d2d", accent="#d04a02", series="Accounting & reporting",
                word="GUIDE", wm="pwc",
                shapes=["#ffb600", "#eb8c00", "#e0301e", "#d04a02", "#a32020"]),
    "EY": dict(bg="#2e2e38", ink="#ffffff", sub="#b8b8c0", kicker="#9a9aa6",
               brand="#ffe600", accent="#ffe600", series="Financial reporting developments",
               word="FRD", wm="ey",
               shapes=["#ffe600", "#f4d800", "#d9bf00", "#ffef7a", "#bfa900"]),
}

PREFIXES = ["Handbook:", "Roadmap:", "FRD:", "Financial Reporting Developments:"]


def kicker_word(firm, title):
    tl = title.lower()
    for key, word in [
        ("roadmap", "ROADMAP"), ("handbook", "HANDBOOK"), ("guide", "GUIDE"),
        ("to the point", "TO THE POINT"), ("week in review", "WEEK IN REVIEW"),
        ("brief", "BRIEFS"), ("hot topic", "HOT TOPIC"),
    ]:
        if key in tl:
            return word
    return STYLES.get(firm, STYLES["KPMG"])["word"]


def esc(s):
    return (s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;"))


def short_title(title):
    t = title.strip()
    for p in PREFIXES:
        if t.lower().startswith(p.lower()):
            t = t[len(p):].strip()
            break
    if t.lower().endswith(" guide"):
        t = t[:-6].strip()
    return t


def wrap(text, maxchars):
    words = text.split()
    lines, cur = [], ""
    for w in words:
        cand = (cur + " " + w).strip()
        if len(cand) <= maxchars or not cur:
            cur = cand
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines[:3]


def wordmark(st):
    wm = st["wm"]
    b = st["brand"]
    if wm == "kpmg":
        return f'<text x="30" y="66" font-family="Arial, sans-serif" font-size="34" font-weight="700" fill="{b}">KPMG</text>'
    if wm == "ey":
        return (
            f'<text x="30" y="70" font-family="Arial, sans-serif" font-size="42" font-weight="800" fill="{b}">EY</text>'
            f'<polygon points="96,36 120,30 112,64 90,66" fill="{b}" opacity="0.9"/>'
            f'<polygon points="120,32 140,28 132,58 114,60" fill="{b}" opacity="0.65"/>'
        )
    if wm == "deloitte":
        return (
            f'<text x="30" y="60" font-family="Arial, sans-serif" font-size="30" font-weight="700" fill="{b}">Deloitte</text>'
            f'<circle cx="158" cy="53" r="5" fill="{st["accent"]}"/>'
        )
    # pwc
    sq = ""
    cols = ["#ffb600", "#eb8c00", "#e0301e", "#d04a02"]
    for i, c in enumerate(cols):
        sq += f'<rect x="{104 + i*12}" y="34" width="10" height="10" fill="{c}"/>'
    return (
        f'<text x="30" y="66" font-family="Arial, sans-serif" font-size="40" font-weight="700" fill="{b}">pwc</text>'
        + sq
    )


def shapes_svg(st):
    cols = st["shapes"]
    pos = [(236, 356), (264, 356), (292, 356), (250, 384), (278, 384)]
    op = [0.95, 0.85, 0.8, 0.78, 0.72]
    out = '<g>'
    for (x, y), c, o in zip(pos, cols, op):
        out += f'<rect x="{x}" y="{y}" width="46" height="46" fill="{c}" opacity="{o}"/>'
    return out + '</g>'


def build_cover(firm, title, topic):
    st = STYLES.get(firm, STYLES["KPMG"])
    lines = wrap(short_title(title), 15)
    maxlen = max((len(l) for l in lines), default=0)
    tf = 37 if maxlen <= 12 else (31 if maxlen <= 16 else 26)
    lh = tf + 8
    start_y = 200
    title_svg = ""
    for i, ln in enumerate(lines):
        title_svg += (
            f'<text x="30" y="{start_y + i*lh}" font-family="Georgia, serif" '
            f'font-size="{tf}" fill="{st["ink"]}">{esc(ln)}</text>'
        )
    accent_y = start_y + (len(lines) - 1) * lh + 26
    sub1_y = accent_y + 34
    sub2_y = sub1_y + 22
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 440" width="340" height="440" role="img" aria-label="{esc(firm)} {esc(title)} cover">
  <defs><clipPath id="c"><rect width="340" height="440" rx="8"/></clipPath></defs>
  <g clip-path="url(#c)">
    <rect width="340" height="440" fill="{st["bg"]}"/>
    <rect x="0" y="0" width="340" height="8" fill="{st["brand"]}"/>
    {wordmark(st)}
    <text x="31" y="150" font-family="Arial, sans-serif" font-size="13" font-weight="700" letter-spacing="3" fill="{st["kicker"]}">{esc(kicker_word(firm, title))}</text>
    {title_svg}
    <rect x="31" y="{accent_y}" width="58" height="4" fill="{st["accent"]}"/>
    <text x="31" y="{sub1_y}" font-family="Arial, sans-serif" font-size="14" fill="{st["sub"]}">{esc(st["series"])}</text>
    <text x="31" y="{sub2_y}" font-family="Arial, sans-serif" font-size="14" fill="{st["sub"]}">{esc(topic)}</text>
    <text x="31" y="416" font-family="Arial, sans-serif" font-size="12" letter-spacing="1" fill="{st["kicker"]}">2026 EDITION</text>
    {shapes_svg(st)}
  </g>
</svg>
'''


def main():
    csv_path = os.path.join(HERE, "data", "big4-handbooks.csv")
    with open(csv_path, newline="", encoding="utf-8-sig") as f:
        reader = csv.DictReader(f)
        fieldnames = reader.fieldnames
        rows = [dict(r) for r in reader]
    if "cover_image" not in fieldnames:
        fieldnames = fieldnames + ["cover_image"]
    out_dir = os.path.join(HERE, "assets", "covers")
    os.makedirs(out_dir, exist_ok=True)
    n = 0
    for row in rows:
        hid = row["id"].strip()
        if not hid:
            continue
        svg = build_cover(row.get("firm", ""), row.get("title", ""), row.get("topic", ""))
        with open(os.path.join(out_dir, hid + ".svg"), "w", encoding="utf-8") as f:
            f.write(svg)
        row["cover_image"] = "assets/covers/" + hid + ".svg"
        n += 1
    with open(csv_path, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=fieldnames)
        w.writeheader()
        w.writerows(rows)
    print(f"generated {n} firm-branded covers into assets/covers/ and set cover_image")


if __name__ == "__main__":
    main()
