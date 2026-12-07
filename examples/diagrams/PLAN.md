# Harbor Roast — diagrams plan

## Pass 1 (first draft)

- Subject: a coffee roaster's orders, revenue, and order pipeline.
- Audience: a reader who wants to see one dataset in five chart
  forms, one architecture figure, and one Explainer.
- Shell: saas-dashboard console — header, KPI strip, charts,
  architecture figure, Explainer, footer.
- Charts: line (weekly orders), bar (bags by origin), slopegraph
  (channels Oct vs Nov), dumbbell (delivery days before/after),
  waterfall (Nov to Dec revenue).
- Architecture: six nodes, seven edges, Live comets, drill-down.
- Explainer: "Why did December revenue rise?" — conclusion, four
  reasons, panels, checklist.
- Palette: default shadcn neutrals with the chart-1..5 series set.

## Pass 2 (review against the brief — what changed and why)

- **Bar width changed.** Pass 1 used the source's typical 72px bar
  on a 110px pitch (65%). The source also floors bars at ≥ 50% of
  pitch, and frontcraft §9.1 caps bars at ≤ 50% of slot. The only
  width satisfying both is exactly 50%: 55px on 110px pitch (and
  72px on 144px pitch in the waterfall). Recorded in
  `patterns/diagrams.md` §6.
- **Dense annotation sizes dropped.** Pass 1 took the source's
  7–11px annotation sizes for axis labels and value labels. Those
  are below frontcraft's 12px type floor, so every SVG text is
  ≥ 12px and the gutters/plots are sized to fit 12px text. The
  source's dense-annotation exception was deliberately not taken.
- **Focal-series value labels changed.** Pass 1 coloured the focal
  series' value labels in the focal colour. Chart-1 computes to
  3.62:1 on white — a pass as a 2.4px line (3:1) but a fail as
  12px text (4.5:1). Value labels stay foreground/muted on every
  series including the focal one; focus is carried by stroke
  weight, not text colour.
- **Pie/donut/gauge dropped.** Pass 1 kept a pie for the origin
  mix (the Pro Max allowance is ≤ 5 categories). Hallmark bans
  pie/donut/gauge outright, and the stricter ban was taken: the
  origin mix is a bar chart. Recorded in `patterns/diagrams.md` §2.
- **Muted token darkened.** Pass 1 used the starter's
  muted-foreground oklch(0.556 0 0), which computes below 4.5:1.
  Darkened to oklch(0.52 0 0): 5.49:1 on background, 4.99:1 on
  muted. The primary blue was darkened the same way (oklch(0.45
  0.15 262), 7.65:1 as link text).
- **Slopegraph labels moved apart.** Pass 1 put the longest channel
  name ("Online store") 8px from its value; the two overlapped by
  4px on both axes. Names moved 12px further out (left x=260,
  right x=740) — 8px clear on both sides. Found by reading the
  1440px screenshot, fix round 1.
- **Waterfall units fixed.** Pass 1 passed the running totals to
  the y-scale in cents while the scale's domain is dollars, so
  the four bridge bars and every value label landed ~100x off the
  plot and the totals rendered as full-height bars. Fixed by
  dividing by 100 at the scale call. Found by reading the DOM
  attributes against the 1440px screenshot, fix round 1.
- **Page overflow fixed.** Pass 1 scrolled sideways at 390/768/
  1024px: the chart figures are grid items, and a grid item's
  `min-width: auto` sized them to the SVG's 960px min-width
  instead of letting the diagram wrapper scroll locally. Fixed
  with `min-w-0` on the figures (the trap documented in
  `patterns/diagrams.md` §5). Found by the overflow measurement,
  fix round 1.
- **Nav links gained focus rings.** Pass 1 relied on the browser's
  default outline for the header links. The architecture buttons
  already carried `focus-visible:ring-2`; the links now carry the
  same treatment. Fix round 2.

## Layout sketch (one line per section)

- Header: brand left, anchor nav (Charts / Architecture /
  Explainer), 12px bar.
- Title: 20px/600 heading + one-line description (14px).
- KPI strip: 3 KPIs in a divided definition list (orders, revenue,
  median delivery), each with a named-period delta.
- Charts: five full-width figures, stacked; each a bordered card
  with title, description, SVG, optional note, data table, source
  line.
- Architecture: one bordered figure — controls (Live toggle,
  Replay reveal), 1040×304 overview SVG, explanation panel,
  roles table, source line. Orders API drills down to a four-stage
  detail view with a Back control.
- Explainer: bordered panel — conclusion (18 words), four reasons,
  "What moved the total?" (walk arithmetic), "Which channels
  grew?" (comparison table, Good/Caution text marks), "What to
  check next" (3 steps), closing checklist (4 checkboxes).
- Footer: data-source stamp, one line.

## Tokens (named values, not invented hex)

- Background white oklch(1 0 0), card white, muted
  oklch(0.967 0.001 286.375), foreground oklch(0.145 0 0),
  muted-foreground oklch(0.52 0 0) — darkened to 5.49:1.
- Primary oklch(0.45 0.15 262), on-primary oklch(0.985 0 0);
  ring the same blue, 7.65:1 on background.
- Input border oklch(0.65 0 0), 3.23:1 (structural `--border`
  stays 0.922 — a 1px divider, decorative).
- Chart tokens: `--chart-1` oklch(0.646 0.222 41.116) rust (focal,
  3.62:1 as a line, fill-only as text), `--chart-2`
  oklch(0.6 0.118 184.704) teal (main line, 3.73:1), `--chart-3`
  oklch(0.398 0.07 227.392) (9.15:1), `--chart-4`/`--chart-5`
  fill-only (1.73:1 / 2.15:1 — never used as lines or text).
  Connector ink at 0.55 → 4.42:1; axis ink at 0.25 and grid ink
  at 0.08 are decorative.
- Type: system-ui (body 12–20px), IBM Plex Mono (axis labels,
  values, arithmetic). Ramp 12/14/16/20.
- Radius: one family from `--radius: 0.5rem`.
- Motion: the diagram reveal clock only — `--motion-fast: 160ms`,
  `--motion-step: 480ms`, `--motion-hold: 720ms`, total ≤ 8000ms
  (this page: 3 steps, ≤ 2 items per step, 2,640ms total).
  `<MotionConfig reducedMotion="user">`; reduced motion shows the
  complete static frame.
