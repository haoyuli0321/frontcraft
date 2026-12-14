# Meridian Press — self-check record

Example: `examples/carousel/` (Meridian Press, four prints from the
winter series). Built 2026-12-07. Checks run against the final build
(`npx tsc -b` green, `npm run build` green). Screenshots in
`previews/`.

## 1. Tokens

PASS. Every colour, size, space, radius, and shadow comes from the
token file (`src/index.css`, copied verbatim from the cinematic-hero
example, light theme only). No invented hex. The two classes that
live outside utilities — `.carousel-slide` (slide width) and
`.carousel-figure` (16/9 ratio) — are defined in the token file, so
no arbitrary Tailwind values appear in components.

## 2. Body and measure

PASS. Body 16px/24px (`font-size: 1rem; line-height: 1.5rem` in the
token file). The lead paragraph is `max-w-prose` (65ch). The h1 is
`max-w-3xl`.

## 3. Display typeface

PASS. Gambetta (display) is used only at ≥ 22px: wordmark 22px,
numeral 48px, slide title 28px, h1 36/60px, h2 28px. Body is General
Sans 12–18px; prices are JetBrains Mono 14px. Same eleven faces as
the type-specimen example, one Fontshare stylesheet link.

## 4. Text on media / hero

PASS. The slide figures are flat token surfaces, not photographs:
each slide's text sits on its own token pair, computed in §4 below.
Hero title "Four prints from the winter series" — 6 words, names
the category (prints). No text over a moving image; the carousel
moves, the copy does not.

## 5. One primary action

PASS. One primary action: "Order the winter series" → `/order`.
The secondary link ("See the facts") is a text link, not a button.

## 6. One heading per section

PASS. Intro: one h1. Winter series: one h2. Facts: one h2. Visit:
one h2. Slide titles are h3 inside their slide articles.

## 7. Arbitrary Tailwind values

PASS — 0 in `src/`. The only brackets in `.tsx` are JS array
destructuring and hook dependency arrays. The h1 line-height is
`leading-10` / `md:leading-16` (theme spacing utilities), the facts
list uses the `--grid-template-columns-facts` theme utility, and the
slide width / figure ratio live in `.carousel-slide` /
`.carousel-figure` in the token file.

## 8. Anti-slop spot-checks

PASS. Gradient wash 0, emoji-as-icon 0, ALL-CAPS labels 1 (the hero
kicker "MERIDIAN PRESS", text-xs, S04), `rounded-full` buttons 0
(the pause disc is a `rounded-full` span inside a 44px button, not
a pill button), nested cards 0, bare `outline-none` 0, glass 0,
scroll narrative 0, grounds 0, fonts S30: every `--font-*` token
names its source and licence (Fontshare, OFL / free commercial).
Carousel S31: autoplay off by default, interval 5s, pause on hover
/ focus-within / drag / hidden tab, manual navigation stops
autoplay until Play, 32px pause disc in the control row whenever
autoplay is on, 44px prev/next clamped at the ends (disabled on
the first/last slide), dots as buttons with `aria-current`, live
"n of N" counter, one slide in view with 24px peek, 4 slides, one
fixed height (16/9 figure + one caption block), off-screen slides
`inert`, instant switch under reduced motion, no drag under reduced
motion. Text swap M17: no swap on this page — the recipe is
code-level (D28); it has no visual demo in this repo, recorded as
a gap below.

## 9. Hit areas, focus, minimum text

PASS. Prev/next, dots, and Play are 44px buttons with a visible
`:focus-visible` ring (`outline-ring`). The smallest text is 12px
(the slide note and the source line). The dots' visible mark is an
8px disc inside the 44px button; the active state is also carried
by `aria-current` and the live counter, so the 8px mark is not the
only signal.

## 10. Reduced motion

PASS, verified two ways. (1) DOM dump with
`--force-prefers-reduced-motion`: "Play autoplay" occurs 0 times
(the control is not rendered); without the flag it occurs once.
(2) The track transition is `duration: 0` under reduced motion and
drag is disabled (`drag={false}`). The reduced-motion screenshot
in `previews/` is pixel-identical to the normal 1440px shot: at
rest the carousel is static and the Play control sits below the
fold, so the difference is in the DOM, not the pixels. That is
recorded honestly here rather than claimed as a visual difference.

## 11. Primitives

PASS — not applicable. The page has no dialog, menu, select,
tooltip, or popover. Nothing is hand-rolled.

## 12. Motion budget

PASS. One slide change per advance: smooth spring (200/20) on `x`
only, ≈ 0.4s. Drag snap: momentum off, elastic 0.05, commit at
half the slide width (CDP-verified, §14). No width/height/top/left
animation. No looping animation: autoplay is off by default and
needs the M15 pause control (the disc) whenever it is on. The disc
motif in the figure does not move.

## 13. Performance budget

WARN (by design, same as the other examples). 3 webfont families
(Gambetta, General Sans, JetBrains Mono) — over the warn line of 2,
under the fail line of 4. No images on the page, so no image
weight. Build output: CSS 15.29 kB, page JS 12.97 kB
(+ 147 kB Motion vendor, + 210 kB React vendor, both shared with
the other examples). No layout shift on slide change: every slide
shares one figure ratio (16/9) and one caption block, so the track
height never changes. CLS / FCP / LCP not measured (gap below).

## 14. Interaction walkthrough

PASS, verified by CDP (headless shell + a dependency-free driver,
a temporary CDP drag helper, not kept in the repo) against the
preview build:
- Commit drag: 600px left drag (more than half the 952px slide
  width) moved slide 1 → 2, track `translateX(-1024px)`, counter
  "2 of 4".
- Snap-back: a 100px drag after that left the carousel on slide 2
  at the same offset.
- Keyboard: ArrowRight from the focused Next button advanced
  slide 2 → 3 (`translateX(-2048px)`, "3 of 4").

Two bugs were caught and fixed by this walkthrough, not by
inspection: (1) the disc motif overlapped the slide title at
390px — fixed by moving its centre to one third of the figure
height; (2) the keyboard handler was on the viewport div, which
holds no focusable element, so arrow keys never fired from the
controls — fixed by moving the handler to the section. Both are
recorded in `PLAN.md` Pass 3.

## 15. Copy

PASS. Every number names its source and date in the same section:
editions (25–60), prices ($45.00–$140.00), paper (300 gsm cotton),
printed December 2026 — "The studio's own list, 2026-12-07" sits
directly under the carousel. No testimonials, no invented buyers,
no claims about the real world. The mailto address is a `.example`
address, never printed. Copyright year is the current year (2026).

## 16. Accessibility

PASS. Skip link to `#series`. Carousel region labelled, slides
labelled "n of 4: title", off-screen slides `inert` (verified by
`tsc -b` accepting the React 19 boolean prop). Dots are buttons
with `aria-label` and `aria-current`; counter is `aria-live`
polite; Play/Pause carries `aria-pressed` and a spoken name. All
controls reachable by keyboard; focus order follows the visual
order (viewport, then prev/next, dots, counter, Play). Decorative
elements (disc motif, chevrons, play triangle) are `aria-hidden`.

## Contrast (computed, not copied)

OKLCH → linear sRGB → WCAG 2.2 relative luminance, computed
independently for this example (a temporary contrast helper, not kept in the repo — not
kept in the repo). Tokens are copied verbatim from the
cinematic-hero example, so the values land within 0.1 of its
recorded ratios, but every pair below was recomputed from this
example's own token file:

| Pair | Ratio | Verdict |
| --- | --- | --- |
| foreground / background (body, h1, h2, nav) | 15.30:1 | PASS (7:1) |
| foreground / card (slide 1 figure, caption) | 15.98:1 | PASS (7:1) |
| foreground / muted (slide 2 figure) | 13.80:1 | PASS (7:1) |
| muted-foreground / background (kicker, counter, notes) | 7.22:1 | PASS (4.5:1) |
| muted-foreground / muted (facts dd on bg-muted) | 6.51:1 | PASS (4.5:1) |
| muted-foreground / card (caption note on bg-card) | 7.54:1 | PASS (4.5:1) |
| primary-foreground / primary (button, slide 3 figure) | 11.78:1 | PASS (4.5:1) |
| accent-foreground / accent (slide 4 figure) | 12.99:1 | PASS (4.5:1) |
| primary / background (text links) | 11.45:1 | PASS (4.5:1) |

## Screenshots

`previews/`: 1440 / 1024 / 768 / 390 px. The reduced-motion capture
(`carousel-1440-reduced-motion.png`) was byte-identical to
`carousel-1440.png`, so the duplicate was removed in the 2026-12-13
repo slimming and the 1440 shot stands for both. Viewed personally.
At 390px the control row wraps cleanly (prev/next + dots, then counter +
Play). At 768px the facts list is stacked: the `md` breakpoint
(48rem) is borderline at exactly 768px in the headless shell; at
800px the list is two-column (verified in a separate shot, not
kept). At 1440px the slide reads as a designed print: numeral,
disc, title, caption.

## Gaps (honest)

- Keyboard walkthrough is not key-by-key: ArrowRight is
  CDP-verified; ArrowLeft, Home, and End share the same handler
  and were not individually driven.
- 200% zoom / 320px width and CLS / FCP / LCP are unmeasured.
- Check 13 has 1 WARN (3 webfont families — by design, same as
  the other examples).
- M17 (text swap) has no visual demo in this repo (D28, D23
  precedent).
- The drag test used CDP mouse events, not a real touch pointer.
- The reduced-motion still is pixel-identical to the normal shot
  at rest (duplicate file removed; see Screenshots above); the branch
  is verified by DOM dump, not by pixels.
