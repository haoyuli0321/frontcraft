# Fieldnotes — editorial landing page plan

## Pass 1 (first draft)

- Subject: a field notebook system for trail surveyors.
- Audience: professional trail surveyors and conservation field crews.
- Primary action: "Order the starter kit" → `/order`.
- Hero moment: a big centred headline over a gradient, with a stock photo
  of a hiker and three feature cards below.
- Palette: default neutral tokens, one blue accent.
- Sections: hero, features (3-column card grid), testimonials, pricing,
  footer.

## Pass 2 (review against the brief — what changed and why)

- **Hero moment changed.** The pass-1 hero was the generic centred
  headline + gradient + stock photo (anti-slop S01, S08). Replaced with
  the one thing only this product can show: an open notebook page carrying
  a hand-drawn transect map, drawn as inline SVG on a paper surface
  (patterns L1, editorial hero). No stock photo, no gradient, no blob.
- **Layout changed.** Pass 1 was a centred hero plus a 3-column card
  grid (S03, S15). Replaced with the L1 asymmetric 12-column grid
  (copy 7 / visual 5), then sections that each use a different signature:
  full-width transect figure + numbered 3-step list (proof), alternating
  split / full-width visual / numbered list (features), a comparison
  table, and a sitemap footer (L8). No section repeats the previous
  section's structure.
- **Palette changed.** Pass 1 used default neutrals with a blue accent —
  a default with no decision (S09). Replaced with a paper system chosen
  for the subject: warm paper background, ink text, one deep forest-green
  accent (the colour of a surveyor's pencil mark and trail signage).
  Colour system (b), shadcn semantic pairs, light theme only — see
  `src/index.css` for the recorded reason (the page reproduces the
  notebook's paper; a dark theme would misrepresent the product).
- **Proof changed.** Pass 1 invented testimonials and a stats row
  (S07, S20). Deleted. Proof is the product itself: the full-width
  transect map page and the 3-step "how it works" — nothing on the page
  claims a customer, a number, or a result the product does not have.
- **Copy changed.** Pass 1 had generic claims ("built for the field").
  Every line now names a concrete product fact: paper weight, page
  count, binding, export formats, kit contents, kit price. All numbers
  are the fictional product's own specification, not claims about the
  real world.

## The one hero moment

The open notebook: a transect map page — contour lines, a transect line
with five stations, a scale bar, a north arrow — drawn in SVG on the
paper surface in the hero's right column, captioned with what it is.
Everything after the hero steps down to 16–18px body type.

## Layout sketch (one line per section)

- Header: wordmark left, anchor nav, one small Order button.
- Hero (L1): 12-col grid, copy 7 / notebook visual 5, 48/60/72px display.
- Proof: full-width transect figure + caption, then a numbered 3-step list.
- Features: (a) split — paper, text left, spec definition list right;
  (b) full-width visual — companion-app export panel with caption;
  (c) numbered list — what is in the starter kit.
- Compare: table, Fieldnotes vs generic waterproof notebooks.
- Order: one line + primary CTA ($48) + text link.
- Footer (L8): brand + Product / Resources / Company columns, anchors only.

## Tokens (named values, not invented hex)

- Paper `--background` oklch(0.975 0.008 95), ink `--foreground`
  oklch(0.24 0.015 95), card oklch(0.99 0.005 95), muted
  oklch(0.94 0.01 95), muted text oklch(0.44 0.01 95).
- Primary forest oklch(0.32 0.07 155), on-primary oklch(0.985 0 0).
- Border oklch(0.65 0.01 95) — darkened until it computes to 3.02:1
  against the paper background.
- Type: Fraunces (display ≥ 28px), system-ui (body 12–18px),
  IBM Plex Mono (data/labels). Ramp 12/14/16/18/22/28/36/48/60/72.
- Radius: one family from `--radius: 0.5rem`. Elevation: none resting,
  `shadow-sm` only on the active tab state (none used here), `shadow-lg`
  overlays only (none on this page).
- Motion: one hero entrance, opacity 0→1, y 16→0, 0.4s, stagger 0.06s,
  total ≤ 0.5s, smooth preset; `<MotionConfig reducedMotion="user">`;
  button press feedback only (snappy preset, scale 0.97).
