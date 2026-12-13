# Fieldnotes — editorial landing page

An editorial product landing page for **Fieldnotes**, a print-first field
notebook system for trail surveyors: waterproof paper notebooks plus a
companion app that turns handwritten transect notes into clean survey maps.

This is one of the nine examples in frontcraft. It follows the landing-page
skill: two-pass plan (`PLAN.md`), tokens first, one hero moment, proof
from the product itself, features that are not a card grid, and a sitemap
footer. Self-check results live in `CHECKS.md`.

## Run

```bash
npm install
npm run build
npm run preview
```

## Design

- **Stack:** Vite + React 19 + TypeScript (strict) + Tailwind CSS v4.
- **Colour system:** (b) shadcn semantic pairs, OKLCH, light theme only.
  The page reproduces the notebook's paper surface, so a dark theme
  would misrepresent the product — the reason is recorded in
  `src/index.css`.
- **Palette:** warm paper, ink text, one deep forest-green accent.
  Every text/background pair is computed in `CHECKS.md` (WCAG AA).
- **Type:** Fraunces (display, ≥ 28px and the wordmark), system-ui
  (body 12–18px), IBM Plex Mono (map labels and data). Ramp
  12/14/16/18/22/28/36/48/60/72.
- **Hero moment:** the open notebook — a transect map page drawn as
  inline SVG (contour lines, five stations, trail, scale bar, north
  arrow). No stock photo, no gradient.
- **Motion:** one orchestrated hero entrance (opacity 0→1, y 16→0,
  0.4s, stagger 0.06s, total ≤ 0.5s, smooth preset) and button press
  feedback only (snappy preset, scale 0.97).
  `<MotionConfig reducedMotion="user">` at the root.
- **Primary action:** Order the starter kit → `/order`.
- **Section grounds (S29):** mist on `#features`, arcs on `#order` —
  the demo for `patterns/section-grounds.md`. Two grounds, each once,
  an allowed pair; the wash hues are light tints of the forest accent
  in `src/index.css`. Contrast on the ground result is in
  `CHECKS.md` §10.

## Structure

- `src/index.css` — the token file (Tailwind v4, `@theme inline`).
- `src/lib/utils.ts` — `cn()`.
- `src/lib/motion.ts` — named spring presets and hero variants.
- `src/components/ui/button.tsx` — vendored shadcn-style Button
  (cva + cn + asChild, Radix Slot).
- `src/components/TransectMap.tsx` — the SVG transect-map visual.
- `src/App.tsx` — header, hero, proof, features, comparison table,
  order, footer.
- `PLAN.md` — the two-pass plan, including what changed in pass 2.
- `CHECKS.md` — self-check results (checks 1–7 and 9).
