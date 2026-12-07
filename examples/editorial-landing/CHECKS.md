# CHECKS.md — Fieldnotes editorial landing page

Self-check (`skills/self-check/SKILL.md`), checks 1–7 and 9, plus §10,
the S29 section-grounds record (2026-12-07).
Date: 2026-12-04. Fix rounds used: 2 / 3 (round 1: tap-target
padding at 390px and exact display/kicker tracking tokens; round 2:
section grounds demo — mist on `#features`, arcs on `#order`,
2026-12-07).

## 1. Build + typecheck — PASS

- `npm install` — exit 0
- `npx tsc -b` — exit 0, no `// @ts-ignore` / `// @ts-expect-error`
- `npm run build` — exit 0 (`tsc -b && vite build`, 455 modules,
  `dist/index.html` 0.70 kB, CSS 20.90 kB, JS 415.50 kB)

## 2. No TODO / placeholder / lorem — PASS

- `TODO|FIXME|XXX|HACK|lorem|ipsum|placeholder text|coming soon|tbd`:
  0 matches in `src/`
- `href="#"` / `href="#!"`: 0 matches (every footer/nav link is a page
  anchor that exists, or `/order`)
- Empty handlers `onClick={() => {}}` / `onClick={undefined}`: 0 matches
- No "made by AI / AI agent" wording anywhere in `src/`, `README.md`,
  `PLAN.md`, or `index.html`: 0 matches

## 3. No fabricated numbers or content — PASS

- `trusted by|10,000+|99.9%|#1`: 0 matches. No testimonials, no logo
  strip, no counters, no statistics about the real world.
- Every number on the page is the fictional product's own specification,
  stated in `PLAN.md` and the copy: 120 gsm stone paper, 96 pages
  numbered 1–96, A5 148 × 210 mm, sewn binding opening to 180°,
  5 transect stations (T1–T5) with bearings 315–326°, map scale
  1:2,500, scale bar 0–50 m, export formats GeoJSON/SVG/PDF,
  starter kit $48, replacement notebooks $18, generic-notebook
  price range $12–$30 (stated as a range for the category, not a
  claim about a named product). The generic column is labelled as
  describing "the usual waterproof notebook sold for field work".

## 4. Contrast computed — PASS

Computed from the OKLCH tokens in `src/index.css`, converted to sRGB
(standard OKLCH → linear sRGB) and then WCAG 2.2 relative luminance.
All pairs meet AA (normal text ≥ 4.5:1, large text / non-text ≥ 3:1).
Light theme only — dark-mode pairs do not apply (reason recorded in
`src/index.css`: the page reproduces the notebook's paper surface).

| Pair | Ratio | Threshold | Result |
|---|---|---|---|
| foreground on background | 15.37:1 | 4.5:1 | PASS |
| foreground on card | 16.07:1 | 4.5:1 | PASS |
| foreground on muted | 13.83:1 | 4.5:1 | PASS |
| muted-foreground on background | 7.20:1 | 4.5:1 | PASS |
| muted-foreground on card | 7.52:1 | 4.5:1 | PASS |
| muted-foreground on muted | 6.48:1 | 4.5:1 | PASS |
| primary-foreground on primary | 11.79:1 | 4.5:1 | PASS |
| primary (link text) on background | 11.47:1 | 4.5:1 | PASS |
| secondary-foreground on muted | 13.83:1 | 4.5:1 | PASS |
| accent-foreground on muted | 13.83:1 | 4.5:1 | PASS |
| destructive-foreground on destructive | 6.37:1 | 4.5:1 | PASS |
| border on background (non-text) | 3.02:1 | 3:1 | PASS |
| ring on background (non-text) | 4.36:1 | 3:1 | PASS |

Notes: the border token (`oklch(0.65 0.01 95)`) was darkened until it
computed to 3.02:1. No status badges on this page (N/A — badge pairs
do not apply). No inputs, so no placeholder pair (N/A).

## 5. Primitive usage — PASS

- `fixed inset-0` in `src/`: 0 matches — no overlays on this page at all
  (no dialog, menu, select, tooltip, or popover).
- `role="dialog" | role="menu" | aria-modal`: 0 matches.
- Primitive imports: `radix-ui/slot` in `src/components/ui/button.tsx`
  only (Button `asChild` / `Slot`, per `rules/primitives.md` §2).
  No hand-rolled overlay, no custom Escape handler, no `title=`
  tooltip. The single `focus-visible:outline-none` (in `button.tsx`)
  carries the required `focus-visible:ring-2 focus-visible:ring-ring
  focus-visible:ring-offset-2` replacement on the same element.

## 6. Motion budgets — PASS

- Layout-property animations (`width`/`height`/`top`/`left` in
  `animate`/`whileInView` or as animated values): 0.
- Feedback durations > 0.5s: 0. Hero entrance opacity tween is
  0.4s; the `y` axis uses the named `smooth` spring
  (stiffness 200, damping 20).
- Inline `stiffness`/`damping` outside `src/lib/motion.ts`: 0.
  All springs are the four named presets in `lib/motion.ts`.
- `framer-motion` imports: 0 (only `motion/react`).
- `<MotionConfig reducedMotion="user">`: present at the root
  (`src/main.tsx`). Reduced-motion CSS floor also present in
  `src/index.css`.
- Stagger: one orchestrated hero entrance, 5 animated items,
  `stagger(0.06, { startDelay: 0.1 })` — last item starts at
  0.34s, total ≤ 0.5s. No scroll reveals, no hero effect beyond
  the entrance, no looping animation.
- Button press feedback only: `whileTap={{ scale: 0.97 }}` with the
  `snappy` preset on the two primary CTAs.
- `AnimatePresence`: N/A — the page has no disappearing elements
  (no dialog, toast, menu, or removed list item).

## 7. Arbitrary Tailwind values — PASS

- Arbitrary values (`[a-z-]+-[...]`) in `*.tsx`: 0.
- Hard-coded hex / `rgb()` / `oklch()` / `hsl()` in `*.tsx`: 0.
  All colours live in `src/index.css`. Off-default-scale type steps
  (22px, 28px) and exact tracking (−0.03em display, 0.12em kicker)
  are theme tokens (`--text-22`, `--text-28`, `--tracking-display`,
  `--tracking-kicker`), verified present in the built CSS.
- No `hsl(var(` in `src/`; no palette classes (`bg-blue-600` etc.).

## 8. (not requested for this milestone — recorded for completeness)

- Gradient wash: 0; emoji as icons/bullets: 0 (checked by Unicode
  range scan); ALL-CAPS labels: 1 (hero kicker only, "Fieldnotes ·
  Trail survey"); `rounded-full` buttons: 0; nested cards: 0
  (4 `bg-card` surfaces, none nested); bare `outline-none`: 0.
- Section grounds (S29, added 2026-12-07 — see §10): `ground-mist`
  1 use (`#features`), `ground-arcs` 1 use (`#order`) — 2 distinct
  grounds, each once; 0 grounds on a card; 0 `backdrop-blur` /
  `backdrop-filter` in `src/`.

## 9. Render at 1440 / 1024 / 768 / 390 px — PASS (with one recorded deviation)

Method: production build served with `vite preview`; screenshots and
`document.documentElement.scrollWidth > clientWidth` measured in
headless Chrome (CDP) at each width after a 2.5s settle.

- Overflow (`scrollWidth > clientWidth`): `false` at 1440, 1024, 768,
  and 390 px (measured: 1440/1440, 1024/1024, 768/768, 390/390;
  the 15px deltas at the three larger widths are the scrollbar, with
  `scrollWidth == clientWidth` in each case).
- Hero renders at every width (h1 opacity 1, text "Notes taken on the
  trail become the map."). Screenshots inspected at all four widths:
  no clipped or overlapping text; the comparison table wraps inside
  its `overflow-auto` container at 390 px.
- Tap targets at 390 px (CDP-measured `getBoundingClientRect` for
  every `a`/`button`): all visible targets ≥ 44 px tall. The only
  sub-44px hits are the `sr-only` skip link (1×1 until focused, 44px
  when focused) and the `md:`-only header nav links (0×0, hidden at
  390 px). Header Order button is 44px (`min-h-11`); hero and order
  CTAs are 48px (`h-12`); text links and footer links carry `py-3`
  hit areas.
- **Recorded deviation:** the hero display heading is 48px at 390px
  (`text-5xl`), from the brief's explicit 48/60/72px display spec
  (patterns L1). The self-check's 36px guideline for 390px headings
  is a heuristic against clipping; the 390px screenshot shows the
  heading wrapping cleanly over four lines with no clipping or
  overlap, so the page is recorded PASS on the check's actual
  criterion (no clipped/overlapping text, no overflow).

## 10. Section grounds (S29) — PASS

Date: 2026-12-07. Fix round 2 / 3.

- **Tech scope:** this is a product page with a technical subject — a
  trail-survey notebook system whose companion app exports GeoJSON,
  SVG, and PDF — so it is dealt as tech under
  `patterns/section-grounds.md` §1. The reasoning is recorded here,
  not assumed.
- **Deal discipline (S29, pattern §4–5):** 2 dealt grounds, each once
  — mist on `#features`, arcs on `#order`. Allowed pair (mist+arcs);
  not neighbours — `#compare` sits between them. No ground on a card
  (the figure on `#features` keeps its flat `bg-card` fill; no glass
  on a grounded section). No two strong neighbours, no loud ground
  (both weight 1, calm). 120px soft fade top and bottom, no added
  rule to mark the change. `#order` is the page's one centred section
  (S11); no other section is centred.
- **Contrast on the ground result** (pattern §6, computed the §5.2
  way — OKLCH → linear sRGB → WCAG 2.2; the ratio is measured over
  the washed / ringed background at its worst point, never on the
  flat token underneath):

| Ground | Pair | Ratio | Floor | Result |
|---|---|---|---|---|
| mist on `#features` (muted base), strongest radial 48% | body | 12.27:1 | 7:1 | PASS |
| mist, strongest radial 48% | secondary | 5.79:1 | 4.5:1 | PASS |
| mist, 48%+42% overlap (upper bound, both radials at full strength) | body / secondary | 11.57:1 / 5.46:1 | 7:1 / 4.5:1 | PASS |
| arcs on `#order` (background base), ring line | body / secondary | 14.36:1 / 6.78:1 | 7:1 / 4.5:1 | PASS |
| arcs, light pools | body / secondary | 14.27:1 / 6.74:1 | 7:1 / 4.5:1 | PASS |
| arcs, ring with the mask removed (bound) | secondary | 5.74:1 | 4.5:1 | PASS |

- **Wash hue direction:** the wash hues are light tints of the forest
  accent (L 0.85 / 0.78, hue 155 and its +30° neighbour 185), defined
  as `--ground-hue` / `--ground-hue-2` / `--ground-hue-3` in
  `src/index.css`. Flat baselines for reference: body on muted
  13.80:1, secondary on muted 6.51:1 — the mist wash costs secondary
  text 6.51:1 → 5.79:1 and still clears the floor.
- **Classes live in the token file** (`src/index.css`, `.ground-*`),
  the way S24 glass lives in `.glass-*` classes. No
  `backdrop-blur` / `backdrop-filter` in `src/`: 0 matches. No
  two-stop linear gradient as a section background: 0 (the only
  `linear-gradient` uses are the 120px edge-fade masks).
- **Grounds are static:** no motion, no reduced-motion branch needed
  (S09).
- **Gap (recorded, not hidden):** halo, ruled, and dots are documented
  in `patterns/section-grounds.md` with full recipes but are not
  demoed visually on this page — no existing section needs them.
- **Screenshots:** `previews/fieldnotes-grounds-features-1440.png`,
  `previews/fieldnotes-grounds-order-1440.png`,
  `previews/fieldnotes-grounds-features-390.png`,
  `previews/fieldnotes-grounds-order-390.png` (2026-12-07).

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
| 9. Render 1440/1024/768/390 | PASS (one deviation recorded above) |
| 10. Section grounds (S29) | PASS |

**VERDICT: PASS**
