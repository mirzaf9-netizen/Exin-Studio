# Source images

This folder holds original Figma exports. Claude uses them to build case study pages. These are **source files**, not the files the site serves — the production images live in `/images/work/`, optimized as WebP.

## How to upload

1. In Figma, select the frame you want to send → right-click → **Export** → **PNG @ 2x** → Export.
2. Open the matching project folder on GitHub (e.g. `source-images/octafast/`).
3. Click **Add file** → **Upload files**.
4. Drag in all your PNG exports for that project (any filenames are fine — Figma's defaults work).
5. Commit with a message like `Octafast source exports`.

That's it. No renaming needed. Claude reads each image to see what it is and routes it into the right chapter of the case study.

## One folder per project

- `octafast/` — Octafast Fun Delivery brand identity
- `two-one-o/` — Two One O Skin Science brand + packaging
- `globally-united/` — Globally United
- `sydney-airport/` — Sydney Airport 100 Years Annual Report
- `niti-aayog/` — Niti Aayog
- `wharton/` — Wharton School of Marketing session deck
- `dmi/` — Digital Marketing Institute (6 placeholders — replace with full export)
- `wwf-earth-hour/` — WWF India Earth Hour campaign posters
- `sabio/` — SABIO Group trade-show branded environment

## What's useful per project

Brand identity work (Octafast, Two One O): logo construction, colour palette, typography, brand pattern, as many application mockups as you have (packaging, uniforms, signage, UI, billboards).

Editorial work (Sydney Airport): cover, strong interior spreads (narrative, financial, photography-led), typography system.

Presentation work (DMI, Whelton): cover, 3–5 strong interior slides, a device or floating-screens mockup if you have one.

Campaign work (WWF Earth Hour): mockup, flat poster artwork, any variants or applications.

Exhibition work (SABIO): booth mockup, flat banner, roll-up design, leave-behind materials.

Rough rule: more is better. Claude will pick what works for each chapter and skip the rest.
