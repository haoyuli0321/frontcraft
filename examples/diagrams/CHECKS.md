# CHECKS.md — Harbor Roast diagrams

Self-check (`skills/self-check/SKILL.md`), checks 1–11, with the
chart-honesty extension on check 11 (patterns/diagrams.md §7–§9).
Date: 2026-12-06. Fix rounds used: 2 / 3 (round 1: waterfall
cents/dollars unit fix, slopegraph label overlap, page overflow at
≤1024px; round 2: focus rings on the header nav links).

## 1. Build + typecheck — PASS

- `npm install` — exit 0
- `npx tsc -b` — exit 0, no `// @ts-ignore` / `// @ts-expect-error`
- `npm run build` — exit 0 (`tsc -b && vite build`, 455 modules,
  `dist/index.html` 0.95 kB, CSS 19.81 kB, JS 37.72 kB +
  react-vendor 210.01 kB + motion-vendor 9.12 kB)

## 2. No TODO / placeholder / lorem — PASS

- `TODO|FIXME|XXX|HACK|lorem|ipsum|placeholder text|coming soon|tbd|xxx`:
  0 matches in `src/`, `README.md`, `PLAN.md`, `index.html`
- `href="#"` / `href="#!"`: 0 matches (every link is a page anchor
  that exists: `#top`, `#main`, `#charts`, `#architecture`,
  `#explainer`)
- Empty handlers `onClick={() => {}}` / `onClick={undefined}`:
  0 matches
- No "made by AI / AI agent" wording anywhere in `src/`,
  `README.md`, `PLAN.md`, or `index.html`: 0 matches

## 3. No fabricated numbers or content — PASS

- `trusted by|10,000+|99.9%|#1`: 0 matches. No testimonials, no
  logo strip, no counters, no statistics about the real world.
- Every number on the page comes from `src/data.ts` (the fictional
  Harbor Roast demo dataset, stamped "sample data" under every
  figure) or is computed from it at the render site and rechecked
  here: weekly orders 182–289 sum to 2,744 (+18.4% vs prior 12
  weeks' 2,318); bags by origin 512–1,240; channel orders Oct→Nov
  (Pop-up 296→214, −27.7%); median delivery 5.0→3.9 days (−1.1);
  revenue walk 48,200 + 6,400 + 3,150 − 1,280 − 940 = 55,530
  (+$7,330, +15.2%). All rechecked by an independent node run
  against `src/data.ts` and `src/lib/format.ts`.

## 4. Contrast computed — PASS

Computed from the OKLCH tokens in `src/index.css`, converted to
sRGB (standard OKLCH → linear sRGB, Björn Ottosson) and then WCAG
2.2 relative luminance (a temporary contrast helper (`contrast-diagrams.mjs`, not kept in the repo)). All pairs
meet AA (normal text ≥ 4.5:1, large text / non-text ≥ 3:1).
Light theme only — dark-mode pairs do not apply (reason recorded
in `src/index.css`: the page is a print-grade chart reference;
a dark theme would need the whole ramp recomputed).

| Pair | Ratio | Threshold | Result |
|---|---|---|---|
| foreground on background | 19.80:1 | 4.5:1 | PASS |
| foreground on card | 19.80:1 | 4.5:1 | PASS |
| foreground on muted | 18.01:1 | 4.5:1 | PASS |
| muted-foreground on background | 5.49:1 | 4.5:1 | PASS |
| muted-foreground on card | 5.49:1 | 4.5:1 | PASS |
| muted-foreground on muted | 4.99:1 | 4.5:1 | PASS |
| primary-foreground on primary | 7.33:1 | 4.5:1 | PASS |
| primary (link text) on background | 7.65:1 | 4.5:1 | PASS |
| ring on background (non-text) | 7.65:1 | 3:1 | PASS |
| input border on background (non-text) | 3.23:1 | 3:1 | PASS |
| chart-1 line on white (non-text) | 3.62:1 | 3:1 | PASS |
| chart-2 line on white (non-text) | 3.73:1 | 3:1 | PASS |
| chart-3 line on white (non-text) | 9.15:1 | 3:1 | PASS |
| dumbbell connector ink@0.55 on white (non-text) | 4.42:1 | 3:1 | PASS |
| slopegraph ramp floor ink@0.53 on white (non-text) | 4.12:1 | 3:1 | PASS |
| slopegraph ramp top ink@0.80 on white (non-text) | 11.20:1 | 3:1 | PASS |

Notes: the line colours agree with the §9.2 table in
`rules/design-tokens.md` within 0.07 (table: 3.59 / 3.66 / 9.12).
`--chart-4` (1.73:1) and `--chart-5` (2.15:1) fail as lines and
are fill-only by contract — neither is used as a line or as text
anywhere on this page. Axis ink at 0.25 (1.78:1) and grid ink at
0.08 (1.19:1) are decorative; the structural `--border` (1.26:1)
is a 1px divider, decorative. The Good/Caution badges use
foreground text on muted (18.01:1) — the words carry the meaning,
never colour alone.

## 5. Primitive usage — PASS

- `fixed inset-0` in `src/`: 0 matches — no overlays on this page
  at all (no dialog, menu, select, tooltip, or popover).
- `role="dialog" | role="menu" | aria-modal`: 0 matches.
- `useState<boolean>` open/menu/modal/dialog/dropdown/tooltip/
  popover: 0 matches.
- `title=` in `src/`: 5 matches, all ChartFigure `title` props
  (component props, not HTML `title` attributes); the SVG
  `<title>` elements are accessible names, not tooltips.
- Primitive imports: none — no overlay component is used.
- The architecture figure's drill-down is a view switch inside
  the same figure (Back control returns), not an overlay.

## 6. Motion budgets — PASS

- Layout-property animations (`width`/`height`/`top`/`left` in
  `animate`/`whileInView` or as animated values): 0.
- Feedback durations > 0.5s: 0. The only motion is the diagram
  reveal clock from `patterns/diagrams.md` §11: 480ms step
  transitions (≤ 0.5s) with 720ms holds between steps, 3 steps,
  ≤ 2 items per step, 2,640ms total, runs once, replayable via
  the Replay reveal button. The 720ms hold is a delay between
  steps, not an animated duration, and the clock is a separate
  source-specified clock for ordered figure disclosure, not
  feedback motion under `rules/design-tokens.md` §7.
- Inline `stiffness`/`damping` outside `src/lib/motion.ts`: 0.
- `framer-motion` imports: 0 (only `motion/react`).
- `<MotionConfig reducedMotion="user">`: present at the root
  (`src/main.tsx`). Reduced-motion CSS floor also present in
  `src/components/ArchitectureDiagram.css` (reveal items render
  opacity 1, no transform) and in `src/index.css`; under reduced
  motion the component renders the complete static frame and no
  comets.
- `AnimatePresence`: N/A — the page has no disappearing elements
  (no dialog, toast, menu, or removed list item; the detail view
  is a view switch, not an exit animation).
- Live comets are SMIL `animateMotion` on a shared 3.2s cycle,
  rendered only in Live mode (Still is the default); the Live
  toggle was verified in the browser (aria-pressed true, 7
  comets, one per edge).

## 7. Arbitrary Tailwind values — PASS

- Arbitrary values (`[a-z-]+-[...]`) in `*.tsx`: 0.
- Hard-coded hex / `rgb()` / `oklch()` / `hsl()` in `*.tsx`: 0.
  All colours live in `src/index.css`.
- No `hsl(var(` in `src/`; no palette classes (`bg-blue-600` etc.).

## 8. Anti-slop spot-checks — PASS

- Gradient wash: 0; emoji as icons/bullets: 0 (verified by a
  Python scan of the U+1F300–U+1FAFF, U+2600–U+27BF,
  U+2B00–U+2BFF ranges — the grep `-P` form is unsupported by
  every grep build). The only arrow glyph is U+2190 (←) in the
  "← Back to overview" button label — a text arrow, not an emoji
  and not a bullet, in the same class as the ↑/↓ the saas skill
  allows in table headers.
- ALL-CAPS labels: 0 CSS `uppercase`/`tracking` labels. The
  uppercase strings on the page are SVG axis and edge labels
  (WEEK STARTING, OCTOBER, NOVEMBER, REVENUE USD, BROWSE, POST
  /ORDERS, …) — data labels in the source-mandated uppercase
  form, not labels above headings.
- `rounded-full`: 1 — the Good/Caution assessment badge in the
  Explainer comparison table (a status badge, allowed). No
  `rounded-full` buttons.
- Nested cards: 0 (4 `bg-card` surfaces — KPI strip, chart
  figures, architecture figure, Explainer panel — all siblings,
  none nested; the five chart figures are full-width figures, not
  a card grid).
- Hero-asset S22: N/A — the page has no hero; its main visual is
  a data chart with data-bound values and a visible data table,
  not a geometric doodle.
- Glass S24: 0 `backdrop-blur` utilities in `.tsx`, 0 glass
  surfaces — this is a data-dense screen, which takes no glass.
- Focus: 3 `focus-visible:outline-none` matches, all on the
  architecture figure's buttons, each carrying the required
  `focus-visible:ring-2 focus-visible:ring-ring
  focus-visible:ring-offset-2` replacement on the same element
  (the header links gained the same treatment in fix round 2).

## 9. Render at 1440 / 1024 / 768 / 390 px — PASS

Method: production build served with `python3 -m http.server`
on `dist/`; screenshots and
`document.documentElement.scrollWidth > clientWidth` measured
with a temporary CDP helper (`cdp.mjs`, not kept in the repo) (Playwright-cache chromium-headless-shell)
at each width after a 3.5s settle. Screenshots:
`previews/diagrams-1440.webp`, `previews/diagrams-1024.webp`,
`previews/diagrams-768.webp`, `previews/diagrams-390.webp`
(full-page captures, viewed in sections).

- Overflow (`scrollWidth > clientWidth`): `false` at 1440, 1024,
  768, and 390 px (measured: 1440/1440, 1024/1024, 768/768,
  390/390). Fix round 1 removed a real overflow: the chart
  figures are grid items and sized to the SVG's 960px min-width
  until `min-w-0` was added.
- Screenshots inspected at all four widths: no clipped or
  overlapping text in any figure after fix round 1 (waterfall
  bars/labels and slopegraph label gaps re-verified in the
  re-capture). At ≤1024px the figures keep their 960px readable
  width and scroll horizontally inside their own containers
  (patterns/diagrams.md §5 — the resting view at 1024 shows the
  line chart through Nov 23 with the last point reachable by a
  short horizontal scroll; the full data is in the visible data
  table under each figure). No page-level overflow at any width.
- Tap targets at 390 px (CDP-measured `getBoundingClientRect`
  for every `a`/`button`/`input`/`[tabindex]`): all interactive
  targets ≥ 44px tall except the `sr-only` skip link (1×1 until
  focused, 44px when focused) and the four checklist checkboxes
  (16px visuals inside 44px `min-h-11` label rows — the label
  row is the hit target; clicking anywhere on the row toggles
  the box). Header nav links are 44px (`py-3`), buttons are
  44px (`min-h-11`), architecture nodes are 64px tall.
- Heading at 390px is 20px (`text-xl`), under the 36px guideline.

## 10. Keyboard walk — PASS

Verified by inspection plus a browser check (17 focusable
elements: skip link, 4 header links, 2 figure buttons, 6
overview nodes, 4 checklist inputs):

1. **Tab order** follows the visual order (header → title →
   KPI strip → charts → architecture figure → Explainer →
   footer). No jumps.
2. **Focus visible:** buttons and links carry
   `focus-visible:ring-2 focus-visible:ring-ring
   focus-visible:ring-offset-2`; focused architecture nodes draw
   a 2px `stroke-ring` rect around the node; checkboxes use the
   browser default outline (no `outline-none` on them).
3. **Dialogs:** N/A — no dialogs on this page. The drill-down is
   a view switch with a Back control; focus is not trapped.
4. **Menus/selects:** N/A — none on this page. Architecture
   nodes are `tabIndex={0}` `role="button"` and open with Enter
   or Space (`onNodeKeyDown`); the drill-down was verified in
   the browser (heading becomes "Orders API — inside").
5. **Skip link:** present as the first Tab stop ("Skip to
   content", `href="#main"`).
6. **No keyboard traps:** none — Tab moves through the whole
   page and out again.

## 11. Charts, numbers & KPI context — PASS

- **Main chart type:** the main trend chart (weekly orders) is a
  line chart, 2px stroke in `--chart-2` (3.73:1 ≥ 3:1). The bar
  chart is a categorical comparison only (6 origins, bars 55px
  on 110px pitch = exactly 50%, 0-based axis, every bar
  value-labelled). No thick saturated bar chart as a main chart.
- **KPI trend context:** all three KPIs carry a named-period
  delta — orders "+18.4% vs prior 12 weeks (2,318 orders)",
  revenue "+$7,330 (+15.2%) vs November ($48,200)", delivery
  "−1.1 days vs before the routing change (median 5.0 days)".
- **Number formatting:** every rendered number goes through the
  shared formatters in `src/lib/format.ts` (`Intl.NumberFormat`
  × 3: integers, whole dollars, one-decimal percents) at the
  render site; 0 hand-built money strings at call sites (`$${`
  / `toFixed(2)`: 0). Integers carry thousands separators
  (2,744); currency carries the separator ($55,530 — whole
  dollars by construction, rendered without cents by
  `formatUsdWhole`); percentages carry at most one decimal and
  name their baseline in the KPI delta text.
- **Chart colour:** every series colour used as a line/marker
  computes to ≥ 3:1 against white (chart-1 3.62:1, chart-2
  3.73:1, chart-3 9.15:1, dumbbell connector 4.42:1,
  slopegraph ramp floor 4.12:1). Chart-4/5 are fill-only and
  are not used as lines or text on this page.

### 11 (extension) — chart honesty — PASS

Checked against `patterns/diagrams.md` §7–§9, one rule per chart:

- **Line:** domain 0–300, gridlines 0/75/150/225/300, axis
  starts at 0 (no truncation); only W1/W3/W12 are annotated
  with dots and values; the line is the page's main trend
  chart.
- **Bar:** 0-based axis, 6 categories, bar 55px on 110px pitch
  (exactly 50% — the single width satisfying both the source
  ≥ 50% floor and the §9.1 ≤ 50% cap), focal bar value label in
  foreground.
- **Slopegraph:** one shared domain (200–1,500) and one unit on
  both axes; rows ordered by October value; focal Pop-up carried
  by 2.4px stroke weight, not colour; labels ink/muted on every
  series; the straight line is labelled a connector, not a
  trajectory, in the figure description.
- **Dumbbell:** one shared 0–6 scale; dots r=6; connector ink
  at 0.55 (4.42:1); smallest inter-dot gap is Brazil, 0.8 days
  ≈ 106px (≫ the 16px minimum); no row is missing an endpoint
  and none was imputed.
- **Waterfall:** totals anchored to the domain floor, bridges
  float and span exactly the running total before and after
  (verified in the DOM: November y=115 h=305, Subscriptions
  y=74 h=41, Wholesale y=54 h=20, Refunds y=54 h=8,
  Discounts y=62 h=6, December y=68 h=352); carry lines sit at
  the running totals; the walk reconciles exactly; no zero
  bridge is drawn (there are none).
- **Explainer arithmetic:** every derived number on the page was
  recomputed from `src/data.ts` (see check 3) and the walk
  arithmetic is printed with its equation in the Explainer.

## Verdict

| Check | Result |
|---|---|
| 1. Build + typecheck | PASS |
| 2. No TODO / placeholder / lorem | PASS |
| 3. No fabricated numbers | PASS |
| 4. Contrast computed | PASS |
| 5. Primitive usage | PASS |
| 6. Motion budgets | PASS |
| 7. Arbitrary Tailwind values | PASS |
| 8. Anti-slop spot-checks | PASS |
| 9. Render 1440/1024/768/390 | PASS |
| 10. Keyboard walk | PASS |
| 11. Charts, numbers & KPI context (+ honesty ext.) | PASS |

**VERDICT: PASS**
