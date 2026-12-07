# Presentation deck — fixed 1920×1080 stage example

A presentation deck built with the presentation-deck skill: three
slides on a fixed 1920×1080 stage, scaled as a whole to the
viewport, with keyboard navigation, a controls overlay, speaker
notes, `?slide=` persistence, and one slide per printed page.

This is example 4 of 4 in frontcraft (W1 batch integration). It
follows the presentation-deck skill and `patterns/deck-stage.md`:
tokens first, one stage, three densities, proof from the repo
itself. Self-check results live in `CHECKS.md`.

## Run

```bash
npm install
npm run build
npm run preview
```

## Design

- **Stack:** Vite + React 19 + TypeScript (strict) + Tailwind CSS v4.
- **Colour system:** (b) shadcn semantic pairs, OKLCH, light theme only.
  The deck is a single authored surface; a dark theme would be a
  second deck, not a theme of this one — the reason is recorded in
  `src/index.css`.
- **Palette:** Swiss Modern, adapted — white canvas, near-black ink,
  one red signal (`#ff3300`, 3.67:1 on white) used for large display
  words and rules only, never body or small text. Every
  text/background pair is computed in `CHECKS.md` (WCAG AA).
- **Type:** Archivo (display, 56–96 px at stage size), system-ui
  (body 28 px at stage size), IBM Plex Mono (chrome and data).
  Stage scale: display 96, title 64, body 28, small 20 — authored
  stage pixels, not the page ramp (see the skill §2.1).
- **Slides:** 1 title, speaker-led (one idea); 2 table,
  reading-first (the stage contract in numbers, every number
  sourced on the slide); 3 close (three numbered takeaways).
- **Motion:** slide entrances only (`.reveal`, 0.6 s, stagger
  0.1–0.4 s) plus the controls overlay fade (0.26 s). The 0.6 s
  entrance is the deliberate deck exception recorded in `CHECKS.md`
  check 6. `<MotionConfig reducedMotion="user">` at the root; the
  reduced-motion floor settles every entrance instantly.
- **Navigation:** Arrow keys, Space, PageUp/PageDown, Home/End,
  digits 1–3 to jump, R to reset; `?slide=` persists across reload;
  print yields one slide per page.

## Structure

- `src/index.css` — the token file (Tailwind v4, `@theme inline`)
  plus the stage CSS (stage, switching, entrances, print, reduced
  motion).
- `src/lib/motion.ts` — named spring presets and the overlay
  variants.
- `src/data.ts` — the shared `Intl.NumberFormat` formatter, the
  speaker notes, and the deck facts (every number on the slides is
  a repo fact).
- `src/components/DeckStage.tsx` — the stage controller (scale,
  keyboard, overlay, notes broadcast, `slidechange` event,
  `?slide=`, `noscale`).
- `src/components/Slides.tsx` — the three slides.
- `src/App.tsx` — composition plus the speaker-notes JSON.
- `PLAN.md` — the two-pass plan, including what changed in pass 2.
- `CHECKS.md` — self-check results (checks 1–11).
