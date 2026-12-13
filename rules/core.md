# frontcraft core — the always-loaded kernel

The whole mandatory pre-read, with `AGENTS.md`, one preset file, and
one scenario skill. Everything else in `rules/` and `patterns/` is
reference — read it when a trigger below fires. Bans are one line
each here; full text with replacements is `rules/anti-slop.md`, and
`scripts/check.mjs` enforces the machine-checkable subset.

## Build order (do not reorder)

1. Pick exactly one preset (below); record it in the plan and token
   header. Read only that preset's file.
2. Write the token file before any component.
3. Load exactly one scenario skill. Copy pattern Good forms; do not
   invent a layout a pattern covers.
4. Build, then type-check. Both green.
5. Run the self-check gate (below). Max 3 fix rounds; a failing
   page is not done, however good it looks.

## Token discipline (essentials)

- Detect the Tailwind major first: v4 = OKLCH + `@theme inline`;
  v3 = space-separated HSL + `hsl(var(--…))`. The two never mix.
  Record the version in line 1 of the token file.
- One colour system only: Radix 12-step roles (1–2 backgrounds,
  3–5 interactive, 6–8 borders, 9–10 solids, 11–12 text) or shadcn
  semantic pairs. No hard-coded hex/palette class in components.
  Max 1 accent per page.
- Type ramp: 12/14/16/18/22/28/36/48/64 px, max 3 sizes per screen.
  Weights 400 body, 500 labels/buttons, 600 headings, 700 hero only.
- Spacing: 4px base. Max 3 arbitrary values per page (`p-[13px]`),
  each with a justification comment; a 4th fails.
- Radius: one `--radius` token (6/8/10px), derive sm/md/lg/xl.
  Buttons/inputs/cards `rounded-md`. Max 3 radius values per page.
- Breakpoints: sm 640, md 768, lg 1024, xl 1280, 2xl 1536. No
  horizontal scroll at 390px; `overflow-x: hidden` on body is a
  failure — fix the layout.
- Motion: named springs only, once in `lib/motion.ts` — `snappy`
  400/30, `bouncy` 300/12, `smooth` 200/20, `gentle` 120/14.
  Durations 0.2–0.5s, exits faster. Transform/opacity only. Stagger
  0.06s, total ≤ 0.5s. Reduced-motion branch mandatory; import from
  `motion/react`, never `framer-motion`.

## The 32 bans (one line each; full text `rules/anti-slop.md`)

- S01 No purple/blue gradient wash background; one solid surface
  token per section, accent on one element per viewport.
- S02 No emoji as icons or bullets; one inline SVG per item,
  16/20px, `currentColor`, `aria-hidden`.
- S03 Max 1 card grid per page; other sections differ in ≥2 of
  columns, alignment, background, content type.
- S04 Max 1 ALL-CAPS label per page, hero only, ≤3 words. Section
  openings vary — twelve ways in, ≤2 moves per section.
- S05 Buttons `rounded-md`; `rounded-full` only for labels, avatars,
  icon circles. Hit area ≥44px touch, 40px desktop.
- S06 No nested cards; inside a card use `border-t` rows, `divide-y`
  lists, or a `bg-muted` inset.
- S07 Every number names source + date in-section. No source →
  `data-fill` slot (≤2/page), never invented.
- S08 No generic centred hero; pick one hero structure.
  Full-height hero is `min-h-[100dvh]`, never `h-screen`.
- S09 Exactly 2 font families + 1 mono, roles recorded. Display
  tracking −0.02/−0.03em; body line length 45–75ch.
- S10 Contrast computed, never asserted: text ≥4.5:1, large and
  non-text ≥3:1, placeholder ≥4.5:1. 4.49:1 fails.
- S11 Rhythm: hero `py-16 md:py-24`, standard `py-12 md:py-16`,
  dense `py-8 md:py-12`. Max 1 centred section.
- S12 Resting cards: border + `bg-card`, no shadow. `shadow-sm`
  hover on link cards, `shadow-lg` overlays. ≤3 elevations.
- S13 Hover changes background/opacity only, 0.2s. No
  `hover:scale-*` except one icon button at 1.05.
- S14 Zero unfinished markers/filler in shipped code. Unwritten
  copy → delete the section, do not ship it.
- S15 Max 3 feature items, differing in ≥2 of type/length/layout;
  titles name a concrete capability.
- S16 No trust-logo strip. Max 1 named customer case with a
  verifiable link, else no section.
- S17 Headings: solid token + size/weight step. Gradient text one
  word only, heading already ≥2 size steps up.
- S18 No blurred gradient blobs or glow orbs. Separate sections
  with `border-t`, a `bg-muted` surface, or a 1px frame.
- S19 Max 2 primary buttons, labels verb + object. Other section
  endings use a text link or nothing.
- S20 No fabricated testimonials. Real quote = name, role, company,
  date, verifiable link, one specific fact. Max 1.
- S21 Bar/column axis starts at 0; truncation only with mark +
  axis text + every bar value-labelled.
- S22 No crude geometric SVG doodle as the hero visual. Real UI
  miniature, data spec card, or captioned photography.
- S23 No rebuilding a site without rights. Record rights basis and
  terms check, dated, before any fetch.
- S24 Glass is a material: three grades, ≤1 card + ≤3 controls per
  viewport, 0 on dense screens, `.glass-*` token classes only.
- S25 Copy discipline: 0 ban words, stock lines, cast names,
  process talk. H1 names the category (2–8 words); buttons verb +
  object from the allowlist. Full spec `rules/copy.md`.
- S26 Honest diagrams: ≤9 nodes, ≤12 arrows, shared scales,
  waterfall reconciles exactly. Full spec `patterns/diagrams.md`.
- S27 Merged into S04 (section openings).
- S28 Scroll narrative: ≤1 scrub narrative, only hero effect, 5–7
  beats, no smooth-scroll library, still = finished frame.
- S29 Section grounds: ≤2 per page, each once, never on a card,
  body text 7:1 on the ground result.
- S30 No font without recorded source + licence in `tokens.css`;
  webfont URLs resolve to a named source.
- S31 Carousel: autoplay off by default (≥5s, pause control), 44px
  prev/next, dots + counter, off-screen `inert`, reduced-motion
  instant switch.
- S32 Mobile nav reachable: visible links or labelled ≥44px toggle
  (`aria-expanded`/`aria-controls`); Escape closes, focus returns.

## Pick one preset (P0)

Bans alone converge on a bare white page with a blue button. No two
categories ship the same canvas, primary, radius, type treatment.

- SaaS console / dashboard / admin → `rules/presets/precision-saas.md`
- Brand / editorial landing, food & drink → `rules/presets/editorial-warm.md`
- Developer tool, dark console → `rules/presets/dark-technical.md`
- Clean precise grid, one red signal → `rules/presets/swiss-modern.md`
- Literary editorial, cream + crimson → `rules/presets/paper-and-ink.md`
- Paperwork / stationery voice (pilot) → `rules/presets/paper-desk.md`
- Type-led editorial → `rules/presets/type-specimen.md`

Nearest row if none matches; record why. Read only the chosen file.
P0 test: `rules/aesthetic-presets.md`.

## Pick one scenario skill

- Landing / marketing → `skills/landing-page/SKILL.md`
- Dense product UI → `skills/saas-dashboard/SKILL.md`
- Motion → `skills/micro-interactions/SKILL.md`
- Presentation deck → `skills/presentation-deck/SKILL.md`
- Rebuild an existing site → `skills/website-rebuild/SKILL.md`
  (rights check first; source design is the spec)

## The gate (executors first, judgement second)

```bash
node scripts/check.mjs <project-dir>   # source rules, 34 checks
node scripts/qa.mjs <dist-dir>         # browser QA, 4 widths
node scripts/perf.mjs <dist-dir>       # performance budgets
```

Fix every FAIL, re-run, max 3 rounds. Then finish
`skills/self-check/SKILL.md` (16 checks; executors cover the machine
parts, you cover keyboard walk, chart honesty, copy devices, and
looking at the screenshots). Paste each verdict block into the
handover — a verdict that cannot be pasted was not run. PASS only
when checks 1–15 pass. Executors detect errors; they do not score
whether the page is good.

## Read on demand (L2 triggers)

- `rules/anti-slop.md` — when check.mjs flags a ban, or before
  composing a section type you have not built before.
- `rules/design-tokens.md` — token setup (§8 starter), charts (§9),
  dark derivation (§4.3), ramp building.
- `rules/primitives.md` — before any dialog, menu, select,
  tooltip, or popover. Never hand-roll an overlay.
- `rules/copy.md` — before writing page copy.
- `patterns/<name>.md` — building that component/section type.
