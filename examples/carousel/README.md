# Meridian Press — carousel example

A page for **Meridian Press**, a fictional letterpress studio,
built to demonstrate the carousel pattern
(`patterns/carousel.md`): four prints from the winter series,
one slide in view, 24px of peek, autoplay off by default, inert
off-screen slides. The numbers are the studio's own list, dated
2026-12-07 in the facts section and in the footer.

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
  The page reproduces a printed press sheet — paper and ink — so a
  dark theme would misrepresent the sheet; the reason is recorded in
  `src/index.css`. Tokens are copied verbatim from the
  cinematic-hero example, so the computed contrast ratios in its
  `CHECKS.md` transfer.
- **Palette:** warm paper, ink text, one deep forest-green accent.
  Each slide's figure is a flat token surface (card, muted, primary,
  accent) with the matching token foreground, one flat disc motif
  (a solid token surface, aria-hidden), a display numeral, and the
  print's title — no gradient, no photograph, no borrowed art.
  The figure ratio is 16/9, fixed in the token file.
- **Type:** Gambetta (display, ≥ 28px), General Sans (body 12–18px),
  JetBrains Mono (data/labels). Ramp 12/14/16/18/22/28/36/48/64.
  Same eleven faces as the type-specimen example, one Fontshare
  stylesheet link (`index.html`).
- **Carousel moment:** the winter series itself — the page's
  interactive centrepiece. One slide in view, 24px peek, smooth
  spring (200/20) on `x` only, M13 drag snap, autoplay off by
  default with a 32px pause disc in the control row. No orchestrated
  entrance on the copy; button press feedback only.
  `<MotionConfig reducedMotion="user">` at the root.
- **Primary action:** Order the winter series → `/order`.
- **Still rule:** under `prefers-reduced-motion` the track switches
  instantly (transition duration 0), there is no autoplay and no
  drag, and the Play control is not rendered.

## Structure

- `src/index.css` — the token file (Tailwind v4, `@theme inline`),
  including the `.carousel-slide` width and `.carousel-figure`
  ratio so no arbitrary Tailwind values appear in components.
- `src/lib/motion.ts` — the four named spring presets, the only
  spring values in the project.
- `src/components/Carousel.tsx` — the carousel: ResizeObserver
  viewport measurement, `useAnimationControls` for the track,
  M13 drag snap, autoplay with hover / focus-within / drag /
  hidden-tab pause, `inert` off-screen slides, keyboard support.
- `src/App.tsx` — the studio page: intro, carousel section, facts
  definition list, visit, footer.
- `index.html` — the Fontshare stylesheet link (eleven faces, three
  families, `display=swap`).
