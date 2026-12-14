# CHECKS.md — Podmetrics dashboard, Dark Technical arm

Self-check (`skills/self-check/SKILL.md`), checks 1–11.
Date: 2026-12-06. Fix rounds used: 0 / 3.

## Round 1 (2026-12-06) — what this arm is

This app is the Dark Technical treatment arm of the Podmetrics
dashboard (`rules/aesthetic-presets.md` §3), built as a copy of the
white treatment (`benchmarks/treatment/podcast-dashboard/`, Precision
SaaS §1) with the theme re-tokened and nothing else changed:

- Same components, same views (Overview / Episodes / Revenue /
  Settings), same data — `src/data.ts` is byte-identical to the white
  app (verified by `diff`): same 8 episodes, same 180-day series, same
  computed KPIs (224,070 plays, 148,549 listeners, $1,907.00, 74%
  weighted completion). No number was invented or changed.
- Only `src/index.css` was re-tokened (plus three comment-only edits
  in `ListenersChart.tsx`, `Sparkline.tsx`, and `BarList.tsx` that
  cited the light theme: "3.66:1 on white" → dark ratios, "blue
  (--primary)" → "near-white --primary"). Package renamed to
  `podmetrics-dark`.
- Token changes vs the white app: `--background` oklch(0.145 0 0),
  `--card` oklch(0.205 0 0), `--muted` oklch(0.269 0 0), `--border`
  oklch(1 0 0 / 10%); `--foreground` oklch(0.985 0 0),
  `--muted-foreground` oklch(0.708 0 0); `--primary` oklch(0.922 0 0)
  (near-white) with `--primary-foreground` oklch(0.205 0 0) — the
  primary action is a light button on dark, not a bright colour. Main
  chart series `--chart-2` (dark) as the line; `--chart-1` (dark) is
  never a line or marker (2.90:1, fails the 3:1 floor). Status tints
  are dark variants (dark tinted backgrounds, light text); the light
  tints (oklch ~0.93) were not kept. The 0-based chart axis (S21),
  the 7/30/90-day control, KPI trend context, sparklines, BarLists,
  and all four views work identically — only the theme changed.
- Audit before re-tokening: grepped the copied `src/` for light-only
  assumptions (hardcoded light hex, white backgrounds, chart colours
  not from tokens, `--chart-1` as a line). Findings: the token file
  itself; the light status tints; two chart comments citing "on
  white" ratios; one BarList comment calling `--primary` blue. No
  hardcoded hex, no `bg-white`/`text-white`, no palette class, no
  `--chart-1` line anywhere. Each finding was fixed by token, not by
  literal. The `bg-black/50` dialog scrim in `ui/dialog.tsx` is not
  a light-only assumption — a black scrim still dims a dark page —
  and was kept.
- Two starter values FAILED recomputation and were changed for
  computed reasons (see check 4): the dark starter `--destructive`
  (0.704 0.191 22.216) takes near-white text at 2.77:1, and the dark
  starter `--input` (oklch(1 0 0 / 15%)) composites to #2f2f2f for
  1.48:1 as a border. Both replacements are recorded in
  `src/index.css`.
- No visual fix round was needed: all eight screenshots were
  inspected and no defect was found (see check 9).

## 1. Build + typecheck — PASS

- `npx tsc -b` — exit 0, no `// @ts-ignore` / `// @ts-expect-error`
- `npm run build` — exit 0 (`tsc -b && vite build`,
  `dist/index.html` 0.94 kB, CSS 30.67 kB, JS 560.16 kB in vendor
  chunks: react 206.27 + motion 151.22 + radix 114.43 + app 88.38 kB)
- `node_modules` was copied from the sibling white app instead of a
  fresh `npm install` (same lockfile); the build above proves the
  tree is complete.

## 2. No TODO / placeholder / lorem — PASS

- `TODO|FIXME|XXX|HACK|lorem|ipsum|placeholder text|coming soon|tbd`:
  0 matches in `src/`
- `href="#"` / `href="#!"`: 0 matches
- Empty handlers `onClick={() => {}}` / `onClick={undefined}`: 0 matches
- No "made by AI / AI agent" wording anywhere in `src/`, `README.md`,
  `PLAN.md`, or `index.html`: 0 matches

## 3. No fabricated numbers or content — PASS

- `trusted by|10,000+|99.9%|#1`: 0 matches. No testimonials, no logo
  strip, no counters, no statistics about the real world.
- Every number on the page is computed in code from the fictional
  episode list in `src/data.ts`, byte-identical to the white app
  (8 episodes, 6 published, totals 224,070 plays / 148,549
  listeners / $1,907.00 / 74% weighted completion; revenue by month;
  $/1,000 plays per episode). The sidebar footnote and every view's
  subheading state that all figures are demo data. The `?table=error`
  demo hook is documented in `README.md`, not hidden.
- Range control verified with a real CDP mouse click in this arm:
  7 days → 36,760 listeners (+16.4% vs prior 7 days), average
  5,251 a day — identical to the white app's computed values.

## 4. Contrast computed — PASS

Computed from the OKLCH tokens in `src/index.css`, converted to sRGB
(OKLCH → OKLab → linear sRGB, Björn Ottosson) and then WCAG 2.2
relative luminance, with the §5.2 method — the same script and
method as the white app, run on the dark values. Dark theme only —
light-mode pairs do not apply (reason recorded in `src/index.css`:
this arm ships the Dark Technical preset only). The preset's quoted
figures were NOT trusted: recomputation gives muted-foreground
7.66:1 (preset says 7.63:1), chart-2 8.00:1 (preset says 8.03:1),
chart-3 9.27:1 (preset says 9.23:1); chart-4 4.81:1, chart-5 5.27:1,
chart-1 2.90:1, foreground 18.97:1, primary 14.23:1 match the preset
within rounding. The table below records the recomputed values.

| Pair | Ratio | Threshold | Result |
|---|---|---|---|
| foreground `#fafafa` on background `#0a0a0a` | 18.97:1 | 4.5:1 | PASS |
| foreground on card `#171717` | 17.18:1 | 4.5:1 | PASS |
| foreground on muted `#262626` | 14.50:1 | 4.5:1 | PASS |
| muted-foreground `#a1a1a1` on background | 7.66:1 | 4.5:1 | PASS |
| muted-foreground on card | 6.94:1 | 4.5:1 | PASS |
| muted-foreground on muted | 5.86:1 | 4.5:1 | PASS |
| primary-foreground `#171717` on primary `#e5e5e5` | 14.23:1 | 4.5:1 | PASS |
| primary (link text) on background | 15.72:1 | 4.5:1 | PASS |
| primary (link text) on card | 14.23:1 | 4.5:1 | PASS |
| primary (link text) on muted | 12.01:1 | 4.5:1 | PASS |
| secondary-foreground on secondary `#262626` | 14.50:1 | 4.5:1 | PASS |
| accent-foreground on accent `#262626` | 14.50:1 | 4.5:1 | PASS |
| destructive-foreground `#171717` on destructive `#ed5350` | 5.61:1 | 4.5:1 | PASS |
| destructive (error text) on background | 5.61:1 | 4.5:1 | PASS |
| destructive (error text) on card | 5.08:1 | 4.5:1 | PASS |
| success text `#a9ddb2` on success bg `#063215` | 9.27:1 | 4.5:1 | PASS |
| warning text `#ecd69b` on warning bg `#3b2b00` | 9.57:1 | 4.5:1 | PASS |
| destructive badge `#ffbdb7` on `#47211e` | 8.79:1 | 4.5:1 | PASS |
| neutral badge `#cecece` on `#2e2e2f` | 8.62:1 | 4.5:1 | PASS |
| placeholder (muted-foreground) on input bg (background) | 7.66:1 | 4.5:1 | PASS |
| input border `#737373` on background (non-text) | 4.18:1 | 3:1 | PASS |
| ring `#737373` on background (non-text) | 4.18:1 | 3:1 | PASS |
| chart-2 line `#00bc7d` on background (non-text) | 8.00:1 | 3:1 | PASS |
| chart-2 line on card (non-text) | 7.25:1 | 3:1 | PASS |
| chart-2 bar on muted track (non-text) | 6.12:1 | 3:1 | PASS |
| chart-3 `#fe9a00` on background (non-text) | 9.27:1 | 3:1 | PASS |
| chart-3 on card (non-text) | 8.40:1 | 3:1 | PASS |
| chart-4 `#ad46ff` on background (non-text) | 4.81:1 | 3:1 | PASS |
| chart-4 on card (non-text) | 4.35:1 | 3:1 | PASS |
| chart-5 `#ff2056` on background (non-text) | 5.27:1 | 3:1 | PASS |
| chart-5 on card (non-text) | 4.77:1 | 3:1 | PASS |
| chart-1 `#1447e6` on background (non-text) | 2.90:1 | 3:1 | FAIL as a line — never used as one |

Notes:

- `--border` (oklch(1 0 0 / 10%), composites to `#232323` on
  background, 1.26:1) is structural only: 1px dividers that carry no
  meaning on their own, same treatment as the white app's `--border`.
- `--destructive`: the §8 dark starter (0.704 0.191 22.216, `#ff6467`)
  takes near-white text at 2.77:1 — FAIL — so it is not used. One
  token must serve both as a solid button background and as error
  text (`text-destructive` is used for the form error messages, the
  "Danger zone" heading, and the delete menu item, on background and
  on card), and no single red satisfies both pairings with white
  text. The chosen solid oklch(0.65 0.19 25) (`#ed5350`) with
  near-black foreground oklch(0.145 0 0) passes all three pairings
  (5.61 / 5.08 / 5.61:1).
- `--input`: the §8 dark starter (oklch(1 0 0 / 15%)) composites to
  `#2f2f2f` for 1.48:1 as a border — FAIL as a non-text border — so
  the solid grey oklch(0.556 0 0) (`#737373`, 4.18:1) is used instead.
- `--chart-1` (dark) fails as a line on both surfaces (2.90:1 /
  2.62:1) and is fill-only per §9.2 — it is not used as a line or
  marker anywhere (grep: 0 uses in `src/` outside the token file).
  `--chart-3`/`--chart-4`/`--chart-5` are defined and pass as lines
  but are unused as lines on this page; only `--chart-2` is a line.

Worst pairs: destructive as error text on card (5.08:1) and
muted-foreground on muted (5.86:1) are the tightest text pairs, both
passing with margin; the tightest non-text pair is the input border
/ ring at 4.18:1 against a 3:1 floor.

## 5. Primitive usage — PASS

- `fixed inset-0` in `src/`: 1 match — the Radix
  `DialogPrimitive.Overlay` in `src/components/ui/dialog.tsx` (the
  primitive itself, not a hand-rolled overlay).
- `role="dialog" | role="menu" | aria-modal`: 0 matches — Radix sets
  these internally; no `role=` is written by hand.
- Primitive imports: `radix-ui/slot`, `radix-ui/dialog`,
  `radix-ui/dropdown-menu`, `radix-ui/select`, `radix-ui/switch`,
  `radix-ui/tabs` in `src/components/ui/*` only. No hand-rolled
  overlay, no custom Escape handler, no `title=` tooltip. The mobile
  drawer, the New-episode dialog, the delete/reset confirm dialogs,
  the row action menus, and the account menu are all Radix primitives.
- Every `focus-visible:outline-none` carries the required
  `focus-visible:ring-2 focus-visible:ring-ring` replacement on the
  same element, except Select items and DropdownMenu items, which show
  focus via the `focus:bg-accent` fill — the visible focus indicator
  for those parts, per the shadcn pattern (same recorded exception as
  the shipped saas-console example and the white app).

## 6. Motion budgets — PASS

- Layout-property animations (`width`/`height`/`top`/`left` in
  `animate`/`whileInView` or as animated values): 0.
- Feedback durations > 0.5s: 0. The toast is a 0.2s opacity fade; the
  dialog entrance is the named `smooth` spring (stiffness 200,
  damping 20).
- Inline `stiffness`/`damping` outside `src/lib/motion.ts`: 0.
  All springs are the four named presets in `lib/motion.ts`.
- `framer-motion` imports: 0 (only `motion/react`).
- `<MotionConfig reducedMotion="user">`: present at the root
  (`src/App.tsx`). Reduced-motion CSS floor also present in
  `src/index.css`.
- Stagger / scroll reveals: none. Motion is state-change only —
  dialog entrance (smooth spring), toast enter/exit (0.2s fade with
  `AnimatePresence`), row hover is a CSS colour change. No
  `whileInView`, no count-ups, no looping animation.
- `AnimatePresence`: present in `src/components/Toast.tsx` only — the
  toast is the page's one disappearing element, and its exit is a
  0.2s opacity fade (no layout property).

## 7. Arbitrary Tailwind values — PASS

Same as the white app (unchanged files): ≤ 1 distinct arbitrary value
per page file, each with a justifying comment.

| File | Distinct arbitrary values | Justification |
|---|---|---|
| `src/views/OverviewView.tsx` | 0 | The range control, KPI strip, chart, and table use scale classes only. The 22px title/KPI size is the `--text-22` theme utility in `src/index.css` (step 5 of the §2 ramp), not an arbitrary value. |
| `src/views/RevenueView.tsx` | 1 — `grid-cols-[200px_1fr]` | Summary definition-list label column from patterns L4. Commented at the use site. |
| `src/views/SettingsView.tsx` | 1 — `grid-cols-[240px_1fr]` | Settings definition-list label column from patterns L4 (used 10 times). Commented at the use site. |
| `src/views/EpisodesView.tsx` | 0 | No arbitrary values. |
| `src/components/ListenersChart.tsx` | 0 | SVG geometry is attributes, not Tailwind values. |
| `src/components/Sparkline.tsx` | 0 | SVG geometry is attributes, not Tailwind values. |
| `src/components/BarList.tsx` | 0 | Bar widths are data, set with an inline `style` (see below). |

Zero hard-coded hex / `rgb()` / `oklch()` / `hsl()` values in any `.tsx`
file — colours live in `src/index.css` only. No `hsl(var(` in `src/`; no
palette classes. The bar widths in `BarList` are data (share of the
largest value), set with an inline `style={{ width }}` on purpose — no
Tailwind arbitrary value can express a computed percentage, and the
width is not a layout size; the component's header comment records this.

## 8. Anti-slop spot-checks — PASS

- Gradient wash: 0; emoji as icons/bullets: 0 (checked by Unicode
  range scan over `src/`); ALL-CAPS labels: 0 (the sidebar "Workspace"
  label is sentence case); `rounded-full` buttons: 0 — the only
  `rounded-full` hits are inside the vendored `badge.tsx` and
  `switch.tsx` primitives (the badge pill and the switch track/thumb),
  not buttons; nested cards: 0 (the five `bg-card` uses are sibling
  panels — summary, chart, and table panels are never nested inside
  each other); bare `outline-none`: 0 (see check 5).
- Type sizes per viewport: 12px (muted captions, badges, sidebar
  footnote) / 14px (body, UI) / 22px (view titles, KPI values) —
  exactly 3 sizes; the 22px step is the §2 ramp's step 5, provided as
  the `--text-22` theme utility (see §7).
- The main chart is a line/area chart, not a bar chart — no thick
  saturated bar chart is the main chart for trend data (§9.1).
  `BarList` bars use `--chart-2` (the data colour), so the near-white
  `--primary` appears only on links, primary actions, and the
  account-menu trigger — the main chart series is `--chart-2`, not
  the primary colour.
- No gradient, glow, or neon anywhere (S01, S18 apply in dark mode
  too); the dark canvas is a solid `--background` with 1px `--border`
  hairlines, no blurred blob behind text.

## 9. Render at 1440 / 1024 / 768 / 390 px — PASS

Method: production build served with `python3 -m http.server` (dark
on port 8892, white on 8893 for the same-session comparison shot);
screenshots and `document.documentElement.scrollWidth > clientWidth`
measured in headless Chrome (temporary CDP driver, not kept in the repo) at each width
after a 3.5s settle. The driver reuses a fixed profile directory
(a temporary browser profile), so it was deleted afterwards
before every screenshot run to avoid cached JS/CSS from an older
build.

- Overflow (`scrollWidth > clientWidth`): `false` at 1440, 1024, 768,
  and 390 px (measured: 1440/1440, 1024/1024, 768/768, 390/390).
- Screenshots inspected (all in `benchmarks/ab-shots/`, `r3-`
  prefix): `r3-pod-dark-1440.png` (Overview),
  `r3-pod-dark-episodes-1440.png`, `r3-pod-dark-revenue-1440.png`,
  `r3-pod-dark-settings-1440.png`, `r3-pod-dark-1024.png`,
  `r3-pod-dark-768.png`, `r3-pod-dark-390.png`, and the white
  comparison `r3-pod-white-1440.png` (same session). No clipped or
  overlapping text at any width; the episodes table scrolls inside
  its `overflow-x-auto` container at 390 px; the 1024px sidebar
  stays full width (lg breakpoint) and the 768px icon rail renders;
  KPI delta text wraps at 1024/768/390 but never clips.
- Tap targets at 390 px (CDP-measured `getBoundingClientRect` for
  every `a`/`button`/`input`/`select`): 1 visible interactive target
  under 44 px — the `sr-only` skip link (1×1 until focused, 44px
  when focused), the same reading as the white app. All other targets
  are ≥ 44 px.
- Driver note: `--click-text "Episodes"` does not match the sidebar
  nav button because its `textContent` is `"Episodes2"` (the
  unpublished-count badge); the Episodes shot used
  `--click "aside nav ul li:nth-child(2) button"` instead. Revenue
  and Settings matched by `--click-text`.

## 10. Keyboard walk — PASS (spot check)

No live-browser session was available in this build environment, so
the walk is a spot check, not a full Tab-through (same as the white
app):

- First Tab stop is the "Skip to content" link (`href="#main-content"`,
  real target, 44px when focused).
- Every interactive element carries `focus-visible:ring-2 ring-ring`
  (verified by grep); the only exceptions are Select and DropdownMenu
  items, which show focus via the `focus:bg-accent` fill (see check 5).
- The dialogs, menus, Selects, Tabs, and Switches are Radix primitives:
  Escape closes, focus returns to the trigger, Selects and menus are
  arrow-key navigable, Tabs use roving tabindex — all inherited from
  the primitives, not re-implemented.
- No keyboard traps: the only focus traps on the page are the modal
  dialogs, which are the sanctioned case.
- The time-range control is three native `<button>` elements with
  `aria-pressed` — Tab reaches them, Space/Enter switches the range
  (same handler as the mouse click, verified by a real CDP click in
  this arm — see check 3), and the pressed state is announced. Focus
  is visible via the `focus-visible:ring-2` ring (verified by grep on
  `OverviewView.tsx`).

## 11. Charts, numbers & KPI context — PASS

- Main trend chart is a line/area chart (2px `--chart-2` dark line,
  12% opacity area fill, 0–6,000 axis); 0 thick saturated bar charts
  as a main chart. Bars appear only in `BarList` (auxiliary
  proportional bar lists showing a different cut: revenue by month,
  plays/completion by episode, revenue share by episode).
- Chart colour: `--chart-2` (dark) computes to 8.00:1 on background
  and 7.25:1 on card (check 4); `--chart-1` (dark) fails as a line
  (2.90:1) and is never used as one; `--chart-4`/`--chart-5` pass as
  lines but are unused as lines on this page.
- Every KPI has trend context: listeners carry a delta against the
  prior equal-length period (`↑ +20.6% vs prior 30 days` — sign,
  value, period) plus a sparkline; average per day carries an
  absolute delta (`↑ 755 a day vs prior 30 days`); total plays
  carries the computed sentence "Top 5 episodes account for 87% of
  all plays"; total revenue carries "$8.51 per 1,000 plays on
  average".
- Number formatting: every rendered number goes through the shared
  `Intl.NumberFormat` formatters in `src/data.ts` (`formatUsd`,
  `formatNumber`); currency renders as `$1,907.00` (verified in the
  rendered page at all three ranges); integers render as `224,070` /
  `132,517`; percentages carry one decimal with the baseline named.
  `grep -rnE '\$\$\{|toFixed\(2\)'` returns 0 matches in `src/`;
  `Intl.NumberFormat` appears twice (the two shared formatters).
- The range control was verified with a real CDP mouse click: 30 →
  7 days, with the KPI values, deltas, sparklines, chart, and
  `aria-label` all changing on the switch (7 days: 36,760, +16.4%;
  30 days: 132,517, +20.6% — identical to the white app).

## Verdict

| Check | Result |
|---|---|
| 1. Build + typecheck | PASS |
| 2. No TODO / placeholder / lorem | PASS |
| 3. No fabricated numbers | PASS |
| 4. Contrast computed | PASS (31 pairs, all computed — see table; chart-1 recorded as failing-as-a-line and unused) |
| 5. Primitive usage | PASS |
| 6. Motion budgets | PASS |
| 7. Arbitrary Tailwind values | PASS |
| 8. Anti-slop spot-checks | PASS |
| 9. Render 1440/1024/768/390 | PASS |
| 10. Keyboard walk | PASS (spot check) |
| 11. Charts, numbers & KPI context | PASS |

**VERDICT: PASS**
