# CHECKS.md — Presentation deck example

Self-check (`skills/self-check/SKILL.md`), checks 1–11, with the
deck adaptations recorded in `skills/presentation-deck/SKILL.md`
§13.
Date: 2026-12-06. Fix rounds used: 1 / 3 (one fix round: the
controls overlay rendered at the top of the viewport because the
`.deck-controls` screen rule was missing from `src/index.css` —
only its print rule existed; the rule was added and the positioned
element was separated from the motion element so no animation can
overwrite the centring transform).

## 1. Build + typecheck — PASS

- `npm install` — exit 0
- `npx tsc -b` — exit 0, no `// @ts-ignore` / `// @ts-expect-error`
- `npm run build` — exit 0 (`tsc -b && vite build`, 449 modules,
  `dist/index.html` 0.95 kB, CSS 17.23 kB, JS 12.20 kB + vendors)

## 2. No TODO / placeholder / lorem — PASS

- `TODO|FIXME|XXX|HACK|lorem|ipsum|placeholder text|coming soon|tbd`:
  0 matches in `src/`, `index.html`, `README.md`, `PLAN.md`
- `href="#"` / `href="#!"`: 0 matches (the deck has no links)
- Empty handlers `onClick={() => {}}` / `onClick={undefined}`:
  0 matches
- No "made by AI / AI agent" wording anywhere in `src/`,
  `README.md`, `PLAN.md`, or `index.html`: 0 matches

## 3. No fabricated numbers or content — PASS

- `trusted by|10,000+|99.9%|#1`: 0 matches. No testimonials, no
  logo strip, no counters, no statistics about the real world.
- Every number on the slides is a frontcraft repo fact, stated in
  `PLAN.md` and sourced on slide 2: 24 anti-slop rules (S01–S24),
  12 safe deck presets, 6 scenario skills including
  presentation-deck, 3 slides in this deck. The "1920 × 1080"
  stage size is a dimension identifier (same precedent as "A5
  148 × 210 mm" in the editorial example), not a formatted count.

## 4. Contrast computed — PASS

Computed from the OKLCH tokens in `src/index.css`, converted to
sRGB (standard OKLCH → linear sRGB) and then WCAG 2.2 relative
luminance. All pairs meet AA (normal text ≥ 4.5:1, large text /
non-text ≥ 3:1). Light theme only — dark-mode pairs do not apply
(reason recorded in `src/index.css`: the deck is a single authored
surface).

| Pair | Ratio | Threshold | Result |
|---|---|---|---|
| foreground on background | 19.80:1 | 4.5:1 | PASS |
| foreground on card | 19.80:1 | 4.5:1 | PASS |
| muted-foreground on background | 4.74:1 | 4.5:1 | PASS |
| muted-foreground on card | 4.74:1 | 4.5:1 | PASS |
| primary-foreground on primary | 17.18:1 | 4.5:1 | PASS |
| primary (link text) on background | 17.93:1 | 4.5:1 | PASS |
| signal red on background (large display words only) | 3.67:1 | 3:1 | PASS |
| signal red rule on background (non-text) | 3.67:1 | 3:1 | PASS |
| border on background (non-text) | 3.23:1 | 3:1 | PASS |
| ring on background (non-text) | 4.74:1 | 3:1 | PASS |

Notes: the signal red (`--deck-signal`, `#ff3300`) is used only
for the 96 px display words on slide 1 and the 64 px numerals on
slide 3 (large text, ≥ 3:1) and for the 4 px rules (non-text,
≥ 3:1) — never for body or small text, where it would fail 4.5:1.
The border token (`oklch(0.65 0 0)`) was darkened until it computed
to 3.23:1. No status badges on this deck (N/A — badge pairs do not
apply). No inputs, so no placeholder pair (N/A).

## 5. Primitive usage — PASS

- `fixed inset-0` in `src/`: 0 matches — no overlays in the
  primitive sense on this deck (no dialog, menu, select, tooltip,
  or popover). The controls overlay is a toolbar of three plain
  buttons, not an overlay component: no `fixed inset-0` scrim, no
  focus trap, no Escape handling to inherit.
- `role="dialog" | role="menu" | aria-modal`: 0 matches.
- Primitive imports: none — no component on this deck needs one.
- The three `focus-visible:outline-none` occurrences (one per
  controls button) each carry the required
  `focus-visible:ring-2 focus-visible:ring-ring` replacement on the
  same element.

## 6. Motion budgets — PASS (one deliberate deck exception, recorded)

- Layout-property animations (`width`/`height`/`top`/`left` in
  `animate`/`whileInView` or as animated values): 0.
- Feedback durations > 0.5 s in `*.tsx`: 0. The overlay fade is
  0.26 s (enter) / 0.2 s (exit) via the named variants in
  `src/lib/motion.ts`.
- **Deliberate deck exception:** the slide entrances are CSS
  (`.reveal`, 0.6 s; blur variant 0.8 s) with stagger delays
  0.1–0.4 s and a sequence landing within 1.0 s of the slide
  change. This is deck motion, not page feedback motion
  (`skills/presentation-deck/SKILL.md` §10): a 0.6 s entrance is
  the deck's single entrance per slide, and it is recorded here as
  the exception. It is never cited as a precedent for a landing
  page or dashboard. The reduced-motion floor settles every
  entrance instantly (0.01 ms animations / 0.2 s transitions).
- Inline `stiffness`/`damping` outside `src/lib/motion.ts`: 0.
  All springs are the four named presets in `lib/motion.ts`.
- `framer-motion` imports: 0 (only `motion/react`).
- `<MotionConfig reducedMotion="user">`: present at the root
  (`src/main.tsx`). Reduced-motion CSS floor also present in
  `src/index.css`.
- `AnimatePresence`: present — wraps the controls overlay (the
  deck's only disappearing element).

## 7. Arbitrary Tailwind values — PASS

- Arbitrary values (`[a-z-]+-[...]`) in `*.tsx`: 0.
- Hard-coded hex / `rgb()` / `oklch()` / `hsl()` in `*.tsx`: 0.
  All colours live in `src/index.css`. Stage type sizes (96/64/28/
  20 px) are plain CSS classes (`.deck-display`, `.deck-title`,
  `.deck-body`, `.deck-small`), not arbitrary values — they are
  stage coordinates, not page-ramp steps.
- No `hsl(var(` in `src/`; no palette classes (`bg-blue-600` etc.).

## 8. Anti-slop spot-checks — PASS

- Gradient wash: 0; emoji as icons/bullets: 0 (Python Unicode-range
  scan over `src/`, the skill, and the pattern file).
- ALL-CAPS labels: 0 (the kicker is lowercase mono; no `uppercase`
  class anywhere).
- `rounded-full` buttons: 0. The prev/next controls are icon-only
  circular buttons (`rounded-full`, allowed by S05); the Reset
  text button and the toolbar container use `rounded-md`.
- Nested cards: 0 (no `bg-card` surfaces on any slide).
- Bare `outline-none`: 0 (see check 5).
- Hero asset (S22): the title slide is strong typographic
  composition (96 px display + one sentence) — no SVG doodle. The
  only SVGs on the deck are the 16 px chevron icons in the controls.
- Glass (S24): no glass on this deck, no `backdrop-blur` utilities
  in any `.tsx` file.
- Slide 2's source caption names the two repo files the numbers
  come from. That is the S07 source citation, not workflow
  metadata: the Phase 2 preview-authenticity rule (no file names
  on a slide) governs style previews, and a source line the rule
  S07 requires is real slide content.

## 9. Render at 1440 / 1024 / 390 px — PASS (with one recorded deviation)

Method: production build served with `vite preview` on port 4181;
screenshots with a temporary CDP driver (not kept in the repo; unique
`CDP_PORT` per run — the shared default port 9333 collided with a
parallel run and stalled; unique ports run in ~3 s) at 1440×900,
1024×768, and 390×844 after a 3 s settle. Screenshots:
`previews/presentation-deck-1440-s1.png`,
`presentation-deck-1440-s2.png`,
`presentation-deck-1440-s3.png`,
`presentation-deck-1024-s1.png`,
`presentation-deck-1024-s2.png`,
`presentation-deck-390-s1.png`,
`presentation-deck-1440-overlay.png`.

- Overflow (`scrollWidth > clientWidth`): `false` at 1440
  (measured 1440/1440 via CDP eval on slide 2).
- All three slides inspected at 1440: no clipped or overlapping
  text; the table on slide 2 fits with room to spare; the red
  numerals on slide 3 clear their titles.
- Slide 2 inspected at 1024: no overflow, no overlap, table
  intact.
- **Recorded deviation:** at 390 px the stage renders as a
  letterboxed 16:9 strip (390×219) with the slide content scaled
  to factor 0.20 — the text is small on the phone screenshot. This
  is the fixed-stage contract, not a failure: the deck never
  reflows, and the 390 px screenshot confirms the stage stays 16:9
  with no clipping, no overlap, and no horizontal overflow. The
  self-check's 36 px heading guideline for 390 px does not apply
  inside a stage (skill §2.1).
- Tap targets at 390 px: the three controls buttons are 44 px
  tall (`h-11`); the toolbar fits the 390 px width. The slide
  content itself has no interactive elements.
- Controls overlay: measured at 1440 (CDP eval) — x 589, width
  262 (centred: (1440 − 262) / 2 = 589), bottom 22 px. Visible
  shortly after load, faded out after 1800 ms idle (the 3 s
  screenshots show no overlay; the 1.2 s screenshot shows it).

## 10. Keyboard walk — PASS

Method: CDP eval dispatching `KeyboardEvent`s on `window` and
reading the DOM after a 400 ms settle. (The real-key driver
a temporary CDP helper (`cdp-keys.mjs`, not kept in the repo) no longer exists — the round-1 helpers were
lost when the runtime was rebuilt — so the events are synthetic;
the handler path, the URL update, and the `slidechange` detail
were all observed, and the limitation is recorded here.)

- ArrowRight from slide 1: active slide becomes 1 (0-based),
  URL becomes `?slide=2`, `slidechange` fires with detail
  `[index 1, previousIndex 0, reason "keyboard"]`.
- `R` from slide 2: active slide becomes 0, URL becomes
  `?slide=1`, `slidechange` fires with `[0, 1, "keyboard"]`.
- `?slide=2` on load opens slide 2 (verified by the CDP eval in
  check 9: active heading "The stage, in numbers", 3 slides, 3
  speaker notes).
- Focus visible: all three controls buttons carry
  `focus-visible:ring-2 focus-visible:ring-ring`.
- No dialogs or menus on this deck (N/A — Escape/focus-return and
  arrow-navigation for menus do not apply). No skip link (N/A —
  the deck has no navigation landmark; Tab order is the three
  controls buttons, in visual order). No keyboard traps.

## 11. Charts, numbers & KPI context — PASS (N/A with reason where noted)

- Main trend chart: N/A — this deck has no chart slide, so there
  is no main chart to classify.
- Every rendered number uses the shared `Intl.NumberFormat`
  formatter (`formatInt` in `src/data.ts`): 24 rules, 12 presets,
  6 skills, 3 slides. 0 hand-built money strings at call sites
  (`$${` / `toFixed(2)`: 0 matches). No currency on this deck.
- The "1920 × 1080" stage size is a dimension identifier, not a
  formatted count (see check 3).

## Verdict

| Check | Result |
|---|---|
| 1. Build + typecheck | PASS |
| 2. No TODO / placeholder / lorem | PASS |
| 3. No fabricated numbers | PASS |
| 4. Contrast computed | PASS |
| 5. Primitive usage | PASS |
| 6. Motion budgets | PASS (deck exception recorded) |
| 7. Arbitrary Tailwind values | PASS |
| 8. Anti-slop spot-checks | PASS |
| 9. Render 1440/1024/390 | PASS (letterbox deviation recorded) |
| 10. Keyboard walk | PASS |
| 11. Charts, numbers & KPI context | PASS (no chart slide — N/A with reason) |

**VERDICT: PASS**
