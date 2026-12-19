# ExIn Studio

Marketing website for ExIn Studio — a presentation and editorial design studio for organizations with complex, high-volume content needs.

**Live site:** [exinstudio.com](https://exinstudio.com)

## About the name

ExIn combines **Ex**trovert and **In**trovert — external forces driving internal results. The studio designs for content that speaks outward (to clients, funders, audiences) and content that drives things inward (training, alignment, internal standards).

## Structure

Plain static HTML (no build step) deployed via Vercel, connected to this GitHub repo. `vercel.json` turns on clean URLs, so `about.html` is served at `/about` and `.html` addresses redirect there.

```
index.html                       — home page (/)
work/index.html                  — work index (/work)
work/<slug>.html                 — case studies (/work/<slug>)
services/index.html              — services hub (/services)
services/presentation-design.html, report-design.html, e-learning-design.html
about.html, contact.html         — /about, /contact
404.html                         — not-found page
css/site.css, js/site.js         — shared styles and scripts
images/og/                       — 1200x630 social preview images
robots.txt, sitemap.xml          — search engine files (www.exinstudio.com)
```

## Pages

Every page is its own file with its own title, description, canonical URL, preview image and structured data. The header, menu and footer are repeated in each file, so a change to them has to be made in every page. Old `#section` links (for example `/#services`) are sent to the matching page by `js/site.js`.

## Making changes

1. Edit the page files directly (or use Claude Code locally).
2. Commit and push to this repo.
3. Vercel auto-deploys within ~30 seconds — no build step required.

## Brand assets

- Primary gradient: `#5B3CF5` → `#9B59F5` → `#C084FC`
- Font: Plus Jakarta Sans
- Logo files are vector (SVG) and scale cleanly at any size.

## Contact

hello@exinstudio.com
