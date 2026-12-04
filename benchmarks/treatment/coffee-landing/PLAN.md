# Northwind Coffee — landing page plan

## Pass 1 (first draft)

- Subject: a coffee subscription service.
- Audience: people who brew coffee at home every morning.
- Primary action: "Start your subscription" → subscribe dialog.
- Hero moment: a big centred headline over a gradient, with a stock
  photo of a latte and three feature cards below.
- Palette: default neutral tokens, one blue accent.
- Sections: hero, features (3-column card grid), testimonials with
  invented names, a stats row (10,000+ subscribers), pricing cards,
  footer.

## Pass 2 (review against the brief — what changed and why)

- **Hero moment changed.** The pass-1 hero was the generic centred
  headline + gradient + stock photo (anti-slop S01, S08). Replaced with
  the one thing only this product can show: a coffee bag carrying its
  roast label, drawn as inline SVG on the cream surface (patterns L1,
  editorial hero). No stock photo, no gradient, no blob.
- **Layout changed.** Pass 1 was a centred hero plus a 3-column card
  grid (S03, S15). Replaced with the L1 asymmetric 12-column grid
  (copy 7 / bag visual 5), then sections that each use a different
  signature: a numbered 3-step list (how a bag reaches you), a
  comparison table (this month's coffees), a two-column split with a
  definition list (roast and grind), a comparison table with a billing
  Tabs toggle (plans), a definition-list FAQ, and a sitemap footer
  (L8). Zero card grids on the page. No section repeats the previous
  section's structure.
- **Palette changed.** Pass 1 used default neutrals with a blue accent —
  a default with no decision (S09). Replaced with a coffee system chosen
  for the subject: warm cream background, espresso-brown ink, one deep
  roast-brown accent (the colour of a medium roast). Colour system (b),
  shadcn semantic pairs, light theme only — see `src/index.css` for the
  recorded reason (the page reproduces the roastery's paper bag and
  cream packaging; a dark theme would misrepresent the product).
- **Proof changed.** Pass 1 invented testimonials and a "10,000+
  subscribers" stats row (S07, S20). Deleted. Proof is the product
  itself: the bag in the hero, the 3-step roast-to-door list, and the
  coffees table with real product specifications. Every number on the
  page is the fictional product's own specification (bag weight, prices,
  roast dates), labelled as demo data in the footer.
- **Copy changed.** Pass 1 had generic claims ("premium taste, delivered
  fresh"). Every line now names a concrete product fact: origin,
  altitude, roast level, tasting notes, bag weight, shipment price.
  The word "premium" from the brief is earned by specifics (small
  batches, roast date printed on every bag, whole-bean or ground to
  order), not claimed in the abstract.

## The one hero moment

The coffee bag: a 250 g bag with a folded top, a roast label naming the
coffee, its origin and roast date, and a small tasting-note strip —
drawn in SVG in the hero's right column, captioned with what it is.
Everything after the hero steps down to 16–18px body type.

## Layout sketch (one line per section)

- Header: wordmark left, anchor nav, one small Start button.
- Hero (L1): 12-col grid, copy 7 / bag visual 5, 48px display.
- How it works: numbered 3-step list (roast → ship → brew).
- This month's coffees: comparison table (coffee, origin, roast,
  tasting notes, price).
- Roast and grind: split — text left, roast-level definition list right.
- Plans: comparison table with Monthly / Every two weeks Tabs toggle,
  one highlighted column.
- FAQ: definition list, 4 questions.
- Order: one line + primary CTA (opens the subscribe dialog) + text link.
- Footer (L8): brand + Shop / Company / Help columns, in-page anchors.

## Tokens (named values, not invented hex)

- Cream `--background` oklch(0.98 0.01 80), espresso ink `--foreground`
  oklch(0.25 0.02 60), card oklch(0.99 0.008 80), muted
  oklch(0.95 0.01 80), muted text oklch(0.45 0.015 60).
- Primary roast brown oklch(0.35 0.08 50), on-primary oklch(0.985 0 0).
- Border oklch(0.65 0.01 80) — darkened until it computes to 3.05:1
  against the cream background. Input border the same value.
- Type: Fraunces (display ≥ 28px), system-ui (body 12–18px),
  IBM Plex Mono (data/labels). Ramp 12/14/16/18/22/28/36/48.
- Radius: one family from `--radius: 0.5rem`. Elevation: none resting,
  `shadow-sm` only on the active tab state, `shadow-lg` overlays only.
- Motion: one hero entrance (M3, 5 items, stagger 0.06s, last starts
  0.34s), one scroll reveal (M4) on the How-it-works section, button
  press feedback (M1, snappy, scale 0.97), dialog entrance (M2, smooth
  preset); `<MotionConfig reducedMotion="user">`.
