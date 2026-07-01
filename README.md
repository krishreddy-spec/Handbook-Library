# Handbooks Store

A fast, static catalog for browsing and downloading handbooks. No build tools, no
frameworks — just HTML, CSS, and vanilla JavaScript. Built to run locally now and
deploy (or fold into the FINREP site) later.

## Features

- Responsive catalog grid with generated cover art per handbook
- Live search (title, author, category, description)
- Category filter chips
- One-click **Download** and in-browser **Read** for every handbook
- Zero dependencies; works from any static host

## Project structure

```
handbooks-store/
├── index.html          # Page markup
├── styles.css          # All styles
├── script.js           # Search, filter, and rendering
├── data/
│   └── handbooks.js     # Catalog data — edit this to add/remove handbooks
├── handbooks/          # The downloadable PDF files
├── assets/             # Logo + favicon
└── generate_pdfs.py    # Regenerates the sample PDFs (dependency-free)
```

## Run locally

Because the catalog data loads via a script tag, you can simply open
`index.html` in a browser. For behavior identical to production (correct paths,
downloads), serve it over HTTP:

```bash
cd handbooks-store
python3 -m http.server 8000
# then open http://localhost:8000
```

## Add or edit a handbook

1. Put the PDF in `handbooks/` (e.g. `handbooks/my-guide.pdf`).
2. Add an entry to `data/handbooks.js`:

   ```js
   {
     id: "my-guide",
     title: "My Guide",
     author: "Author Name",
     category: "Finance",
     pages: 100,
     year: 2026,
     cover: "cover-2",           // cover-1 .. cover-8
     description: "Short summary shown on the card.",
     file: "handbooks/my-guide.pdf",
   }
   ```

The sample PDFs are placeholders. Replace them with real content (keep the same
filenames) or regenerate with `python3 generate_pdfs.py`.

## Big 4 Handbook Library (`library.html`) — CSV / PDF pipeline

The finrep-styled library reads its catalog from **`data/big4-handbooks.csv`**
(the single source of truth). There are three ways to manage it:

### A. Edit the CSV → refresh (fastest for local preview)

Open `data/big4-handbooks.csv` in a spreadsheet or editor. Columns:

```
id, firm, title, topic, year, description, anim, video, file
```

- `firm` — `KPMG | Deloitte | PwC | EY` (drives the brand-chip color)
- `anim` — `anim-1` … `anim-6` (animated cover style)
- `video` — optional path to a licensed `.mp4` (replaces the animated cover)
- `file` — path to the PDF; leave **blank** to auto-generate a placeholder

While the site is served over HTTP (`python3 -m http.server 8000`), it loads the
CSV live — so edit the CSV, **refresh the browser**, and changes appear. (Opened
via `file://`, it falls back to the generated `data/big4-handbooks.js`.)

### B. Drop a PDF → run build (no CSV editing)

1. Drop a PDF into `handbooks/`, named with a **firm prefix**, e.g.
   `handbooks/kpmg-share-based-payments.pdf`.
2. Run:

   ```bash
   python3 build.py
   ```

`build.py` scans `handbooks/`, auto-registers any new firm-prefixed PDF (deriving
the firm from the prefix and a title from the filename), appends it to the CSV,
and regenerates the data. Refine the title/topic/description in the CSV afterward
if you like. (Only `kpmg-`, `deloitte-`, `pwc-`, `ey-` files are picked up, so the
main store's PDFs are never swept in.)

### C. Run the build step (bakes everything, deploy-ready)

```bash
python3 build.py
```

This reads every CSV, generates a placeholder PDF for any row with a blank
`file`, writes the static `data/*.js`, and normalizes the CSV. Run it before
deploying so the site works without the live-CSV fetch.

**Which do I use?** Edit the CSV for quick local changes (A). Drop PDFs when you
just have files and want them listed (B). Always run `python3 build.py` before
committing/deploying (C).

## Deploy

It's a static site, so any of these work with no configuration:

- **Netlify / Vercel / Cloudflare Pages** — drag-and-drop the folder or connect a repo
- **GitHub Pages** — push the folder and enable Pages
- **Into finrep.ai** — copy the files under a path like `/handbooks` and link to it;
  all asset paths are relative, so it works from a subfolder

## License

Sample content is placeholder material for demonstration.
