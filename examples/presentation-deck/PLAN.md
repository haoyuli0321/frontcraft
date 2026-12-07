# Presentation deck — fixed-stage example plan

## Pass 1 (first draft)

- Subject: a deck about the deck itself — the fixed-stage contract,
  in three slides.
- Audience: a reader opening the frontcraft repo who wants to see
  what a deck built with the presentation-deck skill looks like.
- Structure: title slide, numbers slide, close. One idea per slide,
  three densities across the deck.
- Palette: default neutral tokens, one blue accent.
- Motion: the standard page entrance (opacity 0→1, y 16→0, 0.4 s,
  stagger 0.06 s).

## Pass 2 (review against the brief — what changed and why)

- **Palette changed.** Pass 1 used default neutrals with a blue
  accent — a default with no decision (S09). Replaced with Swiss
  Modern, adapted for a deck: white canvas, near-black ink, one red
  signal (`#ff3300`) for large display words and 4 px rules only.
  The red computes to 3.67:1 on white, so it is large-text and
  non-text only — never body or small text. The border token was
  darkened from the starter `oklch(0.922 0 0)` (1.26:1, invisible
  rules) to `oklch(0.65 0 0)` (3.23:1, non-text pass).
- **Type changed.** Pass 1 used the page type ramp. A deck stage is
  authored in stage pixels, so the slide type scale is display 96,
  title 64, body 28, small 20 (skill §2.1), defined as plain CSS
  classes in `src/index.css` — not as Tailwind arbitrary values, so
  check 7 stays at 0.
- **Motion changed.** Pass 1 used the page entrance budget (0.4 s,
  stagger 0.06 s). Slide entrances are deck motion (skill §10):
  `.reveal` 0.6 s with stagger delays 0.1–0.4 s, recorded in
  `CHECKS.md` check 6 as the deliberate deck exception, with the
  reduced-motion floor settling every entrance instantly.
- **Proof changed.** Pass 1 had no sourced numbers. Every number on
  the slides is now a frontcraft repo fact (28 anti-slop rules,
  12 safe deck presets, 6 scenario skills, 3 slides), stated with
  its source on slide 2 (S07). The "1920 × 1080" stage size is a
  dimension identifier, not a formatted count — the same precedent
  as "A5 148 × 210 mm" in the editorial example.
- **Controller changed.** Pass 1 had buttons only. The controller
  now implements the full `patterns/deck-stage.md` §6 contract:
  keyboard (arrows, Space, PageUp/PageDown, Home/End, digits, R),
  bottom-centred overlay fading after 1800 ms idle, speaker-notes
  JSON with `postMessage({ slideIndexChanged: N })`, a `slidechange`
  CustomEvent, `?slide=` persistence, `noscale` capture mode, and
  print at one slide per page.

## The one hero moment

The title slide: "One stage. Every slide the same size." — 96 px
display type, one red word, one sentence of subtitle. Everything
after it steps down to 64 px titles and 28 px body.

## Layout sketch (one line per slide)

- Slide 1 (speaker-led): kicker, 96 px display headline, one
  28 px subtitle, date line, page number.
- Slide 2 (reading-first): kicker, 64 px title, 4 px red rule,
  6-row table (property / value), source caption, page number.
- Slide 3 (close): kicker, 64 px title, 4 px red rule, three
  numbered takeaways (64 px red numeral + 28 px title + 28 px
  body), one closing line, page number.

## Tokens (named values, not invented hex)

- Background `oklch(1 0 0)`, ink `--foreground` `oklch(0.145 0 0)`,
  card `oklch(1 0 0)`, muted `oklch(0.967 0.001 286.375)`, muted text
  `oklch(0.556 0 0)` (4.74:1 on white).
- Primary near-black `oklch(0.205 0 0)`, on-primary
  `oklch(0.985 0 0)` (17.18:1).
- Border `oklch(0.65 0 0)` — darkened until it computes to 3.23:1
  against white.
- Signal red `--deck-signal` `oklch(0.6463 0.2409 32.62)` (= `#ff3300`,
  3.67:1 on white) — large display words and rules only.
- Type: Archivo (display ≥ 56 px at stage size), system-ui (body
  28 px at stage size), IBM Plex Mono (chrome/data). Stage scale
  96/64/28/20.
- Radius: one family from `--radius: 0.5rem`. Elevation: none
  resting, `shadow-lg` on the controls overlay only.
- Motion: slide entrances `.reveal` 0.6 s, stagger 0.1–0.4 s,
  sequence ≤ 1.0 s; overlay fade 0.26 s;
  `<MotionConfig reducedMotion="user">`; reduced-motion floor
  0.01 ms animations / 0.2 s transitions.
