---
name: self-check
description: "Use at the end of every build, before claiming done — the handover gate. Run the numbered checks in order: build, placeholders, contrast, primitives, motion budgets, arbitrary values, anti-slop, render widths, keyboard walk, charts, accessibility, performance budgets, gate mechanism, copy-lint. No partial passes."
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

Max 3 fix rounds. One round = run all 16 checks, fix every failure,
re-run all 16 checks from check 1. After the third round, stop: if
any check still fails, the verdict is FAIL and the handover is
blocked. Report the failing checks, do not start a fourth round, do
not hand over.

## Executors — run these, paste the verdicts

Three zero-dependency scripts execute the machine-checkable parts of
this gate. Run all three; paste each verdict block into the handover
(check 16). A verdict that cannot be pasted was not run.

- `node scripts/check.mjs <project-dir>` — source checker: the grep
  checks of checks 2, 3, 6, 7, 8 and 15 as one program (34 rules:
  auto rules FAIL, semi-auto rules WARN as candidates for a human to
  confirm). Exit 1 on any FAIL.
- `node scripts/qa.mjs <dist-dir>` — browser QA: screenshots at
  1440/1024/768/390, overflow with offending elements named, console
  and network errors, dead controls, form smoke test, contrast
  sampling, tap targets. Exit 1 on any FAIL. It detects errors; it
  does not judge whether the page is good — that stays with the
  screenshots and the checks below.
- `node scripts/perf.mjs <dist-dir>` — check 13 performance budgets.

The greps printed under each check remain the definition of what is
checked; the executors are how it is run. Where an executor and a
grep disagree, the rule text wins and the executor is wrong — fix
the executor.

## Check 1 — Build + typecheck green

**Coverage:** auto — build and typecheck commands below.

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

**Coverage:** auto — `scripts/check.mjs` (S14, CHK2).

**What:** no unfinished markers, no filler text, no fabricated
content left in the shipped page.

**Commands:**

```bash
grep -rniE 'TODO|FIXME|XXX|HACK|lorem|ipsum|placeholder text|coming soon|tbd|xxx' <src>/
grep -rniE 'href="#"|href="#!"' <src>/
grep -rniE 'onClick=\{\(\) => \{\}\}|onClick=\{undefined\}' <src>/
```

**Executor:** `scripts/check.mjs` runs these as S14 + CHK2, plus the
wider dead-link forms (`href=""`, `href="javascript:..."`).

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

**Coverage:** semi-auto — `scripts/check.mjs` flags candidates (S07); sourcing is manual.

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

**Executor:** `scripts/check.mjs` flags round-stat candidates (S07,
semi-auto WARN); sourcing each one stays manual.

**Pass threshold:** 0 unsourced numbers, 0 unsourced logos, 0
unsourced testimonials.

## Check 4 — Contrast computed for every text/background pair

**Coverage:** semi-auto — `scripts/qa.mjs` samples rendered text; gradient/image pairs and non-text pairs are manual.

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

**Executor:** `scripts/qa.mjs` samples every visible text node in
the rendered page and computes its ratio against the composited
background — that covers the pairs above as actually rendered.
Text over gradients, images or photographs comes back INDETERMINATE:
compute those pairs by hand with the formula above and record them.
Non-text pairs (borders, focus ring, icons) stay manual.

**Pass threshold:** every pair ≥ 4.5:1, except large text and
non-text ≥ 3:1. One pair below threshold is a FAIL. Record the
computed ratios in the handover verdict (check 16).

## Check 5 — Primitive usage (no hand-rolled overlays)

**Coverage:** manual — greps below, read by a human.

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

**Coverage:** semi-auto — `scripts/check.mjs` (CHK6-*); stagger total and MotionConfig presence are manual.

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

**Coverage:** auto — `scripts/check.mjs` (CHK7-*).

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

**Coverage:** semi-auto — `scripts/check.mjs` runs the greppable subset; visual items (S22, glass budgets, openings) are manual.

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
# Pill buttons/badges by default — count; buttons must be rounded-md (--radius-md), not rounded-full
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
- **Glass (S24, `patterns/liquid-glass.md`):** glass lives in the
  token file's `.glass-*` classes, never as a utility in a
  component. Run the greps, then the visual tests at 1440 px and
  390 px, in both themes:

```bash
# Glass utilities in a component file — must be 0
grep -rn 'backdrop-blur\|backdrop-filter' <src>/ --include='*.tsx'
# Glass surfaces on the page — every match must be one of the budgeted
# surfaces (at most 1 glass card, at most 3 glass controls per viewport)
grep -rn 'glass-[a-z]*' <src>/ --include='*.tsx'
```

  - **Budgets:** at most 1 glass card and at most 3 glass controls
    per viewport; 0 glass on a data-dense screen (tables, consoles,
    settings, admin). A second glass card, a fourth glass control,
    or any glass on a dense screen is a FAIL.
  - **Contrast:** text on every glass surface computes to ≥ 4.5:1
    against the lightest backdrop it can sit over **and** against
    the darkest one (the tint is a cover: effective = tint × white
    + (1 − tint) × backdrop). A ratio recorded against one backdrop
    only is a FAIL. Record both numbers in the handover verdict.
  - **Press light:** hover the glass — no light. Rest the pointer
    on it — no light. Press it (pointer down, Space, Enter) — the
    light appears. A light on hover or rest, or a light that
    follows the pointer, is a FAIL.
  - **No hover swell, no pull:** a glass button that grows on hover
    or follows a dragged pointer is a FAIL (S13 stands; frontcraft
    takes neither from the source kit).
  - **Blur caps:** backdrop blur above 12 px on a control, or
    frost above 3 px on a card, is a FAIL.
  - **Badge:** a glass badge with more than one word, or more than
    6 letters, is a FAIL.
  - **Reduced motion:** under reduced motion the glass is static
    (no swell, no press scale, no travelling lens). Frost and tint
    stay. A glass surface that still moves under reduced motion is
    a FAIL.
- **Section openings (S04):** read every section in order. Each
  section opens with one of the twelve openings in S04, at most two
  opening moves per section, never a tracked-caps label above a
  heading. A page where every section opens the same way is
  a FAIL.
- **Scroll narrative (S28, `patterns/scroll-narrative.md`):** at most
  1 scrub narrative per page, and it is the page's only Hero effect;
  5–7 beats; no smooth-scroll library; the still state is the
  finished composition.

```bash
# Smooth-scroll library on a scrub page — must be 0
grep -rn 'Lenis\|lenis' <src>/
# Scroll listeners on a scrub page — at most 1 (the engine's passive target recorder)
grep -rn 'addEventListener("scroll"' <src>/ --include='*.tsx' --include='*.ts'
# animation-timeline — every match sits inside @supports (animation-timeline: view())
# plus prefers-reduced-motion: no-preference plus min-width: 40rem
grep -rn 'animation-timeline' <src>/
```

- **Section grounds (S29, `patterns/section-grounds.md`):** at most
  2 dealt grounds per page, each used once, never on a card, never
  two mutual avoids adjacent, 120px soft fade, tech pages only.
  Body text 7:1 and secondary text 4.5:1, measured on the ground
  result at its worst point and recorded in the page's check record.
  On dark, arcs is button-only in the bottom third.

```bash
# Distinct grounds on the page — at most 2, each used once
grep -rhoE 'ground-(mist|halo|ruled|dots|arcs)' <src>/ --include='*.tsx' | sort | uniq -c
# A ground on a card — must be 0
grep -rn 'ground-' <src>/ --include='*.tsx' | grep -i 'card'
# Grounds built with backdrop-filter — must be 0 (grounds are painted on ::before, S24)
grep -rn 'backdrop-blur\|backdrop-filter' <src>/ --include='*.tsx' --include='*.css'
```

  The pairs table (§5 of the pattern) and the per-page cap are
  checked by reading the grounded sections in order; the contrast
  table is checked in the page's `CHECKS.md`. A ground whose worst
  point fails 7:1 / 4.5:1 is a FAIL.
- **Fonts (S30, `patterns/font-pairing.md`):** every `--font-*`
  token in `tokens.css` carries a comment naming its source and
  licence; every webfont URL in the page resolves to a source
  named there. A family with no recorded licence, or a webfont
  loaded from a URL nobody recorded, is a FAIL.

```bash
# Every --font-* token carries a source + licence comment — read tokens.css
grep -nE '\-\-font-(sans|display|mono)' tokens.css
# Every webfont URL resolves to a source named in tokens.css — must be 0 unrecorded
grep -rnE 'fonts\.googleapis|api\.fontshare\.com|cdn\.fontshare\.com|fonts\.gstatic' src/ index.html
```

- **Motion hero (S22, `patterns/cinematic-hero.md`):** a looping
  video or canvas/WebGL Hero passes only under the cinematic-hero
  contract: a still twin exists (poster == first frame ==
  reduced-motion frame), a pause control is rendered (32px disc,
  12px from the bottom-right of the media), under reduced motion
  no video loads and no loop runs, text sits on a solid token
  surface or is measured ≥ 4.5:1 against both the lightest and
  the darkest frame under it, and the motion is the page's one
  hero effect. A looping Hero with no still twin, no pause
  control, or text floating unmeasured over moving pixels is a
  FAIL.
- **Carousel (S31, `patterns/carousel.md`):** one slide in view,
  at most 24px peek, 3–8 slides, one fixed height for every
  slide; 44px prev/next buttons, dots as buttons with
  `aria-current`, a visible `"n of N"` counter with
  `aria-live="polite"`, Left / Right / Home / End keys; autoplay
  off by default, interval ≥ 5s, pause on hover / focus-within /
  drag / hidden tab, manual navigation stops autoplay until
  Play, a 32px pause disc whenever autoplay is on, never on
  text-heavy slides; off-screen slides carry `inert`; under
  reduced motion the track switches instantly with no autoplay
  and no drag.

```bash
# A carousel interval with no pause control — must be 0
grep -rnE 'setInterval|autoPlay|autoplay' <src>/ --include='*.tsx'
# Every match must sit beside a pause control (aria-pressed + "Pause autoplay")
# and a hover/focus pause.
# Off-screen slides that stay focusable — must be 0
grep -rn 'inert' <src>/ --include='*.tsx'
# Every slide that is not the active slide must carry inert.
```

- **Text swap (M17, `patterns/motion-recipes.md`):** one slot,
  1–3 words per value, at most 4 values, the slot sized to the
  widest value (all values stacked in one grid cell, inactive
  ones `visibility: hidden`); each value visible ≥ 2.5s, swap
  0.3s opacity + 4px rise, no scale, no blur; one pass by
  default ending on the final value, looping only with the M15
  pause control; reduced motion renders the final value
  statically. A swapping word that resizes its line, swaps
  faster than 2.5s per value, or loops with no pause control is
  a FAIL.
- **Copy (S25, `rules/copy.md`):** spot-checked here, fully
  checked in Check 15. The h1 names the category in 2–8 words;
  every button is verb + object from the allowlist, 1–5 words;
  0 ban words in the spot grep below. A page whose h1 is a
  slogan, whose buttons say "Learn more", or whose shipped copy
  contains a C08 ban word is a FAIL.

```bash
# Ban words in shipped copy — must be 0 (spot-check; Check 15 runs the full 47-word lint)
grep -rniE 'delve|tapestry|elevate|unlock|seamless|robust|empower|supercharge|next-generation|world-class|best-in-class|industry-leading|mission-critical|future-proof' <src>/ --include='*.tsx'
```

- **Diagrams (S26, `patterns/diagrams.md`):** spot-checked here,
  fully checked in Check 11. Every figure on the page stays
  inside the complexity budget (≤ 9 nodes, ≤ 12 arrows, ≤ 2
  emphases, ≤ 2 annotations); dumbbell points sit on one shared
  scale and are never moved; slopegraph axes share one
  domain/unit/origin; a waterfall walk reconciles exactly with
  its printed equation. A figure over budget, a moved point, or
  a waterfall that does not reconcile is a FAIL.
- **Focus:** `grep -rn 'outline-none\|outline: none' <src>/` — every
  match must have a visible `:focus-visible` replacement (a `ring`
  class on the same element). A bare `outline-none` is a FAIL.

**Pass threshold:** gradient wash 0; emoji-as-icon 0; ALL-CAPS
labels ≤ 1; `rounded-full` buttons 0; nested cards 0; bare
`outline-none` 0; Hero-asset S22: 0 crude-SVG Heroes; glass S24:
0 `backdrop-blur` utilities in `.tsx`, ≤ 1 glass card and ≤ 3 glass
controls per viewport, 0 glass on data-dense screens, text on glass
≥ 4.5:1 against both backdrops, press light on press only, blur
≤ 12 px on controls and frost ≤ 3 px on cards, glass static under
reduced motion; openings S04: every section opens with one of the
twelve, ≤ 2 moves per section; scroll S28: ≤ 1 scrub narrative,
5–7 beats, no smooth-scroll library, still state is the finished
composition; grounds S29: ≤ 2 dealt grounds per page, each once,
never on a card, never two mutual avoids adjacent, body 7:1 and
secondary 4.5:1 on the ground result, recorded in the check record;
fonts S30: every `--font-*` token names its source and licence,
every webfont URL resolves to a source named in `tokens.css`;
motion hero S22: a looping video or canvas Hero passes only with a
still twin, a pause control, a reduced-motion still, and measured
text contrast; carousel S31: autoplay off by default, interval
≥ 5s, pause control whenever autoplay is on, manual navigation
stops autoplay until Play, 44px prev/next, dots as buttons, live
counter, one slide in view with ≤ 24px peek, 3–8 slides, one
fixed height, off-screen slides `inert`, instant switch under
reduced motion; text swap M17: slot sized to the widest value,
each value ≥ 2.5s, swap 0.3s opacity + 4px rise, one pass by
default, final value static under reduced motion; copy S25: h1 names the
category, buttons verb + object, 0 ban words in the spot grep;
diagrams S26: every figure inside the complexity budget, shared
scales, waterfall reconciles.

## Check 9 — Render at 1440 / 1024 / 768 / 390 px

**Coverage:** semi-auto — `scripts/qa.mjs` screenshots, overflow, console, dead controls, forms, tap targets; looking at the screenshots is manual.

**What:** the page renders correctly at four widths. Screenshot each
width and look at the screenshot — this check is visual, not a grep.

**How:** run `node scripts/qa.mjs <dist-dir>`. It screenshots all
four widths into the report dir and machine-checks overflow (with
the offending elements named), console and network errors, dead
controls, form behaviour, contrast, and tap targets. Then look at
each screenshot yourself and check what a machine cannot:

| Width | What to look for | Fail if |
|---|---|---|
| 1440 px | Content width, section rhythm, hero | Content touches the viewport edge; a section is wider than the content column; hero text wraps mid-word |
| 1024 px | Sidebar collapse, two-column layouts | Sidebar overlaps content; a two-column layout squeezes text below 45 characters per line |
| 768 px | Table scrolling, navigation | The page scrolls sideways; a table is cut off instead of scrolling inside its container; tap targets below 44 px |
| 390 px | Mobile layout, tap targets, overflow | Any horizontal overflow; any text clipped or overlapping; any interactive element smaller than 44 × 44 px; a heading larger than 36 px |

**Tap targets:** qa.mjs measures every interactive element at
390 px. Below 24 × 24 px is a FAIL (WCAG 2.2 AA floor); below
44 × 44 px is a WARN that passes only with a padded hit area
(`min-h-11` on the hit area, not on the visual — S05) recorded in
the verdict. Inline links inside a paragraph are exempt.

**Pass threshold:** qa.mjs verdict PASS (0 FAIL) with every WARN
either fixed or explained in the verdict; 0 clipped or overlapping
elements in any screenshot, judged by looking at them.

**Multi-slot test (container-query components):** a component with
a container query (`patterns/container-queries.md`) is also rendered
in slots of roughly 18rem, 28rem and 42rem at one desktop viewport.
Each slot shows the shape its width demands; identical shapes in
all three slots mean the query never matched (wrapper declaration
first). The narrow slot repeats at 320 px width and 200% zoom with
no horizontal scroll. A component with a container query and no
slot test is unverified.

## Check 10 — Keyboard walk

**Coverage:** manual — keyboard walk; qa.mjs click probe covers dead controls only.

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

**Coverage:** manual — chart and KPI judgement; check.mjs S07 candidates only.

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

**Chart honesty (extension):** for every dumbbell, slopegraph,
and waterfall chart on the page, check one rule per chart against
`patterns/diagrams.md` §7–§9 (normative: `rules/design-tokens.md`
§9.5):

- **Line:** the axis starts at 0 unless the chart states otherwise
  in words on the chart; only labelled points carry dots and values.
- **Bar:** 0-based axis (S21); bar width ≤ 50% of slot; every bar
  value-labelled; the single width satisfying both the source
  ≥ 50% floor and the §9.1 ≤ 50% cap is exactly 50%.
- **Slopegraph:** both axes share one domain, one unit, one origin;
  4–10 series; focal by stroke weight (2.4px vs 1.2px), never by
  colour alone; labels ink/muted on every series; the description
  states the line is a connector, not a trajectory.
- **Dumbbell:** one shared scale; dots r=6; connector ink at 0.55
  (≥ 3:1); smallest inter-dot gap ≥ 16px, never widened by moving
  a point; no row missing an endpoint is imputed.
- **Waterfall:** totals anchored, bridges float on the exact running
  totals (verify in the DOM: each bar's `y`/`height` against the
  running totals); carry lines at the running-total level; the walk
  reconciles exactly and the equation is printed; zero bridges
  dropped and stated, never drawn.
- **Explainer arithmetic:** every derived number (deltas, medians,
  walk totals) is recomputed from the data file and the equation is
  printed with its result.

**Pass threshold:** main trend chart is line/area; 0 thick
saturated bar charts as a main chart; every KPI has trend context;
every rendered number uses the shared formatter; 0 hand-built money
strings at call sites.

## Check 12 — Accessibility, numbered by WCAG 2.2 criterion

**Coverage:** semi-auto — `scripts/qa.mjs` tap targets and label association; the rest is manual.

**What:** the numbered criteria Check 9 (tap targets at 390px) and
Check 10 (keyboard walk) do not name. Each finding cites its criterion
number; a finding with no criterion number is a recommendation, never a
fail.

**Hit areas (2.5.8 AA baseline 24×24 CSS px, or one of its exceptions;
aim 44×44 on touch, 40×40 on desktop where density permits; a 20px
target with a 4px gap passes the spacing exception):**

```bash
# Measure every interactive element at 390px (same screenshot as check 9):
# minimum 24 x 24 CSS px (AA baseline); aim 44 x 44 on touch, 40 x 40 on desktop.
# A 20px target passes only with a 4px gap to every neighbour (spacing exception).
# Extend a small visual target with a pseudo-element; never let extended hit areas overlap.
```

**Focus ring (1.4.11 AA, 2.4.13 AAA target):** a custom ring must reach
3:1 against every adjacent colour it crosses; a 2px solid perimeter
with a 3:1 change of contrast is the 2.4.13 AAA target. A focused
element must never sit fully hidden behind a sticky header, footer, or
banner (2.4.11) — pad the scroller by the sticky chrome's height.
Check 10 already requires a visible ring at every step; this check adds
the 3:1 measurement and the not-obscured rule.

**Submit and errors (forms):** the submit button is not pre-disabled
(validate on submit, focus the first invalid field — see primitives
§9); a destructive confirmation whose label states its one requirement
may keep its button disabled until that is met. `role="status"` carries
non-urgent updates (toasts, result counts); `role="alert"` carries
urgent untied errors and nothing else. A live region for repeated
polite announcements is rendered empty first, then its text updates —
a region mounted together with its text is a FAIL.

**Drag alternative (2.5.7):** every drag has a single-pointer
alternative (buttons or a menu that reorder or move the same item).
A drag with no button alternative is a FAIL.

**Motion over 5s (2.2.2):** moving, blinking, or scrolling content
needs a visible pause control once it lasts more than 5 seconds
(see M15: 32px disc, bottom-right 12px). Auto-updating content needs
one however long it runs.

**Zoom (1.4.4, 1.4.10, viewport):** text survives 200% resize; the
page reflows at 320px width with no horizontal scrolling; never set
`maximum-scale=1` or `user-scalable=no` in the viewport meta.

```bash
grep -rniE 'maximum-scale=1|user-scalable=no' <src>/ index.html 2>/dev/null
# Must be 0 matches.
grep -rn 'role="alert"' <src>/ --include='*.tsx' | head -20
# Read each match: an alert must be an urgent untied error, never a success toast.
```

**Pass threshold:** every interactive element ≥ 24×24 CSS px (or a
documented 2.5.8 exception); focus ring 3:1 against every adjacent
colour; no focused element fully hidden behind sticky chrome; submit
not pre-disabled; live regions split status/alert correctly and the
polite region renders empty first; every drag has a single-pointer
alternative; every motion over 5s has a pause control; 0
`maximum-scale=1` / `user-scalable=no`; text survives 200% resize and
320px reflow with no horizontal scroll.

## Check 13 — Performance budgets

**Coverage:** auto — `scripts/perf.mjs`.

**What:** the page stays inside the transfer, asset, timing, and
WebGL budgets below. This check needs a measurement run (a headless
load at 1440 and 390, median of 3 timing loads); it is not a grep.
The harness is `scripts/perf.mjs` in this repo — zero dependencies,
drives headless Chromium over CDP, injects buffered
PerformanceObservers before navigation, and evaluates exactly the
table below (WARN reported, FAIL blocks):

```bash
node scripts/perf.mjs <dist-dir | url>                 # local profile
node scripts/perf.mjs <dist-dir | url> --profile mobile # Slow 4G + 4x CPU lab profile
```

The mobile profile is live CDP throttling, not a Lighthouse score;
never compare its numbers with Lighthouse simulated-throttling
results. CLS is session-windowed, blocking time is the lab
approximation (sum of long-task time past 50ms) — the script
header states the method; quote it in the verdict.

| Check | WARN | FAIL |
|---|---|---|
| Transfer (text gzipped) | above 1500 KiB | above 3000 KiB |
| Images total / largest single image | above 1200 / 350 KiB | above 2400 / 700 KiB |
| JS parsed / CSS | above 450 / 120 KiB | above 900 / 250 KiB |
| Requests | above 60 | above 110 |
| Font families | — | above 3 (display, body, mono — design-tokens §2.1) |
| Font files / bytes | above 4 / 160 KiB | above 6 / 320 KiB |
| CLS | above 0.1 | above 0.25 |
| FCP / LCP (median) | above 2.5 / 4.5 s | above 4.5 / 8 s |
| Long tasks / blocking time (median) | above 8 / 1.5 s | above 20 / 4 s |
| WebGL contexts live | — | above 4 (hard cap) |
| WebGL contexts made over the whole scroll | above 12 | above 24 |
| Oversized images (natural over 2.2x the shown width) | 1 to 3 | 4 or more |
| `<img>` without width/height (or CSS aspect-ratio) | 1 to 3 | 4 or more |
| `<img>` below the fold and not lazy | 1 to 3 | 4 or more |

Fixes that usually clear a FAIL: at most 4 live WebGL contexts
(one effect or scene plus a dealt moment's own canvas, each showing a
poster first, mounted at load or lazily as its section nears the
screen); still grounds drawn once and kept as a picture; at most 4
font files, preload the regular and the display weight,
`font-display: swap`, only used weights; images AVIF/WebP through
`srcset` at 2x the shown width and no more, hero under 400 KiB, every
other photograph under 250 KiB, lazy + `decoding="async"` below the
first screen, hero eager with `fetchpriority="high"`; reserve space
for images, nav, and counters (no shift); deferred modules, no scroll
listeners, no layout reads in move handlers; import only modules the
page mounts.

**Pass threshold:** 0 FAIL rows in the table above. WARN rows are
reported in the verdict but do not block handover.

## Check 14 — Gate mechanism (waivers, rounds, DONE/OPEN)

**Coverage:** manual — rounds and waiver bookkeeping.

**What:** the 3-round cap from the self-check header is kept, and the
bookkeeping around it is made explicit so a finding judged false has
a recorded path that is not a fix round.

- **Rounds:** a run whose page or waivers changed since the last round
  is a round; a manual re-run of an unchanged page is not. Default
  maximum is 3 rounds. At the last round the gate says once "rounds
  used up": stop fixing, put the open FAILs in the report, finish.
  Every later finish is allowed. A PASS, and the last round's OPEN,
  close the build.
- **Waivers:** a FAIL judged false is waived on the record with three
  fields — the check, the target (one finding, named precisely), and
  a reason of 12+ characters about this page. One waiver covers one
  finding: a target that matches several findings is not a waiver.
  A waived FAIL is printed as WAIVED and goes in the report.
- **Waiver cap:** more than 5 waivers is itself a FAIL — "too many
  waivers: fix instead".
- **Never waivable:** a FAIL in checks 1–13 or 15 that blocks
  handover cannot be waived, only fixed. Waivers exist for findings
  judged false (a grep matched a comment, a contrast pair is
  decorative), not for real failures the builder would rather ship.
  Check 14 is bookkeeping and check 16 is the verdict; neither is
  waivable because neither produces findings.
- **When the user ends it:** only when the user tells the builder to
  stop, or to ship the page as it is, with their words (12+
  characters). The build closes with status DONE, their words, and
  the open FAILs in the report. Never for the builder's own call that
  the page is good enough — that is what the rounds are for.

**Pass threshold:** rounds ≤ 3; waivers ≤ 5, each with a 12+ character
reason naming one finding; 0 waived handover-blocking FAILs; the
verdict records every waiver and every open FAIL.

## Review-method appendix (after checks 12–14, before the verdict)

**13 escalation triggers — HIGH on sight, never averaged down:**
once the owning check confirms one of these, it is HIGH whatever the
surface, and it is exempt from the finding cap — list every one.

1. An interactive control with no accessible name.
2. A keyboard-reachable control with no visible focus indicator.
3. A control or path reachable by pointer but not by keyboard.
4. Motion or auto-playing content that ignores
   `prefers-reduced-motion`.
5. Content or a control clipped, overlapped, or unreachable at 320px
   width or 200% zoom.
6. Body or control text whose rendered contrast pair fails its
   required ratio.
7. State or meaning carried by colour alone.
8. A destructive action with no confirmation, undo, or distinct
   treatment.
9. Truncated content with no way to reach the full value.
10. Content or a control reachable only past a scroll edge or behind
    a disclosure that has no visible cue.
11. An error that names no way to recover from it.
12. A semantic colour used against its meaning (the danger hue on a
    non-destructive action).
13. A state change carried by motion alone, with no colour, icon, or
    label left behind when the animation does not run.

**Fix priority — take the earliest that works:** (1) Delete — a
separator that space would carry, an animation on a high-frequency
interaction, an ARIA attribute a native element makes redundant.
(2) Use the platform — the native element, the native control, or the
browser's own focus ring, in place of a custom rebuild. (3) Reuse what
the project has — an existing token, spacing step, or motion curve,
before any new value. (4) Correct the value — the wrong easing,
radius, gap, or contrast pair, using the exact value the owning rule
gives. (5) Add — a new token, a wrapper, a media query, an ARIA
attribute the platform cannot supply.

**Cap and consolidation:** at most 15 findings per review; a systemic
problem is one finding against its root cause (a token, a shared
component), with every confirmed location listed in the same row —
never one row per component for the same symptom. Never pad toward
the cap; a short review or no findings is a valid result. Triggers
are exempt from the cap.

**Change classification (for reviews of a change, not a page):**
every finding gets one status — Introduced (the change created it),
Regression (the change weakened something previously correct), or
Pre-existing (present before the change and not made worse by it).
Status by cause, not by location: a finding a changed line causes is
Introduced or Regression wherever it surfaces, including an untouched
consumer of a changed token. At most three Pre-existing findings are
reported, highest severity first, stated plainly as not this change's
responsibility, with how many more exist.

## Check 15 — Copy-lint (ban words, stock lines, device counts)

**Coverage:** semi-auto — `scripts/check.mjs` ban words/stock/cast/process/labels; device budgets counted by hand.

**What:** the page's copy passes rules/copy.md: 0 ban words, 0 stock
lines, 0 residue, 0 default-cast or default-company names, 0 process
talk, current year in the copyright line, every device at or under its
C07 budget (over budget is WARN, at or above 2 × budget + 1 is FAIL),
the five rules (C01–C05) hold, and the manual copy checks (rival's
name, sameness across pages, read-aloud, over-correction) ran.

**Commands:**

```bash
# Ban words (rules/copy.md C08) — must be 0 (literal uses stay: a climbing
# harness, bespoke tailoring, a seamless knit, an elevated terrace, a game's realm)
grep -rniE '\b(delve|tapestry|testament to|realm|embark|beacon|multifaceted|paradigm|myriad|plethora|meticulous|intricate|interplay|garner|boasts|elevate|unlock|unleash|empower|harness|supercharge|turbocharge|seamless|effortless|cutting-edge|revolutionary|transformative|holistic|next-level|next-generation|world-class|best-in-class|game-changer|game-changing|state-of-the-art|bespoke|synergy|leverage|reimagine|powerful|robust|nestled|unparalleled|unrivalled|industry-leading|mission-critical|future-proof)\b' <src>/
# Stock lines (rules/copy.md C08) — must be 0
grep -rniE "(in today.s fast-paced world|unlock the power of|the future of .* is here|say goodbye to|whether you.re .* or|join thousands of|trusted by teams worldwide|imagine a world where|ready to transform your|look no further|one-stop shop|made simple|at your fingertips|in just a few clicks|it.s not just a|not only .* but also|here.s the thing|let that sink in)" <src>/
# Default cast and companies (rules/copy.md C09) — must be 0
grep -rniE '\b(Priya|Okafor|Marcus|Dana|Aisha|Lena M\.|Tomas|Nora|Maya|Mara|Theo|Isla|Ines|Jess|Sarah J\.|Elara)\b' <src>/
grep -rniE '\b(Fieldnote|Kestrel|Halcyon|Brightloop|Acme|Northwind|Lumen|Nimbus|Apex|Zenith|Vertex)\b' <src>/
# Process talk (rules/copy.md C09) — must be 0
grep -rniE '(this section shows|below, you.ll find|here are [0-9]+ reasons|we.ve added)' <src>/
# Banned button labels (rules/copy.md C04) — must be 0
grep -rniE '>(Learn more|Read more|Discover|Explore|More|Click here|OK!|Let.s go!|Yes|No)<\/' <src>/ --include='*.tsx'
# Confirmation titles that say nothing (rules/copy.md C11) — must be 0
grep -rniE 'Are you sure' <src>/
```

**How to verify (manual, 5 minutes):** count the devices against the
C07 table (two-fragment headings, number-pair headings, contrast
frames counted across all five forms, negation runs, virtue words
excluding literal uses, dry closers, puns, footer sign-offs, eyebrows,
response-time promises, "Since [year]"). Read the h1 (2–8 words, names
the category), count distinct button labels (at most 10), and confirm
the main action reads identically everywhere and appears at most twice
per screen. Then run the four manual checks from rules/copy.md C14:
(2) a rival's name in the h1, the sub-line, and each heading — a line
that still reads true is rewritten from the fact sheet; (3) first
headings read side by side across the session's pages — a shared
cadence or joke is a tic; (4) read aloud as the client — cut every
sentence they would not say; (5) over-correction — the habit that
replaced the one removed (C09 table). The review note carries the
voice card in one line, every assumed price or hour, and what the
client must supply.

**Pass threshold:** 0 ban words; 0 stock lines; 0 residue; 0
default-cast or default-company names; 0 process talk; copyright year
is the current year; every device at or under its C07 budget, or WARN
with a reason recorded in the review note and nothing at or above the
FAIL count; the five rules (C01–C05) hold; the four manual checks ran
and their findings are fixed or recorded.

## Check 16 — Handover verdict

**Coverage:** manual — verdict assembly; executor verdict blocks pasted in.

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
    hero-asset S22: 0 crude-SVG Heroes; glass S24: 0 backdrop-blur
    utilities in .tsx, ≤ 1 glass card and ≤ 3 glass controls per
    viewport, text on glass ≥ 4.5:1 against both backdrops, press
    light on press only, glass static under reduced motion)
9. Render 1440/1024/768/390 ..... PASS / FAIL
   (qa.mjs verdict pasted below; screenshots looked at;
    0 clipped elements; tap-target WARNs explained)
10. Keyboard walk ................ PASS / FAIL
    (Tab order correct; focus visible; Escape closes dialogs
     and returns focus; menus/selects arrow-navigable;
     skip link present; no traps)
11. Charts, numbers & KPI context  PASS / FAIL
    (main trend chart is line/area; 0 thick saturated bar
     main charts; every KPI has trend context; every number
     uses the shared Intl.NumberFormat formatter;
     currency $1,907.00, integers 224,070)
    (+ honesty ext.: line/bar/slopegraph/dumbbell/waterfall
     rules per §9.5; waterfall reconciles; Explainer
     arithmetic recomputed)
12. Accessibility, numbered ......... PASS / FAIL
   (hit areas >= 24x24 CSS px; focus ring 3:1; no focused element
    hidden behind sticky chrome; submit not pre-disabled;
    status/alert split; polite region rendered empty first;
    drag alternative present; pause control on motion over 5s;
    0 maximum-scale=1 / user-scalable=no; 200% resize and 320px
    reflow clean)
13. Performance budgets ............. PASS / FAIL / WARN-only
   (transfer / images / JS / CSS / requests / fonts / CLS / FCP /
    LCP / long tasks / WebGL within the table; list any WARN)
14. Gate mechanism .................. PASS / FAIL
   (rounds <= 3; waivers <= 5, each 12+ characters naming one
    finding; 0 waived handover-blocking FAILs; waivers listed)
15. Copy-lint ....................... PASS / FAIL
    (0 ban words; 0 stock lines; 0 default-cast/company names;
     0 process talk; every device at or under its C07 budget;
     h1 names the category in 2-8 words; buttons verb + object;
     rival-name, sameness, read-aloud, and over-correction checks ran)

Executor verdicts (paste each block verbatim, with its timestamp):
- check.mjs: <verdict block>
- qa.mjs: <verdict block + screenshot paths>
- perf.mjs: <verdict block>

VERDICT: PASS / FAIL
```

**Rule:** the verdict is PASS only if checks 1–15 are all PASS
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
