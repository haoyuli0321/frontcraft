# Tidepool — interaction showcase

One page, nine interactions, zero noise. This example demonstrates the
frontcraft motion system on a fictional product: Tidepool, a tide-table
app for coastal walkers. Every interaction on the page is one recipe
from `patterns/motion-recipes.md`, built with the named spring presets
and the hard motion budgets — restraint, done with numbers.

## Run it

```bash
npm install
npm run dev      # local development
npm run build    # typecheck + production build
npm run preview  # serve the production build
```

## What is on the page

- **Hero (L1 asymmetric grid)** — one claim, one primary call to action,
  and the page's single hero effect: an SVG tide curve for the selected
  station with a "now" marker placed from a value computed from the demo
  dataset, plus a count-up of the current tide height.
- **Nine interactions** — each demo is labelled with its recipe ID:
  M1 button press, M2 dialog entrance (0.15s exit), M3 list stagger
  (7 items, 0.46s total), M4 scroll reveal once, M5 shared-element
  card-to-detail (`layoutId`), M6 count-up on a real value, M7 spotlight
  card (CSS `--x`/`--y`, one surface), M8 marquee ticker (duplicated
  content, 30s loop, pause on hover and focus-within), M9 glass
  controls (one frosted card over the tide curve, a clear button, a
  tinted button, a one-word badge, a glass switch — plain CSS glass,
  `patterns/liquid-glass.md`, rule S24).
- **Motion budget** — a table that documents the page's own constraints:
  presets, durations, animated properties, and reduced-motion behaviour.
- **Footer sitemap** — real anchor links only.

## Stack

Vite + React 19 + TypeScript (strict) + Tailwind CSS v4
(`@tailwindcss/vite`, `@import "tailwindcss"`). Motion comes from
`motion/react`; interactive components are vendored shadcn-style
components on Radix Primitives (`radix-ui`).

## Tokens and motion

- `src/index.css` — Tailwind v4 OKLCH tokens (`:root` / `.dark`,
  `@theme inline`), semantic pairs, one deep sea-teal accent.
  Type ramp 12/14/16/18/22/28/36/48, one radius family.
- `src/lib/motion.ts` — the four named spring presets (snappy 400/30,
  bouncy 300/12, smooth 200/20, gentle 120/14). Every animation imports
  from here; there are no inline spring objects in components.
- `src/data.ts` — the demo dataset. Tidepool is fictional and every
  number on the page (tide heights, times, walker counts) comes from
  this file. No real-world statistics are shown.

## Reduced motion and themes

The root wraps the app in `<MotionConfig reducedMotion="user">`, and
every moving component also branches on `useReducedMotion()` (opacity
fades kept, translation/scale zeroed, loops settled). The header has two
working toggles: a light/dark theme switch (persisted in
`localStorage`) and a "Reduce motion" demo override that forces reduced
motion on or off so the behaviour can be seen.

## Self-check

`CHECKS.md` records the self-check results (checks 1–7 and 9) with the
computed contrast ratios for both themes.
