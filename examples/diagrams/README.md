# Harbor Roast — diagrams

A dense reference page for **Harbor Roast**, a fictional coffee
roaster: five charts, one interactive architecture figure, and one
Explainer, all drawn from one demo dataset. It follows the
saas-dashboard skill (dense console shell, KPI strip with named-period
deltas, visible data table under every figure) and the rules in
`patterns/diagrams.md` and `patterns/explainer.md`. Self-check results
live in `CHECKS.md`.

## Run

```bash
npm install
npm run build
npm run preview
```

## Design

- **Stack:** Vite + React 19 + TypeScript (strict) + Tailwind CSS v4.
- **Colour system:** (b) shadcn semantic pairs, OKLCH, light theme
  only. The page is a print-grade chart reference: every series
  colour was computed against white, and a dark theme would need the
  whole ramp recomputed — the reason is recorded in `src/index.css`.
- **Palette:** paper white, ink text, one teal line colour
  (`--chart-2`), one rust focal (`--chart-1`). Every text/background
  pair is computed in `CHECKS.md` (WCAG AA).
- **Type:** system-ui (body 12–20px), IBM Plex Mono (axis labels,
  values, arithmetic). Ramp 12/14/16/20.
- **Charts:** hand-written inline SVG, no chart library. Line (the
  main trend chart), bar, slopegraph, dumbbell, waterfall — each with
  a visible data table and a source line.
- **Architecture figure:** six nodes, seven edges, Still by default;
  Live runs one comet per edge on a shared 3.2s cycle. Orders API
  drills down to its four internals (same page, Back control
  returns). Node hover/focus shows an explanation; focused nodes
  draw a 2px ring.
- **Explainer:** conclusion first, four reasons, three panels (walk
  arithmetic, channel comparison table with Good/Caution text marks,
  steps), closing checklist with real checkboxes.
- **Motion:** the diagram reveal clock only (480ms steps, 720ms
  holds, ≤ 2,640ms total, once, replayable). `<MotionConfig
  reducedMotion="user">` at the root; reduced motion shows the
  complete static frame.
- **Data:** fictional Harbor Roast demo dataset (`src/data.ts`),
  stamped "sample data" under every figure. Totals sum, dates
  sequence, the waterfall reconciles exactly
  (48,200 + 6,400 + 3,150 − 1,280 − 940 = 55,530).

## Structure

- `src/index.css` — the token file (Tailwind v4, `@theme inline`),
  including the chart tokens and the diagram motion clock.
- `src/lib/format.ts` — the shared `Intl.NumberFormat` formatters
  (every rendered number goes through them).
- `src/data.ts` — the demo dataset and the derived values (totals,
  deltas, medians), computed from the declared rows.
- `src/components/ChartFigure.tsx` — figure wrapper (title,
  description, note, data table, source line) and `DataTable`.
- `src/components/LineChart.tsx` — weekly orders, line chart.
- `src/components/BarChart.tsx` — bags by origin, bar chart.
- `src/components/Slopegraph.tsx` — channel orders Oct vs Nov.
- `src/components/DumbbellChart.tsx` — median delivery days,
  before vs after the routing change.
- `src/components/WaterfallChart.tsx` — November to December
  revenue walk.
- `src/components/ArchitectureDiagram.tsx` — the interactive
  architecture figure (overview + Orders API detail).
- `src/components/ArchitectureDiagram.css` — reveal-item
  transitions and the wide-figure min-width.
- `src/App.tsx` — header, KPI strip, chart sections, architecture
  figure, Explainer, footer.
- `PLAN.md` — the two-pass plan, including what changed in pass 2.
- `CHECKS.md` — self-check results (checks 1–11, with the chart
  honesty extension on check 11).
