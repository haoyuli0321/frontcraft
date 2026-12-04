---
name: self-check
description: Use at the end of every build, before claiming done — the handover gate. Run the numbered checks in order: build, placeholders, contrast, primitives, motion budgets, arbitrary values, anti-slop, render widths, keyboard walk. No partial passes.
---

# Self-check

The handover gate. Run every check, in order, before claiming a page
is done. A check is PASS or FAIL — there are no partial passes, no
"mostly fine", no "will fix later". A page that fails one check is not
done, however good it looks.

Run from the project root (the directory containing `package.json`).
`<src>` means the source directory (`src/` for Vite examples). Adjust
the path if the project uses a different one. Every command below is
runnable as written; a command that returns matches where the
threshold is 0 is a FAIL.

## Fix-round cap

Max 3 fix rounds. One round = run all 11 checks, fix every failure,
re-run all 11 checks from check 1. After the third round, stop: if
any check still fails, the verdict is FAIL and the handover is
blocked. Report the failing checks, do not start a fourth round, do
not hand over.

## Check 1 — Build + typecheck green

**What:** the project compiles and type-checks with zero errors and
zero warnings treated as errors.

**Commands:**

```bash
npm run build
npx tsc -b
```

**Pass threshold:** both commands exit 0. Any error output is a FAIL.
A build that succeeds with a TypeScript error suppressed by
`// @ts-ignore` or `// @ts-expect-error` is a FAIL — remove the
suppression and fix the type.

## Check 2 — No TODO / placeholder / lorem in shipped code

**What:** no unfinished markers, no filler text, no fabricated
content left in the shipped page.

**Commands:**

```bash
grep -rniE 'TODO|FIXME|XXX|HACK|lorem|ipsum|placeholder text|coming soon|tbd|xxx' <src>/
grep -rniE 'href="#"|href="#!"' <src>/
grep -rniE 'onClick=\{\(\) => \{\}\}|onClick=\{undefined\}' <src>/
```

**Pass threshold:** 0 matches for every pattern. Notes:

- A `placeholder="e.g. acme"` attribute value is allowed (it is an
  example value, not filler text); the grep above does not match it
  because it matches the two-word phrase `placeholder text`, not the
  attribute name. A `placeholder` attribute whose value is the
  field's own name (e.g. `placeholder="Email"`) is a FAIL — visible
  label required, see check 8.
- `href="#"` is a FAIL in every case, including the footer. A link
  with no destination is deleted, not shipped.
- A button with an empty handler is a FAIL. Every button has a
  handler or is a real link.

## Check 3 — No fabricated numbers or content

**What:** every number, logo, quote and statistic on the page has a
real source in the brief, the data model, or the live data.

**Commands:**

```bash
grep -rniE 'trusted by|10,?000\+ (users|customers)|99\.9%|#1' <src>/
grep -rnoE '[0-9]+(\.[0-9]+)?%|[0-9]{2,}(,[0-9]{3})*\+?' <src>/ --include='*.tsx' | head -50
```

**How to verify (manual, 2 minutes):** read the output list. For
each number, point at its source: the brief, the data passed to the
component, or a computed value from real data. A number with no
source is a FAIL — delete it or source it. Counters must count a real
value; a counter that counts a made-up number is a FAIL.

**Pass threshold:** 0 unsourced numbers, 0 unsourced logos, 0
unsourced testimonials.

## Check 4 — Contrast computed for every text/background pair

**What:** every text/background pair on the page meets WCAG AA:
≥ 4.5:1 normal text, ≥ 3:1 large text (≥ 24 px, or ≥ 18.66 px bold)
and non-text (input borders, focus indicators, standalone icons).
Values are computed, never asserted. 4.49:1 fails 4.5:1 — do not
round.

**How to compute:** relative luminance
`L = 0.2126R + 0.7152G + 0.0722B` on linearised sRGB (channel
`c = c_srgb / 255`; if `c_srgb ≤ 0.04045`, `c = c_srgb / 12.92`,
else `c = ((c_srgb + 0.055) / 1.055) ^ 2.4`). Ratio =
`(L1 + 0.05) / (L2 + 0.05)`, lighter over darker. Run this for every
pair — do not eyeball it:

```bash
node -e '
const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
const lum = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a, b) => { const l1 = lum(...a), l2 = lum(...b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
console.log("foreground on background:", ratio([FOREGROUND_R, FOREGROUND_G, FOREGROUND_B], [BACKGROUND_R, BACKGROUND_G, BACKGROUND_B]).toFixed(2) + ":1");
'
```

Replace the `FOREGROUND_*` / `BACKGROUND_*` values with the RGB
values of each pair from the token file. For OKLCH tokens, convert
to sRGB first (read the computed value from the browser devtools
computed style, or from the project's token output). A faster
equivalent: paste each pair into a contrast checker (e.g.
WebAIM Contrast Checker) and record the ratio — the requirement is
that the number is computed, not which tool computes it.

**Which pairs:** list every text token against every background it
sits on. Minimum set: body text on page background, body text on
card background, muted text on page background, muted text on card
background, primary button text on primary background, link text on
page background, status badge text on badge background (one pair per
status colour), placeholder text on input background, heading text
on every background it appears on. Placeholder text is not exempt.

**Pass threshold:** every pair ≥ 4.5:1, except large text and
non-text ≥ 3:1. One pair below threshold is a FAIL. Record the
computed ratios in the handover verdict (check 12).

## Check 5 — Primitive usage (no hand-rolled overlays)

**What:** every Dialog, Menu, Select, Tooltip and Popover composes a
Radix Primitive (`radix-ui/*`) or Base UI (`@base-ui/react/*`).
Hand-rolled overlays are the single most common accessibility
regression in generated UI.

**Commands:**

```bash
# Files that render an overlay-looking fixed element
grep -rn 'fixed inset-0' <src>/ | grep -v 'radix-ui' | grep -v '@base-ui'
# State booleans that smell like a hand-rolled modal/menu
grep -rniE 'useState<boolean>\(\)|useState\(false\)' <src>/ --include='*.tsx' | grep -iE 'open|menu|modal|dialog|dropdown|tooltip|popover'
# Overlay roles or ARIA the primitive already sets — duplicating them is a bug
grep -rn 'role="dialog"\|role="menu"\|aria-modal' <src>/ --include='*.tsx'
# Imports: every overlay component must come from a primitive package
grep -rn 'from "radix-ui\|from "@radix-ui\|from "@base-ui/react' <src>/ --include='*.tsx'
```

**How to verify (manual):** for each `fixed inset-0` match, open
the file: if the element is a Radix `Dialog.Overlay` / `Content` or
a Base UI `Backdrop` / `Popup` (or is rendered inside one), it
passes. If it is a plain `<div>` driven by a local `useState`
boolean, it is a FAIL — rebuild it on the primitive. For each
`role="dialog"` / `aria-modal` match: if it sits on a primitive's
`Content`, delete the duplicate (FAIL until removed); if it sits on
a hand-rolled element, rebuild on the primitive (FAIL).

**Pass threshold:** 0 hand-rolled overlays; 0 duplicated `role` /
`aria-modal` attributes; every overlay component's import is from
`radix-ui` or `@base-ui/react`. One exception: a plain `title`
attribute is allowed only on non-interactive content; a tooltip on
interactive content must be the primitive.

## Check 6 — Motion budgets

**What:** every animation is inside the budgets from
`skills/micro-interactions/SKILL.md`: named presets only,
durations 0.2–0.5 s, transform/opacity only, stagger total ≤ 0.5 s,
reduced-motion branch present.

**Commands:**

```bash
# Layout properties animated — must be 0
grep -rnE 'animate=\{\{[^}]*\b(width|height|top|left)\b|whileInView=\{\{[^}]*\b(width|height|top|left)\b' <src>/
grep -rnE '"(width|height|top|left)":' <src>/ --include='*.tsx'
# Durations above 0.5s for feedback motion — must be 0
grep -rnE 'duration:\s*0\.[6-9]|duration:\s*[1-9]' <src>/ --include='*.tsx'
# Inline spring objects instead of the named preset — must be 0
grep -rnE 'stiffness:\s*[0-9]+|damping:\s*[0-9]+' <src>/ --include='*.tsx' | grep -v 'lib/motion'
# Old import — must be 0
grep -rn 'from "framer-motion"\|from .framer-motion.' <src>/
# Reduced-motion root wrapper — must be ≥ 1
grep -rn 'MotionConfig reducedMotion="user"' <src>/
# AnimatePresence for disappearing elements — every conditional overlay/list item must have one
grep -rn 'AnimatePresence' <src>/ --include='*.tsx'
```

**How to verify (manual):** for each `duration:` match above
0.5 s, confirm it is a deliberate exception with a comment (a
page-level hero effect up to 1 s is allowed only if it is the
page's single hero effect and has a reduced-motion branch);
otherwise it is a FAIL. For stagger: find every `stagger(0.06` /
`staggerChildren: 0.06` and compute `(N - 1) × 0.06 + startDelay`
for its list; total > 0.5 s is a FAIL. For `AnimatePresence`: list
every conditional element that disappears (dialog, toast, removed
list item, dropdown) and confirm each has an `AnimatePresence`
parent; one without is a FAIL. For reduced motion: confirm every
looping or canvas effect has a branch settling to its final state
(`useReducedMotion()` or a `prefers-reduced-motion` media query);
one without is a FAIL.

**Pass threshold:** 0 layout-property animations; 0 feedback
durations > 0.5 s; 0 inline spring objects outside `lib/motion`;
0 `framer-motion` imports; ≥ 1 `MotionConfig reducedMotion="user"`;
stagger total ≤ 0.5 s per sequence; every disappearing element
wrapped.

## Check 7 — Arbitrary Tailwind values ≤ 3 per page

**What:** every size, colour, space and radius comes from the token
scale. An arbitrary value (`p-[13px]`, `w-[137px]`) requires a
comment justifying why the scale cannot express it.

**Command (run once per page file):**

```bash
grep -rhoE '[a-z-]+-\[[^]]+\]' <src>/pages/<PageName>.tsx | sort | uniq -c | sort -rn
grep -rhoE '#[0-9a-fA-F]{3,8}\b|rgb\(|rgba\(|oklch\(|hsl\(' <src>/ --include='*.tsx'
```

**Pass threshold:** ≤ 3 distinct arbitrary values per page file,
each with a justifying comment on the line above it; 0 hard-coded
hex / `rgb()` / `oklch()` / `hsl()` values inside any `.tsx` file
(colours live in the token file only). One arbitrary value without
a comment is a FAIL.

## Check 8 — Anti-slop spot-checks

**What:** the page does not match any banned cheap-AI-page pattern
from `rules/anti-slop.md`. Each sub-check is a grep or a count.

**Commands:**

```bash
# Purple/blue gradient wash as a background — must be 0
grep -rniE 'gradient.*(purple|blue|violet|indigo)|from-purple|from-blue|via-purple|via-blue|to-purple|to-blue' <src>/
# Emoji as icons or bullets — must be 0 (search the common ranges in source)
grep -rnP '[\x{1F300}-\x{1FAFF}\x{2600}-\x{27BF}\x{2B00}-\x{2BFF}]' <src>/ --include='*.tsx'
# ALL-CAPS label above a heading — at most 1 on the whole page
grep -rniE 'uppercase.*tracking|tracking.*uppercase' <src>/ --include='*.tsx'
# Pill buttons/badges by default — count; buttons must be rounded-md (6px), not rounded-full
grep -rn 'rounded-full' <src>/ --include='*.tsx'
# Nested cards — a card class inside a card class — must be 0 (manual: see below)
grep -rn 'bg-card' <src>/ --include='*.tsx'
# S22 — crude geometric SVG doodle as the Hero's main visual — must be 0 (manual: see below)
grep -rn '<svg' <src>/components/Hero* <src>/app/page.tsx 2>/dev/null
grep -rnE '<(circle|rect|polygon|ellipse)' <src>/components/Hero* 2>/dev/null | wc -l
```

**How to verify (manual):**

- **Gradient wash:** 0 matches. A gradient used as a 1 px border
  highlight or inside a single hero effect is allowed only if it is
  the page's one hero effect; a gradient background is a FAIL.
- **Emoji:** 0 matches. An emoji in a user-generated content string
  (a testimonial quote) is allowed; an emoji as an icon, bullet or
  button label is a FAIL.
- **ALL-CAPS labels:** at most 1 on the whole page, and it must say
  something specific (a version, a category, a date). A label above
  every heading is a FAIL.
- **Pills:** `rounded-full` appears only on status badges and label
  pills. A `rounded-full` button is a FAIL.
- **Nested cards:** open every file with a `bg-card` match; a card
  rendered inside another card is a FAIL. A card grid where every
  section is an identical card is a FAIL — rebuild at least one
  section with a different layout signature.
- **Hero asset (S22):** open the Hero at 1440 px. The Hero's main
  visual is a FAIL when it is an illustration built only from
  geometric SVG primitives (`<circle>`, `<rect>`, `<polygon>`,
  `<path>`) with no `<text>`, no `<image>`, no data-bound value —
  and the Hero has no `<table>`, no captioned product figure, and
  no photographic `<img>`. A product page passes with a
  high-fidelity miniature interactive UI / structural figure; a
  brand page passes with strong typographic composition, a data spec
  card, or real photography — each with a caption. A decorative SVG
  at icon size (16–20 px) is not a Hero visual and does not fail.
- **Focus:** `grep -rn 'outline-none\|outline: none' <src>/` — every
  match must have a visible `:focus-visible` replacement (a `ring`
  class on the same element). A bare `outline-none` is a FAIL.

**Pass threshold:** gradient wash 0; emoji-as-icon 0; ALL-CAPS
labels ≤ 1; `rounded-full` buttons 0; nested cards 0; bare
`outline-none` 0; Hero-asset S22: 0 crude-SVG Heroes.

## Check 9 — Render at 1440 / 1024 / 768 / 390 px

**What:** the page renders correctly at four widths. Screenshot each
width and look at the screenshot — this check is visual, not a grep.

**How:** serve the built page (`npm run preview` or the framework's
equivalent) and screenshot at 1440, 1024, 768 and 390 px (browser
devtools device toolbar, or a headless screenshot). Look at each
screenshot and check:

| Width | What to look for | Fail if |
|---|---|---|
| 1440 px | Content width, section rhythm, hero | Content touches the viewport edge; a section is wider than the content column; hero text wraps mid-word |
| 1024 px | Sidebar collapse, two-column layouts | Sidebar overlaps content; a two-column layout squeezes text below 45 characters per line |
| 768 px | Table scrolling, navigation | The page scrolls sideways; a table is cut off instead of scrolling inside its container; tap targets below 44 px |
| 390 px | Mobile layout, tap targets, overflow | Any horizontal overflow; any text clipped or overlapping; any interactive element smaller than 44 × 44 px; a heading larger than 36 px |

**Tap-target measurement:** on the 390 px screenshot, measure every
button, link and input: minimum 44 × 44 px. A 36 px button on mobile
is a FAIL unless its hit area is padded to 44 px (`min-h-11` on the
hit area, not on the visual).

**Overflow check (runnable):**

```bash
# In the browser console at each width:
document.documentElement.scrollWidth > document.documentElement.clientWidth
```

**Pass threshold:** the console expression is `false` at all four
widths; 0 clipped or overlapping elements in any screenshot; 0 tap
targets below 44 px at 390 px.

## Check 10 — Keyboard walk

**What:** the page is fully operable by keyboard, with visible focus
at every step.

**How (manual, 3 minutes):** starting from the address bar, press
Tab through the whole page. Record what you observe:

1. **Tab order** follows the visual order (top to bottom, left to
   right). A focus jump to an unrelated part of the page is a FAIL.
2. **Focus visible:** every focused element shows a 2 px ring with
   2 px offset (`ring-ring`). An element that receives focus with no
   visible ring is a FAIL.
3. **Dialogs:** open each dialog with the keyboard, press Escape —
   the dialog closes and focus returns to the trigger that opened it.
   A dialog that does not close on Escape, or that leaves focus lost
   in the page, is a FAIL.
4. **Menus and selects:** open with Enter/Space, navigate with arrow
   keys, select with Enter, close with Escape. Arrow keys that do
   nothing on a menu is a FAIL (the primitive owns this — if it
   fails, the component is not actually using the primitive; see
   check 5).
5. **Skip link:** a "Skip to content" link is the first Tab stop on
   pages with navigation. Missing on a page with a sidebar or topbar
   is a FAIL.
6. **No keyboard traps:** Tab never gets stuck inside a component
   that is not a dialog. A trap outside a dialog is a FAIL.

**Pass threshold:** all six items pass. One failure is a FAIL.

## Check 11 — Charts, numbers & KPI context

**What:** the page's main trend chart is a line/area chart (not a
thick saturated bar chart), every KPI carries trend context, and
every rendered number is formatted with the shared
`Intl.NumberFormat` formatter. Normative spec:
`rules/design-tokens.md` §9; console application:
`skills/saas-dashboard/SKILL.md` ("Charts & numbers").

**Commands:**

```bash
# Hand-built money strings at call sites — must be 0 outside the single shared formatter
grep -rnE '\$\$\{|toFixed\(2\)' <src>/ --include='*.tsx' --include='*.ts'
# The shared formatter exists — must be >= 1 on any page that renders a number
grep -rnE 'Intl\.NumberFormat' <src>/ --include='*.ts' --include='*.tsx'
# Bar-chart components (read each match: is it the main chart, or a categorical/auxiliary chart?)
grep -rniE 'barchart|bar-chart|<rect' <src>/ --include='*.tsx' | head -30
```

**How to verify (manual):**

- **Main chart type:** identify the page's main chart (the largest
  chart, or the one the KPI strip describes). It is a line chart
  (1.5–2 px stroke) or an area chart (same line + ≤ 12% opacity
  fill). A bar/column chart as the main chart for a time series is
  a FAIL. Bars pass only as a categorical/discrete comparison
  (≤ ~8 categories, bar ≤ 50% of slot, 0-based axis per S21, every
  bar value-labelled) or as an auxiliary proportional bar list
  showing a different cut of the data.
- **Chart colour:** every series colour used as a line/marker
  computes to ≥ 3:1 against the chart background (§9.2 table:
  light `--chart-4` / `--chart-5` and dark `--chart-1` fail as
  lines and are fill-only). A failing colour used as a line is a
  FAIL.
- **KPI trend context:** read every KPI. Each has one of: a delta
  against a named period (`+12.4% vs prior 14 days` — sign, value,
  and period), a sparkline, or one sentence of context. A bare
  number with a label is a FAIL. A bare `+12.4%` with no baseline
  is a FAIL.
- **Number formatting:** read every rendered number. Integers carry
  thousands separators (`224,070`); currency renders as
  `$1,907.00`, never `$1907.00`; percentages carry at most one
  decimal and name their baseline. One unformatted number is a
  FAIL. A formatted string stored in the data file (instead of
  formatted at the render site) is a FAIL.

**Pass threshold:** main trend chart is line/area; 0 thick
saturated bar charts as a main chart; every KPI has trend context;
every rendered number uses the shared formatter; 0 hand-built money
strings at call sites.

## Check 12 — Handover verdict

Fill in this template and paste it into the handover. Every line is
PASS or FAIL. No partial passes, no "N/A" unless the check genuinely
does not apply (e.g. check 4's status-badge pairs on a page with no
status badges — write "N/A — no status badges on this page" and say
why).

```
HANDOVER VERDICT — <page name> — <date>
Fix rounds used: <n> / 3

1. Build + typecheck ............ PASS / FAIL
   (commands: npm run build, npx tsc -b — both exit 0)
2. No TODO / placeholder / lorem  PASS / FAIL
   (0 matches for all three grep patterns)
3. No fabricated numbers ........ PASS / FAIL
   (0 unsourced numbers / logos / testimonials)
4. Contrast computed ............ PASS / FAIL
   (list every pair and its computed ratio)
   - body on page background: __:1 (≥ 4.5:1)
   - body on card background: __:1 (≥ 4.5:1)
   - muted on page background: __:1 (≥ 4.5:1)
   - muted on card background: __:1 (≥ 4.5:1)
   - primary button text on primary: __:1 (≥ 4.5:1)
   - link on page background: __:1 (≥ 4.5:1)
   - status badge text on badge: __:1 per status colour (≥ 4.5:1)
   - placeholder on input: __:1 (≥ 4.5:1)
5. Primitive usage .............. PASS / FAIL
   (0 hand-rolled overlays; 0 duplicated role/aria-modal)
6. Motion budgets ............... PASS / FAIL
   (0 layout-property animations; 0 durations > 0.5 s;
    0 inline springs; 0 framer-motion imports;
    MotionConfig present; stagger total ≤ 0.5 s)
7. Arbitrary Tailwind values .... PASS / FAIL
   (≤ 3 per page, each commented; 0 hard-coded colours in .tsx)
8. Anti-slop spot-checks ......... PASS / FAIL
   (gradient wash 0; emoji-as-icon 0; ALL-CAPS labels ≤ 1;
    rounded-full buttons 0; nested cards 0; bare outline-none 0;
    hero-asset S22: 0 crude-SVG Heroes)
9. Render 1440/1024/768/390 ..... PASS / FAIL
   (no overflow at any width; 0 clipped elements;
    0 tap targets < 44 px at 390 px)
10. Keyboard walk ................ PASS / FAIL
    (Tab order correct; focus visible; Escape closes dialogs
     and returns focus; menus/selects arrow-navigable;
     skip link present; no traps)
11. Charts, numbers & KPI context  PASS / FAIL
    (main trend chart is line/area; 0 thick saturated bar
     main charts; every KPI has trend context; every number
     uses the shared Intl.NumberFormat formatter;
     currency $1,907.00, integers 224,070)

VERDICT: PASS / FAIL
```

**Rule:** the verdict is PASS only if checks 1–11 are all PASS
(or N/A with a stated reason). One FAIL anywhere makes the verdict
FAIL and blocks handover. If the verdict is FAIL after fix round 3,
stop and report the failing checks — do not start a fourth round.

## Failure modes

| Symptom | Cause | Fix |
|---|---|---|
| Check 1 fails on a type error hidden by `// @ts-ignore` | Suppression instead of a fix | Remove the suppression, fix the type, re-run from check 1 |
| Check 4 fails on muted text at 3.8:1 | Muted token too light | Darken the muted token until it computes to ≥ 4.5:1; never lower the threshold |
| Check 5 fails on a `fixed inset-0` div | Hand-rolled overlay | Rebuild on the Radix or Base UI primitive; re-run from check 1 |
| Check 6 fails on a 0.8 s duration | Motion written by feel | Cut the duration to 0.2–0.5 s or import the named preset |
| Check 9 fails at 390 px only | Desktop-first layout | Fix the mobile layout (overflow, tap targets) — do not hide the problem with `overflow-hidden` on the page |
| Check 10 fails on Escape | Dialog is hand-rolled or the primitive is misused | Use the primitive's `Dialog` (Escape and focus return are inherited, not implemented) |
| Third fix round still fails | The design is fighting the checks | Stop. Report the failing checks. Do not hand over and do not start a fourth round |
