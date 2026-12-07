# Northline Traverse — scroll-narrative example

A product page for **Northline Traverse**, a fictional folding trekking
pole, built to demonstrate the scroll-narrative pattern
(`patterns/scroll-narrative.md`): one pinned section whose story
advances only while the reader scrolls — six beats from packed flat to
the summit — with no video file. The scrub engine
(`src/lib/scrub.ts`) carries the pattern's fixed parameter table
(diveScroll 1.3, crossfade 0.08 for architecture A, rAF smoothing 0.18,
linger cap 0.6, the lingerEase formula), and the pinned stage is the
pattern's pinned-chapter recipe generalised from three steps to six
beats. The scene is DOM layers and CSS transforms only: a ridge, a
trail, and a pole whose sections extend as the scrub advances.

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
  The scrub stage reproduces a paper trail map and a sunlit slope, so a
  dark theme would misrepresent the scene — the reason is recorded in
  `src/index.css`. Tokens are copied verbatim from the editorial-landing
  example, so the computed contrast ratios in `CHECKS.md` transfer.
- **Palette:** warm paper, ink text, one deep forest-green accent.
- **Type:** Fraunces (display, ≥ 28px and the wordmark), system-ui
  (body 12–18px), IBM Plex Mono (data/labels). Ramp
  12/14/16/18/22/28/36/48/60/72.
- **Hero moment:** the scrub narrative itself — the page's single Hero
  effect under the D6 budget. One orchestrated load entrance (hero
  copy only) and button press feedback only (snappy preset, scale 0.97).
  `<MotionConfig reducedMotion="user">` at the root.
- **Primary action:** Order the Traverse → `/order`.
- **Still rule:** under `prefers-reduced-motion` the scrub never runs
  and no video is loaded (there is none to load): the section renders
  as a stacked list with the scene shown once in its finished state.

## Structure

- `src/index.css` — the token file (Tailwind v4, `@theme inline`).
- `src/lib/utils.ts` — `cn()`.
- `src/lib/motion.ts` — named spring presets and hero variants.
- `src/lib/scrub.ts` — the scrub engine: fixed parameters, lingerEase,
  beat slicing, camera interpolation, track height.
- `src/data.ts` — the six beats (eyebrow / title / body / tags, scroll
  override, linger, camera keyframe each).
- `src/components/ScrubNarrative.tsx` — pinned track, sticky stage,
  camera layer, beat copy, beat navigation, reduced-motion still state.
- `src/components/ui/button.tsx` — vendored shadcn-style Button
  (cva + cn + asChild, Radix Slot).
- `src/App.tsx` — header, hero, scrub narrative, spec list, close,
  footer.
- `PLAN.md` — the two-pass plan, including what changed in pass 2.
- `CHECKS.md` — self-check results (checks 1–7 and 9).
