# Dune & Tide — cinematic-hero example

A page for **Dune & Tide**, a fictional small inn on the north
shore, built to demonstrate the cinematic-hero pattern
(`patterns/cinematic-hero.md`): the Hero's motion is a procedural
canvas seascape — flat bands, a low sun, three wave lines — with a
still twin, a pause control, and a reduced-motion still. No video
file, no audio track. The copy sits on a solid token surface beside
the motion, so its contrast is the normal token pair, computed once.

Self-check results live in `CHECKS.md`.

## Run

```bash
npm install
npm run build
npm run preview
```

## Design

- **Stack:** Vite + React 19 + TypeScript (strict) + Tailwind CSS v4.
- **Colour system:** (b) shadcn semantic pairs, OKLCH, light theme only.
  The page reproduces a printed seaside guide — paper and ink — so a
  dark theme would misrepresent the sheet; the reason is recorded in
  `src/index.css`. Tokens are copied verbatim from the
  scroll-narrative example, so the computed contrast ratios in its
  `CHECKS.md` transfer.
- **Palette:** warm paper, ink text, one deep forest-green accent.
  The seascape colours live in the token file as `--sea-*` custom
  properties and are read by the canvas with `getComputedStyle` —
  never as literals in a `.tsx` file.
- **Type:** Gambetta (display, ≥ 28px), General Sans (body 12–18px),
  JetBrains Mono (data/labels). Ramp 12/14/16/18/22/28/36/48/64.
  Same eleven faces as the type-specimen example, one Fontshare
  stylesheet link (`index.html`).
- **Hero moment:** the canvas seascape itself — the page's single Hero
  effect under the D6 budget. No orchestrated entrance on the copy;
  button press feedback only. `<MotionConfig reducedMotion="user">`
  at the root.
- **Primary action:** Book a room → `/book`.
- **Still rule:** under `prefers-reduced-motion` the canvas renders
  one still frame (frame 0) and no loop runs; the pause and still
  controls are not rendered. The pause control is a 32px solid disc,
  12px from the bottom-right of the media, inside a 44px tap target.
  The still twin is the same canvas at t = 0, shown by the "Show the
  still frame" control.

## Structure

- `src/index.css` — the token file (Tailwind v4, `@theme inline`),
  including the `--sea-*` canvas palette.
- `src/App.tsx` — the inn page: split hero with `SeascapeCanvas`
  (rAF loop, still twin, pause control), rooms table, visit split,
  close.
- `index.html` — the Fontshare stylesheet link (eleven faces, three
  families, `display=swap`).
