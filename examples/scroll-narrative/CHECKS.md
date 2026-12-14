# CHECKS.md — Northline Traverse scroll-narrative example

Self-check (`skills/self-check/SKILL.md`), checks 1–7 and 9.
Date: 2026-12-06. Fix rounds used: 3 / 3.

- Round 1: self-check greps — 3 all-caps labels (S04), 3 distinct
  arbitrary values, footer/hero text links without a 44px hit area.
  Fixed: beat eyebrows keep title case without `uppercase` (only the
  hero kicker stays all-caps); h2s use the `text-28` theme utility;
  the spec list uses a 12-column grid; the active beat dot's fill
  moved to a `.beat-dot-active` class in the token file.
- Round 2: screenshots — the pinned track rendered 7.8vh tall instead
  of 780vh (`trackHeightVh` returned viewport-heights instead of vh
  units), so the sticky stage collapsed and the scene bled behind the
  spec section. Fixed the unit conversion, rebuilt, re-shot.
- Round 3: screenshots — the zoomed camera bled over the copy column
  on desktop, and on a phone the dashed trail struck through the beat
  body copy. Fixed: the scene container clips overflow, and on a phone
  it occupies the top three fifths with the copy below it. Tap-target
  padding (`py-3`) added to the hero text link and footer links.

## 1. Build + typecheck — PASS

- `npm install` — exit 0
- `npx tsc -b` — exit 0, no `// @ts-ignore` / `// @ts-expect-error`
- `npm run build` — exit 0 (`tsc -b && vite build`, 457 modules,
  `dist/index.html` 1.07 kB, CSS 21.12 kB, JS 47.25 kB + vendors)

## 2. No TODO / placeholder / lorem — PASS

- `TODO|FIXME|XXX|HACK|lorem|ipsum|placeholder text|coming soon|tbd`:
  0 matches in `src/`
- `href="#"` / `href="#!"`: 0 matches (every link is a page anchor
  that exists, or `/order`)
- Empty click handlers: 0 matches (every button has a handler or is a
  real link; the six beat buttons scroll to their beat)

## 3. No fabricated numbers — PASS

- Displayed numbers are the fictional product's own specification,
  recorded as such in `README.md` and the footer: 38 cm, 210 g,
  3 sections, $86. No customers, no testimonials, no stats, no
  claims about the real world.
- The remaining number matches are spring constants in
  `src/lib/motion.ts` (400/30, 300/12, 200/20, 120/14), scrub-engine
  constants in `src/lib/scrub.ts` (1.3, 0.08, 0.18, 0.02, 0.008),
  and SVG coordinates — none of them is displayed copy.

## 4. Contrast computed — PASS

Tokens are copied verbatim from the editorial-landing example
(`src/index.css`, same OKLCH values), so the ratios computed there
(2026-12-04, standard OKLCH → linear sRGB, then WCAG 2.2 relative
luminance) transfer unchanged. Light theme only — dark-mode pairs do
not apply (reason recorded in `src/index.css`).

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

Notes: no status badges on this page (N/A — badge pairs do not
apply). No inputs, so no placeholder pair (N/A). The beat status line
(`text-xs text-muted-foreground`) sits over the pale ridge at the
foot of the stage; the ridge is near-paper, so the pair stays at
6.48:1 (muted text on muted, per the table above) — one trail dash
can touch the left edge of the line on desktop,
which is recorded as a cosmetic nit below, not a contrast failure.

## 5. Primitive usage — PASS

- `fixed inset-0` in `src/`: 0 matches — no overlays on this page at
  all (no dialog, menu, select, tooltip, or popover).
- `role="dialog" | role="menu" | aria-modal`: 0 matches.
- Primitive imports: `radix-ui/slot` in `src/components/ui/button.tsx`
  only (Button `asChild` / `Slot`, per `rules/primitives.md` §2).
  The single `focus-visible:outline-none` (in `button.tsx` and on the
  beat buttons) carries the required `focus-visible:ring-2
  focus-visible:ring-ring focus-visible:ring-offset-2` replacement on
  the same element.

## 6. Motion budgets — PASS

- Layout-property animations: 0. The scrub drives `transform` and
  `opacity` only (camera layer, parallax layers, pole segments, beat
  copy), through a rAF loop — never `width`, `height`, `top`, or
  `left`.
- Feedback durations above 0.5s: 0. The hero entrance is 0.4s with
  0.06s stagger, 5 items, first-child delay 0.1s — total 0.34s ≤ 0.5s.
- Inline springs outside `lib/motion.ts`: 0. `framer-motion` imports: 0.
- `MotionConfig reducedMotion="user"` present in `src/main.tsx`.
- `AnimatePresence`: none — there are no disappearing elements on
  this page (no dialog, toast, or removed list item), so N/A with
  this reason.
- Scrub smoothing is the engine's fixed 0.18 per frame
  (`src/lib/scrub.ts`); the scroll-to-progress map is linear, per the
  pattern's handoff contract. One passive scroll listener records the
  target; the rAF loop owns every write. No smooth-scroll library
  (`Lenis`: 0 matches).
- Reduced motion: `matchMedia("(prefers-reduced-motion: reduce)")`
  renders the still state — the section becomes a stacked list with
  the scene shown once fully extended, no scrub, no sticky pin, no
  video loaded (there is none). Verified by code inspection; the
  screenshot harness has no reduced-motion emulation, so no
  reduced-motion screenshot was taken — recorded here, not claimed.

## 7. Arbitrary Tailwind values — PASS

- Arbitrary values (`[a-z-]+-[...]`) in `*.tsx`: 0.
- Hard-coded hex / `rgb()` / `oklch()` / `hsl()` in `*.tsx`: 0.
  All colours live in `src/index.css`. Off-default-scale type steps
  (22px, 28px) and exact tracking (−0.03em display, 0.12em kicker)
  are theme tokens (`--text-22`, `--text-28`, `--tracking-display`,
  `--tracking-kicker`). The active beat dot's fill is the
  `.beat-dot-active` class in the token file.
- No `hsl(var(` in `src/`; no palette classes (`bg-blue-600` etc.).

## 8. Anti-slop spot-checks — PASS

- Gradient wash: 0; emoji as icons/bullets: 0 (checked by a Unicode
  range scan over `src/`, since the grep `-P` form fails on this
  machine's grep).
- ALL-CAPS labels: 1 — the hero kicker only ("Northline · Traverse
  pole"). Beat eyebrows are title case, not all-caps.
- `rounded-full`: only on the beat spec tags (label pills, allowed
  by S05). No `rounded-full` button.
- Nested cards: 0 — there are no cards on this page at all.
- Bare `outline-none`: 0 (every match carries a `focus-visible:ring`
  replacement).
- Hero asset (S22): the hero carries no visual; the scrub scene is a
  progress-driven SVG (data-bound: pole extension and camera follow
  the scroll) with a caption in the still state — not a geometric
  doodle.
- Glass (S24): none on this page.
- Scrub-specific: 1 scrub narrative (the page's single Hero effect),
  6 beats (5–7), 0 dealt moments, 0 big scenes, 0 smooth-scroll
  libraries, 1 scroll listener (the engine's passive target
  recorder). Track height 780vh = 6 × 1.3 vh (measured: section
  7,020px at a 900px viewport; document 8,562px).

## 9. Render at 1440 / 1024 / 768 / 390 px — PASS

Method: production build served with `vite preview`; screenshots and
`document.documentElement.scrollWidth > clientWidth` measured in
headless Chrome (CDP) at each width after a 3s settle. Beat states
were confirmed through the beat status line (each screenshot's
`aria-live` text read back from the page).

- Overflow (`scrollWidth > clientWidth`): `false` at 1440, 1024, 768,
  and 390 px (measured: 1440/1440, 1024/1024, 768/768, 390/390).
- Screenshots inspected during the build (captures not retained in
  the repo; names below omit the `scroll-narrative-` prefix):
  - `1440-hero.png` — hero renders, no clipping.
  - `1440-beat2.png` — "Beat 2 of 6: Pull, click, locked", pole
    partly extended, dot 2 active.
  - `1440-beat4.png` — "Beat 4 of 6: Cork that stays put", pole fully
    extended, camera zoomed (scale 1.45), dot 4 active, scene clipped
    to the right column.
  - `1440-beat6.png` — "Beat 6 of 6: Take the Traverse", camera back
    to rest, dot 6 active.
  - `1024-beat4.png` — same beat, clean 5/12–7/12 split, no overlap.
  - `390-beat4.png` — 9:16 composition: scene in the top three
    fifths, copy below on plain paper, no strikethrough, dot 4 active.
  - `390-hero.png` — hero renders, no overflow.
- Tap targets at 390 px (CDP-measured `getBoundingClientRect` for
  every `a`/`button`): all visible targets ≥ 44 px tall (wordmark
  44, header Order 44 via `min-h-11`, hero CTA 48, text link 44 via
  `py-3`, beat dots 44 via `min-h-11 min-w-11`, close CTA 48,
  footer links 44 via `py-3`). The only sub-44px hit is the `sr-only`
  skip link (1×1 until focused, 44px when focused) and the `md:`-only
  header nav links (0×0, hidden at 390 px).
- Heading size at 390 px: the hero `h1` is 48px — the same as the
  editorial-landing example's `h1` at 390 px (shipped precedent for a
  display heading); section headings are 28px and beat titles 36px.
- One transient harness failure: the first 1024 px capture errored in
  the CDP driver (no page output); the immediate retry succeeded with
  the correct beat state. Not a page fault.
- Cosmetic nit (not a failure): on desktop the status line at the
  foot of the stage can touch the dashed trail where the trail
  crosses the stage's lower-left corner. The text stays readable
  (muted text over the near-paper ridge, above 7:1); only the dash
  touches one glyph edge.

## 10. Keyboard walk — NOT RUN

No live-browser keyboard walk was available in this session (the
screenshot harness drives CDP navigation and screenshots only, with
no key-event input). What was verified instead: DOM order is the
visual order (skip link first, header, hero, beat buttons, close,
footer); every interactive element is a native `<button>` or `<a>`
with a visible `:focus-visible` ring class; there are no dialogs,
menus, or traps on the page. A live Tab walk is still owed before
this example is presented as fully gated.

## 11. Charts, numbers & KPI context — N/A

No charts and no KPIs on this page. The displayed numbers are static
product-spec strings from the data file ("38 cm", "210 g",
"3 sections", "$86"), not values formatted from data at render time,
so no shared `Intl.NumberFormat` formatter applies; no hand-built
money strings exist at call sites.
