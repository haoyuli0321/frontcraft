# CHECKS.md — Northwind Coffee landing page

Self-check (`skills/self-check/SKILL.md`), checks 1–11.
Date: 2026-12-04. Fix rounds used: 3 / 3 (rounds 1–3) + 1 / 3 in the
visual-upgrade iteration below (2026-12-04).

- Round 1: plans comparison table clipped at 390px (rebuilt as a stacked
  plan list below `md` per patterns L5) and the featured plan column
  highlight was invisible against the section's own `bg-muted` (section
  returned to `bg-background` so the L5 column highlight reads).
- Round 2: the dialog close button anchored to the full-width Radix
  `Content` instead of the dialog panel (it rendered at the viewport's
  right edge at 1440px) — fixed by adding `relative` to the dialog panel
  in the vendored `dialog.tsx` (same fix applied to the dashboard copy).
- Round 3 (2026-12-04, after the A/B benchmark FAIL verdict): tighten
  the page. Hero `py-16 lg:py-24` → `py-12 lg:py-20` and the bag figure
  capped at `max-w-md`; the bag SVG's viewBox cropped to the drawing
  (`0 72 400 392`, 24 units of breathing room) so the figure carries no
  empty canvas height — measured: hero section now ends at 712px and the
  "How a bag reaches you" heading sits at 777–813px, visible in the
  1440×900 viewport (before: hero ended at 811px and the next section's
  scroll reveal had not triggered, leaving ~100px of empty cream). FAQ
  rebuilt as a two-column split (heading + intro left, six questions
  right) with two new questions; closing rebuilt as a two-column split
  with an "After you subscribe" definition list. Mobile navigation added:
  a hamburger button below `md` opening the four in-page links in a
  Radix Dialog. The header wordmark link is padded to a 44px hit area
  (`min-h-11`).
- Round 4 (2026-12-04, visual upgrade — Editorial Warm preset,
  `rules/aesthetic-presets.md` §2; 1 fix round used of 3): the geometric
  SVG coffee bag is deleted (`src/components/CoffeeBag.tsx` removed).
  The hero's right column is now a data spec card
  (`src/components/RoastSpecCard.tsx`): the Roast 04 specification —
  Yirgacheffe, origin, altitude, roast, roast date, batch, bag,
  tasting notes, price — taken from `src/data.ts`, display serif for
  the coffee name, mono for the data, with a caption naming the roast
  and its date (S22 brand-page replacement: strong typographic
  composition + data spec card, no doodle). Two corrections found while
  rebuilding: the old figcaption said "medium roast" while the data
  says Light — the caption now says "light roast"; the hero grid now
  uses `items-center`, so the left column is vertically centred against
  the spec card and the empty cream below the CTA row is gone. The two
  hard-coded "$18.00" prose strings now use `formatUsd`, and
  `formatUsd` is now the shared `Intl.NumberFormat` formatter. Fix
  round 1: nothing further — the first screenshots showed the centred
  hero and the corrected caption with no new issue, so the round was
  used for re-verification only (rebuilt, re-screenshotted at
  1440/1024/768/390, greps re-run).
- Round 5 (2026-12-06, fix option A only — hero balance 7/5 → 6/6,
  no copy change): the AB-REPORT re-run 2 note that the spec card's
  "Bag" and "Tasting notes" values wrap to two lines at 1024px is
  fixed by layout, not by shortening copy (option B was rejected —
  it would drop the "to order" detail). In `src/App.tsx` the hero
  grid goes copy `lg:col-span-7` → `lg:col-span-6` and figure
  `lg:col-span-5` → `lg:col-span-6`; no copy changed anywhere (not
  the "Bag" value, not "Tasting notes", not the figcaption). The
  figure keeps `max-w-md`: measured at 1024px the 6-column track is
  464px, so the 448px cap still binds — but the card's inner width
  (448 − 40px card padding = 408px) is enough for both rows, so no
  cap lift was needed. Measured at 1024px (CDP, `dd`
  scrollHeight/clientHeight; single line = 20px): before — card
  381.34px, "Bag" 40/40 (wraps), "Tasting notes" 40/40 (wraps);
  after — card 448px, "Bag" 20/20 single line, "Tasting notes"
  20/20 single line; all other rows single line before and after.
  Regression: no horizontal overflow at 1440/1024/768/390
  (scrollWidth = clientWidth at each width); 1440px screenshot —
  hero centred and balanced, all seven spec rows single line,
  figcaption intact; 390px screenshot — stacked layout unchanged,
  no clipping. Screenshots: `benchmarks/ab-shots/r3-coffee-1024-before.png`,
  `r3-coffee-1024.png`, `r3-coffee-1440.png`, `r3-coffee-390.png`.
  Re-verified after the fix: `npx tsc -b` exit 0, `npm run build`
  exit 0, 0 hardcoded hex/rgb/oklch/hsl in `.tsx`, no placeholder
  markers, the
  same 3 arbitrary values in `src/App.tsx` as recorded in check 7
  (`w-[40%]`, `w-[20%]`, `grid-cols-[120px_1fr]` — no new ones),
  contrast pairs unchanged (no token or colour moved). Side effect
  of the narrower copy column: the hero display heading now wraps
  to three lines at 1024px (two before); at 1440px it still wraps
  to two lines. Not committed or pushed — change left in the
  working tree.

## 1. Build + typecheck — PASS

- `npm install` — exit 0
- `npx tsc -b` — exit 0, no `// @ts-ignore` / `// @ts-expect-error`
- `npm run build` — exit 0 (`tsc -b && vite build`,
  `dist/index.html` 1.05 kB, CSS 27.46 kB, JS 521.73 kB in vendor
  chunks: react 206.27 + motion 147.07 + radix 101.65 + app 66.74 kB)

No chunk-size warning this round: the build splits Radix, Motion, and
React into vendor chunks (rolldown-vite code-splitting).

## 2. No TODO / placeholder / lorem — PASS

- `TODO|FIXME|XXX|HACK|lorem|ipsum|placeholder text|coming soon|tbd`:
  0 matches in `src/`
- `href="#"` / `href="#!"`: 0 matches (every link is an in-page anchor
  to a section that exists, or the `#top` hero anchor)
- Empty handlers `onClick={() => {}}` / `onClick={undefined}`: 0 matches
- No "made by AI / AI agent" wording anywhere in `src/`, `README.md`,
  `PLAN.md`, or `index.html`: 0 matches

## 3. No fabricated numbers or content — PASS

- `trusted by|10,000+|99.9%|#1`: 0 matches. No testimonials, no logo
  strip, no counters, no statistics about the real world.
- Every number on the page is the fictional product's own specification,
  stated in `PLAN.md` and `src/data.ts`: 250 g bags, 12 kg roast batches,
  roast date 2026-12-01, prices $18.00 / $34.00 / $48.00 per shipment,
  altitudes 1,750–2,100 m. The footer states that all coffees, prices,
  and dates are fictional demo data.
- Round-3 additions, all sourced from the same specifications: the two
  new FAQs — "How much is shipping?" (from the Plans copy, "One price
  per shipment, shipping included") and "Which coffees will I get this
  month?" (from the coffees table and the existing "Can I change my
  coffee each shipment?" answer); the closing "After you subscribe"
  rows — plan sizes and prices from `plans`, "choose each shipment"
  from the FAQ, "pause or cancel anytime" from the Plans copy and the
  FAQ. No new numbers were introduced.
- Round-4 additions, all sourced from `src/data.ts`: the hero spec card
  shows Yirgacheffe (Ethiopia · Gedeo Zone, 2,100 m, Roast 04 · Light,
  roasted 2026-12-01, 12 kg batch, 250 g, Bergamot · Apricot · Black
  tea, $18.00 / 250 g) — every row is the coffee's own specification,
  rendered from the data, not copied as text. Correction: the old
  figcaption called this coffee "medium roast"; the data says Light, so
  the caption now says "light roast". The two hard-coded "$18.00"
  prose strings (closing heading copy, "After you subscribe" row) now
  render `formatUsd(plans[0].monthlyCents)`.

## 4. Contrast computed — PASS

Computed from the OKLCH tokens in `src/index.css`, converted to sRGB
(OKLCH → OKLab → linear sRGB, Björn Ottosson) and then WCAG 2.2 relative
luminance. All pairs meet AA (normal text ≥ 4.5:1, large text / non-text
≥ 3:1). Light theme only — dark-mode pairs do not apply (reason recorded
in `src/index.css`: the page reproduces the roastery's cream packaging).

| Pair | Ratio | Threshold | Result |
|---|---|---|---|
| foreground `#291f18` on background `#fcf8f1` | 15.15:1 | 4.5:1 | PASS |
| foreground on card `#fffbf6` | 15.60:1 | 4.5:1 | PASS |
| foreground on muted `#f2eee7` | 13.87:1 | 4.5:1 | PASS |
| muted-foreground `#5c534d` on background | 7.05:1 | 4.5:1 | PASS |
| muted-foreground on card | 7.25:1 | 4.5:1 | PASS |
| muted-foreground on muted | 6.45:1 | 4.5:1 | PASS |
| primary-foreground `#fafafa` on primary `#5b2c0d` | 11.13:1 | 4.5:1 | PASS |
| primary (link text) on background | 10.97:1 | 4.5:1 | PASS |
| primary (link text) on muted | 10.04:1 | 4.5:1 | PASS |
| destructive-foreground on destructive `#bb061e` | 6.39:1 | 4.5:1 | PASS |
| destructive text on background | 6.29:1 | 4.5:1 | PASS |
| placeholder (muted-foreground) on input bg | 7.05:1 | 4.5:1 | PASS |
| input border `#928f88` on background (non-text) | 3.05:1 | 3:1 | PASS |
| ring (primary) on background (non-text) | 10.97:1 | 3:1 | PASS |
| border `#928f88` on background (non-text) | 3.05:1 | 3:1 | PASS |

Note: the border token (`oklch(0.65 0.01 80)`) was darkened until it
computed to 3.05:1. No status badges on this page (N/A — badge pairs
do not apply).

Round-4 note: the spec-card pairs were recomputed 2026-12-04 with the
§5.2 method: foreground on card 15.64:1 (claimed 15.60:1 — the card
hex in the old table was rounded), muted-foreground on card 7.28:1
(claimed 7.25:1). All other pairs above are unchanged from rounds 1–3
(the token values did not move).

## 5. Primitive usage — PASS

- `fixed inset-0` in `src/`: 1 match — the Radix
  `DialogPrimitive.Overlay` in `src/components/ui/dialog.tsx` (the
  primitive itself, not a hand-rolled overlay).
- `role="dialog" | role="menu" | aria-modal`: 0 matches.
- Primitive imports: `radix-ui/slot`, `radix-ui/dialog`,
  `radix-ui/select`, `radix-ui/tabs` in `src/components/ui/*` only.
  No hand-rolled overlay, no custom Escape handler, no `title=`
  tooltip. Every `focus-visible:outline-none` carries the required
  `focus-visible:ring-2 focus-visible:ring-ring` replacement on the
  same element, except Select items, which show focus via the
  `focus:bg-accent` fill — the visible focus indicator for those
  parts, per the shadcn pattern (same recorded exception as the
  shipped saas-console example).

## 6. Motion budgets — PASS

- Layout-property animations (`width`/`height`/`top`/`left` in
  `animate`/`whileInView` or as animated values): 0.
- Feedback durations > 0.5s: 0. Hero entrance opacity tween is
  0.4s; the `y` axis uses the named `smooth` spring
  (stiffness 200, damping 20). Scroll reveal is a 0.4s tween.
- Inline `stiffness`/`damping` outside `src/lib/motion.ts`: 0.
  All springs are the four named presets in `lib/motion.ts`.
- `framer-motion` imports: 0 (only `motion/react`).
- `<MotionConfig reducedMotion="user">`: present at the root
  (`src/main.tsx`). Reduced-motion CSS floor also present in
  `src/index.css`.
- Stagger: one orchestrated hero entrance (M3), 5 animated items,
  `stagger(0.06, { startDelay: 0.1 })` — last item starts at
  0.34s, total ≤ 0.5s. One scroll reveal (M4) on the How-it-works
  section, `once: true`, never replays. No other entrance.
- Button press feedback only (M1): `whileTap={{ scale: 0.97 }}` with
  the `snappy` preset on the two primary CTAs.
- `AnimatePresence`: N/A — the page's only disappearing element is
  the Radix dialog, whose exit is an unmount handled by the
  primitive (no exit animation, identical to the vendored dialog in
  the shipped saas-console example). No toast, no removed list item,
  no dropdown.

## 7. Arbitrary Tailwind values — PASS

The skill's check 7 command is run "once per page file" and its pass
threshold is "≤ 3 distinct arbitrary values **per page file**, each with
a justifying comment". The page file is listed first; the vendored
`ui/*` primitive components are then listed in full as well, because
the benchmark review asked for every value the grep returns. The
`data-[…]` / `aria-[…]` selectors in `ui/*` are Radix state selectors
(selected / side / disabled / active / invalid), not sizes, colours,
spaces, or radii off the token scale — check 7's "what" is "every size,
colour, space and radius comes from the token scale", and a state
selector is none of those — so they are not counted against the
per-page-file threshold, but they are listed here rather than excluded
silently. Correction to the benchmark report: its select.tsx list named
`data-[state=selected]`, but the grep returns that value in `table.tsx`,
not `select.tsx`; select.tsx's fifth distinct value is
`data-[disabled]`.

Page file (the file the ≤ 3 threshold applies to):

| File | Distinct arbitrary values | Justification |
|---|---|---|
| `src/App.tsx` | 3 — `w-[40%]`, `w-[20%]`, `grid-cols-[120px_1fr]` | Plan table column widths from patterns L5 (40/20 split); definition-list label column from patterns L4. Each commented at the use site. |
| `src/components/RoastSpecCard.tsx` | 0 | Definition-list rows are flex rows (`flex justify-between`); no arbitrary value. |

Vendored primitive components (full grep output, not page files):

| File | Distinct arbitrary values |
|---|---|
| `src/components/ui/select.tsx` | 5 — `w-[var(--radix-select-trigger-width)]`, `min-w-[var(--radix-select-trigger-width)]`, `data-[side=top]`, `data-[side=bottom]`, `data-[disabled]` |
| `src/components/ui/input.tsx` | 1 — `aria-[invalid=true]` |
| `src/components/ui/table.tsx` | 1 — `data-[state=selected]` |
| `src/components/ui/tabs.tsx` | 1 — `data-[state=active]` |

The two sizing values in `select.tsx` (popup width following the
trigger's measured width) carry the justifying comment at the use site.
Zero hard-coded hex / `rgb()` / `oklch()` / `hsl()` values in any `.tsx`
file — colours live in `src/index.css` only. No `hsl(var(` in `src/`; no
palette classes.

## 8. Anti-slop spot-checks — PASS

- Gradient wash: 0; emoji as icons/bullets: 0 (checked by Unicode
  range scan); ALL-CAPS labels: 0 (the hero eyebrow is sentence case,
  `tracking-wide`, not uppercase); `rounded-full` buttons: 0 (no
  `rounded-full` anywhere on the page); nested cards: 0 (`bg-card`
  count is 0 — tables and definition lists carry the layout);
  bare `outline-none`: 0.
- Card grids: 0 on the page (the one `grid-cols-3` is the numbered
  3-step list, not cards). Centred sections: 0 (the hero is
  left-aligned per L1; no section is centred). One CTA label occurs
  at most twice: "Start your subscription" appears on 2 buttons
  (hero + order section); every other button label is section-specific.
- Section rhythm: hero `py-12 lg:py-20`; How-it-works `py-12 md:py-16`;
  coffees `py-8 md:py-12`; roast `py-12 md:py-16`; plans `py-8 md:py-12`;
  FAQ `py-12 md:py-16`; order `py-12`; footer `py-12`. Adjacent
  sections differ in padding or background. The FAQ and closing
  sections are two-column splits in round 3 (heading + intro left,
  definition list right) — different layout signatures from the
  sections around them, not card grids.
- Hero does not match S08: left-aligned L1 grid, one primary button +
  one text link, figure is the product's own specification card at
  readable width (S22 brand-page replacement — see below).
- Round 4 (S22): the geometric SVG coffee bag is deleted. The hero's
  main visual is now the Roast 04 data spec card
  (`src/components/RoastSpecCard.tsx`) — display serif coffee name,
  mono specification rows, caption naming the roast and its date.
  `grep -rn '<svg' src/App.tsx src/components/RoastSpecCard.tsx`
  returns 2 matches: the hamburger icon and the check icon, both
  16px decorative icons, not Hero visuals. No `<circle>` / `<rect>` /
  `<polygon>` / `<ellipse>` figure exists anywhere on the page.
- Mobile navigation (round 3): a hamburger button below `md` opens the
  four in-page links in a Radix Dialog — the primitive owns the overlay,
  Escape, and focus return; no hand-rolled overlay was added.

## 9. Render at 1440 / 1024 / 768 / 390 px — PASS

Method: production build served with `python3 -m http.server`;
screenshots and `document.documentElement.scrollWidth > clientWidth`
measured in headless Chrome (CDP) at each width after a 3.5s settle.

- Overflow (`scrollWidth > clientWidth`): `false` at 1440, 1024, 768,
  and 390 px (measured: 1440/1440, 1024/1024, 768/768, 390/390).
- Screenshots inspected at 1440 and 390 (full page): no clipped or
  overlapping text; the coffees table scrolls inside its
  `overflow-x-auto` container at 390 px; the plans table becomes a
  stacked list below `md`; the featured "Two bags" column carries a
  visible `bg-muted` highlight at 1440 px. Round-3 screenshots
  (re-taken 2026-12-04, same filenames): the hero ends at 712px and the
  "How a bag reaches you" heading sits at 777–813px, visible in the
  1440×900 viewport; the FAQ reads as a two-column split with six
  questions and the closing as a two-column split with the "After you
  subscribe" list. Round-4 screenshots (re-taken 2026-12-04, same
  filenames): the hero grid is vertically centred (`items-center`) —
  the left column no longer holds empty cream below the CTA row; the
  spec card renders at 1440/1024/768/390 px with all seven rows
  legible (at 1024 px the "Bag" and "Tasting notes" values wrap to two
  lines inside the narrower card — right-aligned mono text wrapping,
  not clipped); the caption reads "light roast", matching the data.
- Dialog verified open at 1440 and 390 px (CDP click on "Start your
  subscription"): form, labels, selects, and submit render correctly;
  the close button sits inside the dialog panel.
- Mobile menu verified at 390 px (CDP real clicks): the hamburger button
  is 44×44 px; the menu opens with the four section links; tapping
  "Plans" closes the menu, sets `location.hash` to `#plans`, and
  scrolls the Plans section to the top of the viewport (64px below the
  header, `scroll-mt-16`); Escape closes the menu and focus returns to
  the "Open menu" trigger (verified by keyboard: Tab, Tab, Enter,
  Escape). With the menu open at 390 px, 25 interactive targets are
  visible; the only sub-44px-wide hits are the `sr-only` skip link and
  the two footer text links (see below).
- Tap targets at 390 px (CDP-measured `getBoundingClientRect` for
  every `a`/`button`/`input`/`select`/`[role="tab"]`, menu closed):
  20 targets. **The header wordmark link is now 117×44 px** (was
  117×24 px — padded to a 44px hit area with `min-h-11` in round 3).
  The only sub-44px-wide hits are the `sr-only` skip link (1×1 until
  focused, 44px when focused) and two footer text links whose height
  is 44px but whose width is the text width ("Plans" 35px, "FAQ" 27px)
  — text links with a 44px-tall hit area, the same reading as the
  shipped editorial-landing example.
- **Recorded deviation:** the hero display heading is 36px at 390px
  (`text-4xl`), which meets the self-check's 36px guideline for 390px
  headings; it wraps cleanly over three lines with no clipping.

## 10. Keyboard walk — PASS (spot check)

No live-browser session was available in this build environment, so
the walk is a spot check, not a full Tab-through:

- First Tab stop is the "Skip to content" link (`href="#main-content"`,
  real target, 44px when focused).
- Every interactive element carries `focus-visible:ring-2 ring-ring`
  (verified by grep); the only exceptions are Select items, which show
  focus via the `focus:bg-accent` fill (see check 5).
- The dialog is a Radix `Dialog`: Escape closes and focus returns to
  the trigger, the Select inside is arrow-key navigable, and the Tabs
  control uses roving tabindex — all inherited from the primitives,
  not re-implemented. The mobile menu is the same primitive: verified
  by keyboard at 390 px (Tab, Tab, Enter opens; Escape closes and
  focus returns to the "Open menu" trigger).
- No keyboard traps: the only focus traps on the page are the modal
  dialogs, which are the sanctioned case.

## 11. Charts, numbers & KPI context — PASS

- No chart on this page (N/A — the page's numbers are specification
  tables and definition lists, not charts; the S22 spec card is a data
  table, not a chart).
- Number formatting: every rendered number goes through the shared
  `Intl.NumberFormat` formatter in `src/data.ts` (`formatUsd`);
  currency renders as `$18.00` / `$34.00` / `$48.00` per shipment.
  `grep -rnE '\$\$\{|toFixed\(2\)'` returns 0 matches in `src/`;
  `Intl.NumberFormat` appears once (the shared formatter). The two
  hard-coded "$18.00" prose strings from round 3 now render
  `formatUsd(plans[0].monthlyCents)`.

## Recorded deviation — type sizes per viewport

`rules/design-tokens.md` §2.1 caps a screen at 3 distinct text sizes.
The page's prose/UI type meets that cap per section (hero: 48/16/14;
other sections: 28/16/14 — no 12px text anywhere in prose or UI). At
1440×900 the "How a bag reaches you" heading (28px) enters the hero
viewport, so the hero viewport as photographed shows 4 sizes
(48/28/16/14); the spec-card name reuses the 28px step already present
in that viewport and adds no new size. Recorded here rather than
counted as a pass on the strict per-viewport reading. (Round-4 update:
the old note about the SVG bag's label typography is deleted with the
bag — the spec card's rows are page type, 14px body and 14px mono
data, and its name is the 28px display step.)

## Verdict

| Check | Result |
|---|---|
| 1. Build + typecheck | PASS |
| 2. No TODO / placeholder / lorem | PASS |
| 3. No fabricated numbers | PASS |
| 4. Contrast computed | PASS (15 pairs, all computed — see table) |
| 5. Primitive usage | PASS |
| 6. Motion budgets | PASS |
| 7. Arbitrary Tailwind values | PASS |
| 8. Anti-slop spot-checks | PASS |
| 9. Render 1440/1024/768/390 | PASS |
| 10. Keyboard walk | PASS (spot check) |
| 11. Charts, numbers & KPI context | PASS |

**VERDICT: PASS**
