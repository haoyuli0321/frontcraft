# frontcraft — Decisions

> Every decision below is a judgement call with a recorded reason. If a decision
> turns out wrong, change the decision *and* this file in the same commit.
> Research basis: `research/github-breakdown.md` (fetched 2026-12-04),
> plus the 2026-12-05 study of
> [JCodesMore/ai-website-cloner-template](https://github.com/JCodesMore/ai-website-cloner-template)
> (MIT) behind D15.

## D1 — Repository name: `frontcraft`

**Decision.** The repo is `frontcraft`. Short, pronounceable, no existing dominant
project under that name on GitHub, and it reads as a craft (not a framework).

**Rejected alternatives.** `slop-free-ui` (negative framing, hard to say),
`ui-forge` (taken by several projects), `de-slop` (jargon, unclear to
non-English speakers), `pagecraft` (landing-page-only connotation).

## D2 — Example stack: React 19 + TypeScript + Vite + Tailwind CSS v4

**Decision.** All runnable examples are Vite apps: React 19, strict TypeScript,
Tailwind CSS v4 (`@tailwindcss/vite`, `@import "tailwindcss"`).

**Reason.** React + TS + Tailwind is the stack we build with and the stack
the most-cited sources use (shadcn/ui, Magic UI, React Bits, 21st). Tailwind
v4 (not v3) because its spacing system is a single `--spacing` variable and
its theming is `@theme inline` over OKLCH tokens — the exact chain
documented in `research/github-breakdown.md` §1.3. The toolchain was
verified on 2026-12-04:
`npm create vite@latest -- --template react-ts`, `npm install`, `tsc -b`,
`npm run build` all exit 0.

**Constraint.** No framework is *required* to use the repo. `rules/` and
`patterns/` are written framework-agnostically first (tokens, CSS, HTML
semantics), with React/TSX as the concrete illustration. A plain-HTML user
must be able to apply `rules/design-tokens.md` without installing anything.

## D3 — Behaviour base: Radix Primitives, vendored shadcn-style

**Decision.** Generated interactive components compose Radix Primitives
(`radix-ui` unified package, per-primitive subpaths) and are vendored as owned
source in the shadcn distribution model (`components/ui/*.tsx`, `cva` +
`cn()` + `asChild`).

**Reason.** Radix owns focus trap, focus return, Escape, roving tabindex,
ARIA wiring and scroll-lock in code; hand-rolled dialogs/menus are the
single most common accessibility regression in AI-generated UI. Vendored
source is editable, diffable and has no runtime black box.

**Alternative recorded.** Base UI (`@base-ui/react`) is the documented
alternative for NumberField / Combobox / Autocomplete / Toast, where Radix has
no equivalent. It uses the `render` prop, **not** `asChild` — the two
mechanisms are not interchangeable and must never be mixed in one file.
Base UI is *not* used in the examples (one behaviour base per repo keeps
the examples auditable); its rules live in `rules/` for users who choose it.

## D4 — Colour discipline: one system per project, step roles or semantic pairs

**Decision.** Each project picks exactly one colour system and the choice is
recorded in its token file:
- (a) Radix Colors 12-step roles (steps 1–2 backgrounds, 3–5 interactive,
  6–8 borders, 9–10 solid, 11–12 text), or
- (b) shadcn semantic pairs (`--background`/`--foreground`,
  `--primary`/`--primary-foreground`, …).

**Reason.** Both systems give every colour a job. Arbitrary
hex picks are the mechanism behind "every page a different palette". Mixing
(a) and (b) drifts, especially in dark mode.

**Constraint.** Text/background contrast is computed (WCAG AA 4.5:1 normal,
3:1 large/non-text), never asserted. The verifier computes it.

## D5 — Motion: Motion (`motion/react`), named presets, hard budgets

**Decision.** Motion is the only motion library in examples. Named spring
presets are tokens, not inline objects:
- snappy `stiffness: 400, damping: 30` (buttons, toggles)
- bouncy `stiffness: 300, damping: 12` (notifications)
- smooth `stiffness: 200, damping: 20` (dialogs, drawers)
- gentle `stiffness: 120, damping: 14` (backgrounds)

Budgets (enforced by the verifier): at most one orchestrated entrance per
viewport; total stagger ≤ 0.5 s; micro-interaction durations 0.2–0.5 s;
transform/opacity only (never `width`/`height`/`top`/`left`); every looping or
canvas effect has a reduced-motion branch settling to its final state;
`<MotionConfig reducedMotion="user">` at the root.

**Reason.** Springs for movement, tweens for visual
properties; the presets converge across two independent production skills.
Restraint is implemented as numbers, not advised as taste.

## D6 — Effect budget: at most one hero effect per page, zero on dense screens

**Decision.** Magic UI / Aceternity / React Bits components are a parts bin,
not a system. Budget: ≤ 1 hero effect per page; 0 on data-dense screens;
canvas/WebGL heroes only with a still twin; per-component dependency install
only.

**Reason.** Stacking three effects per screen is the
default failure mode of the catalogues, and the catalogues share no token
layer, accessibility contract or verification.

> Amendment (scroll narrative, with D18): a scrub narrative counts as
> the page's single Hero effect. At most one scrub narrative per page;
> a page with a scrub narrative takes no other hero effect, no big
> scene, and no second scrub narrative. Zero scrub narratives on
> data-dense screens. M4 note: a section takes either the M4 scroll
> reveal or a dealt moment, never both in the same section; the M4
> reveal itself is unchanged.

## D7 — Theming version split: detect Tailwind major version first

**Decision.** Before emitting any token, the AI detects the Tailwind major
version and branches: v3 = space-separated HSL values + `hsl(var(--…))`
wrappers in `tailwind.config.js`; v4 = OKLCH values + bare `var(--…)` +
`@theme inline`. The two conventions never mix.

**Reason.** Mixing them is "the single largest source of style
bugs" in generated shadcn projects.

## D8 — Multi-agent entry points, no key, no account

**Decision.** The repo is usable from any AI with no account, key or hosting:
- `AGENTS.md` at root (Antigravity, Codex, generic agents),
- `CLAUDE.md` at root (Claude Code),
- `.cursor/rules/*.mdc` (Cursor),
- `skills/` — one `SKILL.md` per scenario with frontmatter, progressively
  disclosed (index → scenario → detail),
- `rules/` — the normative, greppable rule files every entry point loads.

**Reason.** Every competitor reviewed is Claude-Code-only in
practice or hosted + keyed. The gap is a multi-agent, offline-capable repo.

## D9 — Verification loop, not a document (the core differentiator)

**Decision.** frontcraft ships a verifier, not just prose. Every build must
pass, before handover:
1. `npm run build` + `tsc -b` green,
2. contrast computed for every text/background pair (AA),
3. no hand-rolled overlay (Dialog/Menu/Select/Tooltip/Popover must compose
   a primitive),
4. motion budgets (D5) checked by grep over the source,
5. arbitrary Tailwind values ≤ 3 per page,
6. render + screenshot at 1440 / 1024 / 768 / 390 px and a visual review
   pass (benchmark harness in `benchmarks/`; taste-skill's inspect loop,
   extended to product UI).

Max 3 fix rounds, then the gate blocks handover.

**Reason.** taste-skill is the only competitor with a machine
loop, and it is marketing-sites-only. Every other competitor emits a document
and hopes the page follows it.

## D10 — Three example apps, three different visual systems

**Decision.** `examples/` ships three Vite apps, each a complete page, each a
different visual system (no shared look):
1. `editorial-landing` — editorial/magazine product landing: serif display,
   strict grid, one hero moment, restrained motion.
2. `saas-console` — high-density professional console (Primer-density):
   14px product type, 1px borders as structure, status colour only for
   status, tables and forms as first-class layout.
3. `interaction-showcase` — restrained interactive showcase: one hero effect,
   spring presets demonstrated, reduced-motion branch visible.

**Reason.** One example proves nothing; three different systems prove the
rules are not a house style. Density is a feature on the console, not a
failure to "let it breathe".

> Amendment: `examples/` has since grown to nine apps; the later six
> were added under D17–D19 and D25–D27. The point stands — no two
> examples share a visual system.

## D11 — Licence: MIT; licence awareness for borrowed parts

**Decision.** frontcraft is MIT. Any borrowed component records its licence
(MIT vs MIT + Commons Clause vs Aceternity Licence) and the repo never
re-bundles a Commons-Clause or paid component as a competing library.

**Reason.** React Bits is MIT + Commons Clause; Aceternity
blocks/templates are paid-licence. Redistribution limits are invisible to a
model unless recorded.

## D15 — Website-rebuild skill: four-step rebuild method adapted from ai-website-cloner-template

**Decision.** Add `skills/website-rebuild/SKILL.md` (Map → Observe →
Build → Compare, with a rights-first step 0 and a five-item delivery),
`patterns/rebuild-compare.md` (matched-size comparison, width scan,
evidence checklist, motion-driver table, generated-site inspection,
asset extraction with byte verification), and anti-slop rule S23
(rebuilding a site you have no right to rebuild).

**Source.** Method adapted from
[JCodesMore/ai-website-cloner-template](https://github.com/JCodesMore/ai-website-cloner-template)
(MIT, Copyright (c) 2025 JCodesMore), studied 2026-12-05 in a separate
research directory (a local research clone,
never merged into this repo). Rewritten in frontcraft's own system —
tokens, anti-slop rules, self-check gate — not copied. The source's
value is method, not tooling: its `scripts/` directory is empty and
its `src/` is a minimal scaffold (one button component), so no code
was borrowed. The licence is recorded here per D11.

**Reason.** frontcraft had no path for rebuilding an existing site:
the three scenario skills all design new pages. A rebuild needs
different rules — the source's design is the spec (no preset applied),
evidence is a page brief per page, and the proof is a matched-size
comparison, not a fresh visual review. The motion-driver table and
the asset byte-verification rules fill gaps the existing rules did
not cover (static visual rules only).

**Deliberately not taken.** The source's three-layer portable-skill
shape (`.agents/skills/` plus a thin Claude Code command bridge) is
already covered by D8 — `skills/` is the canonical skill set,
`AGENTS.md` is the single source of truth, `CLAUDE.md` imports it —
so no second structure was added. The source's Next.js scaffold,
Docker setup, and `npm run check` were not taken: frontcraft is
Vite-based and its production check is `npm run build` + `tsc -b`
plus `scripts/verify.mjs` (D9). The source's compliance section is
documentation-only; frontcraft lands the red line as S23 plus skill
step 0, so the self-check gate enforces it.

**Constraint.** A rebuild never applies a frontcraft aesthetic
preset. The source's measured tokens are the spec; re-skinning the
source is a different page, not a reproduction.

## D16 — Liquid glass as a material discipline, adapted from bilalgursen/liquid-glass

**Decision.** Add anti-slop rule S24 (glass discipline), `patterns/liquid-glass.md`
(three-grade material spec with measured tints, the press light, and the
budgets), a glass step in `skills/micro-interactions/SKILL.md`, glass
sub-checks inside self-check check 8, and a glass-controls demo (M9) in
the Tidepool example — one frosted card over the tide curve, a clear
button, a tinted button, a one-word badge, and a glass switch, all
implemented in plain CSS (`backdrop-filter`, a white tint, a 1 px rim
light) in the example's token file.

**Source.** Material values adapted from
[bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass)
(MIT, 1,391 stars, studied 2026-12-06 in a separate research directory
(a local research clone, never merged into this repo):
its WebGL refraction engine constants (press-light values, spring
values, card frost/tint numbers), its per-component "use it for /
not for" boundaries, and its layout rules (one height per row,
8 px gaps, one word per badge). Rewritten in frontcraft's own system
— tokens, anti-slop rules, self-check gate — not copied. The licence
is recorded here per D11.

**Reason.** frontcraft had no glass material: a model asked for
"Apple-style glass" invented its own blur, tint, and glow every time,
with no contrast computation and no budget. The source's value is
measured material — frost 3 px, tint 0.85/0.62, press-light strength
0.30/0.16 with a 0.24 s rise and 0.42 s fade — plus the discipline
that clear glass needs something to bend and that the press light
answers a press and nothing else. Those numbers become S24 and the
pattern file, so glass is checkable like every other rule.

**Deliberately not taken.** The kit itself is not vendored: no files
copied, no WebGL engine, no `@ui-sdk/core` / `@ui-sdk/react`
dependency (beta, and 15 of the 19 components need it). frontcraft's
examples run on Radix + Motion only (D2, D3, D5); the demo proves
glass is expressible in plain CSS inside the token system. The
kit's hover swell is not taken (S13 stands: hover is a
background/opacity tween only). The kit's pull gesture (a button
following a dragged pointer like gel) is not taken — frontcraft has
no pull gesture. The kit's pill corner is not taken (S05: buttons
use `rounded-md`; the pill is a kit default, not a glass
requirement). The kit's 28 px card corner is not taken either —
cards use `--radius-lg`. The kit's own skill says "install, never
re-implement"; frontcraft deliberately diverges here, because the
goal is a material discipline the repo can check, not a second copy
of the kit. A user who wants the real WebGL refraction follows the
pattern file's pointer to the kit instead.

**Constraint.** Glass is a material for controls, not a page
treatment: at most 1 glass card and at most 3 glass controls per
viewport, 0 glass on data-dense screens, text on glass computed to
≥ 4.5:1 against the lightest and the darkest backdrop it can sit
over (S24). The CSS glass is the no-WebGL look — no separate
fallback is written around it.

## D17 — Presentation-deck skill: fixed 16:9 stage, density modes, and style discovery, adapted from Frontend Slides and UI/UX Pro Max slides

**Decision.** Add `skills/presentation-deck/SKILL.md` (the 6th
scenario skill: fixed 1920×1080 stage, density modes, Phase 0–5
flow, 3-preview style discovery, 12 safe presets, 34-template
index schema, 15 deck structures, 25 layouts, copywriting
formulas, deck-scoped motion), `patterns/deck-stage.md` (the stage
contract: scale formula, `.active` / `.visible` switching, the
`-clamp()` fix, print one slide per page, reduced motion, the
controller contract), and `examples/presentation-deck/` (a fixed
stage with a controller and 3 slides at 3 densities, keyboard
navigation, `?slide=` persistence).

**Source.** Fixed stage, density modes, Phase 0–5 flow, 3-preview
style discovery, 12 presets, the 34-template index schema,
animation mapping, PPT extraction, the image pipeline, and the
inline-editing hover lesson: adapted from Frontend Slides (MIT,
33,905 stars), studied 2026-12-06 in a separate research directory
(a local research clone, never merged into this
repo). 15 deck structures, emotion arcs, Duarte Sparkline, 25
layouts, copywriting formulas, and the formula-to-slide mapping:
adapted from the UI/UX Pro Max slides skill (MIT, 159,755 stars),
studied 2026-12-06 in a separate research directory
(a local research clone, never merged into this
repo). Both rewritten in frontcraft's own system — tokens,
anti-slop rules, self-check gate — not copied. The licences are
recorded here per D11.

**Reason.** frontcraft had no path for building a presentation:
the five scenario skills all build scrolling pages, and a deck is
not a page — it is paginated by design, authored at a fixed
1920×1080, scaled as a whole, never reflowed. Without a skill, a
model asked for a deck invents its own breakpoints, its own
switching (`display: none`, which a later layout class can
override), and its own density, and the result clips or reflows on
a phone. The fixed-stage rules, the density caps (speaker-led 1–3
points, reading-first 4–8), and the 3-preview discovery (1 safe
preset + at least 1 bold template + 1 wildcard, each preview a
real first slide) make a deck checkable the same way a page is:
count the elements, screenshot at 1280×720 plus one phone
viewport, walk the keyboard.

**Deliberately not taken.** The 34 full `design.md` documents are
not copied into this repo — only the index schema (7 metadata
dimensions plus policy) and 2 sketches adapted to frontcraft
idiom (Signal, Vellum) are kept in the skill; a third template is
read from its `preview.md` at selection time. The Vercel deploy
and Playwright PDF-export scripts are not taken: sharing is
print-to-PDF from the browser (one slide per page, part of the
stage contract), and a deploy that needs an account or a login is
the user's own action, not the deck's. The localStorage inline
editor (hover hotzone + `E` key + `contenteditable` + autosave) is
not taken: it adds an editor surface the self-check cannot gate,
and editable copy bypasses the density caps — only its hover
lesson survives (never use a CSS `~` sibling selector for hover
show/hide; use JavaScript with a 400 ms grace timeout). The
source's single-file zero-dependency HTML shape is not the
frontcraft default: decks ship on the repo's Vite + React +
TypeScript + Tailwind v4 stack, so they get type-checking, the
token file, and the self-check gate. Screened out by the anti-slop
rules, and recorded in the skill: Dark Botanical's blurred
overlapping gradient circles (S18) and Neon Cyber's particle
background and neon glow (D6) — palettes and type scales only;
Pro Max's gradient numbers (S17), Feature Grid as a repeated
pattern (S03/S15), the greyed logo wall (S16), the pulsing CTA
(S13), and the 1.05 hover scale (S13) — static emphasis only, and
the border/label form is preferred.

**Constraint.** Deck rules are deck-scoped and never leak into
pages: the stage never reflows (no breakpoints inside the stage),
slide type uses the stage scale (20–112 px authored, max 3 sizes
per slide) instead of the page ramp, and slide entrances use the
deck motion budget (0.6 s entrances, stagger delays 0.1–0.4 s,
sequence ≤ 1.0 s) instead of the page feedback budget. The
boundary with L1–L8 is written in `patterns/deck-stage.md` §6:
inside the stage only the deck files apply; outside the stage the
page rules apply in full. A deck that needs a responsive page
around it is built as two artefacts.

## D18 — Scroll narrative: one scrubbed story per page, with a fixed engine

**Decision.** Add `patterns/scroll-narrative.md` (the converged scrub
pattern: hard budgets, the fixed parameter table, the frame-matched
seam method, the camera grammar, the scrub hardening checklist, the
four Hallmark choreography recipes, the dealt-moment budget, the
mobile 9:16 rule, the encoding parameters, and the composition-based
QA method), a scrub example (`examples/scroll-narrative/`, Northline
Traverse: six beats, architecture A, DOM/CSS-transform renderer, no
video file), and anti-slop rule S28 (scroll-narrative discipline).
Amend D6: a scrub narrative occupies the page's single Hero-effect
slot — at most one scrub narrative per page, and a page with one takes
no other hero effect and no big scene; zero on data-dense screens.
Note the M4 scroll reveal: a section takes either the M4 reveal or a
dealt moment, never both (M4 itself is unchanged).

**Source.** Method and numbers adapted from three MIT sources, each
studied in a separate research directory, never merged into this repo:
Scroll World (MIT, 11,638 stars, studied 2026-12-06 in a
local research clone) for the scrub engine, seam
method, camera grammar, hardening checklist, encoding parameters, and
QA method; Hallmark scroll-choreography (MIT, 67,640 stars, studied
2026-12-06 in a local research clone) for the four CSS
recipes; Taste Skill moments, scenes, and effects-usage (MIT, 126,281
stars, studied 2026-12-06 in a local research clone) for
the dealt-moment budget, the still rule, and the big-scene relation.
Rewritten in frontcraft's own system — tokens, anti-slop rules,
self-check gate — not copied. The licences are recorded here per D11.

**Reason.** frontcraft had no scroll story: a model asked for a
"scrolling narrative" invented its own pacing, its own seam handling,
and its own camera moves every time, with no budget and no static
state. The sources' value is measured numbers, not taste: diveScroll
1.3, connScroll 0.9, linger capped at 0.6 with its easing formula,
crossfade 0.12 (0.08 in architecture A), rAF smoothing 0.18, seek
thresholds 0.02 / 0.008, 5–7 beats, one narrative per page. Those
numbers become the pattern file and S28, so a scroll narrative is
checkable like every other rule. The DOM example proves the contract
holds without a video file, which matters where generated video is
unavailable.

**Deliberately not taken.** The Scroll World paid video-generation
pipeline (paid clip generation, its cost model, its model list) is not
taken: frontcraft is a zero-cost design system, and the pipeline
depends on generated video, which is unavailable in any case. Architecture B's
per-seam reversal is not taken as a default: it is allowed only for a
diorama / miniature-model perspective, never for a realistic scene.
Background-removal tooling is not copied; a page that needs a cut-out
uses its own asset pipeline. Centre-cropping the desktop chain for
phones is not taken as a default: the phone build is a parallel chain
rendered natively in 9:16, and a crop ships only as a labelled
no-budget fallback, never silently. The Hallmark recipes are taken as
CSS-only choreography, not as a second motion system: the scrub
engine owns the scroll driver, and the recipes' JavaScript fallback
is IntersectionObserver reveal only — never a scroll listener, never
a scrub polyfill. The Taste Skill deal scripts are not vendored; the
deal rules (counts, history, budgets) are restated as numbers in the
pattern file.

**Constraint.** A scrub narrative is the page's single Hero effect
(D6 amendment above): at most one per page, 5–7 beats, 0 on
data-dense screens, never beside a big scene, never in a section
neighbouring another beat. Every seam's boundary frame must be an
actually rendered frame (or, with no video, a frame of the same image
sequence / the same 3D scene); seams are judged by composition, with
PSNR 18–25 dB accepted for a correctly locked seam. Reduced motion
and phones get the finished composition, never a scrub: no video is
loaded under reduced motion, and the phone build is native 9:16.

## D19 — Diagrams & charts: selection, honesty rules, Explainer mode, and viewer behaviour

**Decision.** Add `patterns/diagrams.md` (data-chart selection table
for 12 types with Pro Max thresholds and Hallmark form rules,
per-type layout budgets, the 6 connector rules, size presets and the
font ramp, dumbbell/slopegraph/waterfall honesty rules, the
reveal-only motion clock at 160/480/720ms, the redraw-not-convert
import method with a fidelity ledger, and the contrast contract
mapped to frontcraft tokens), `patterns/explainer.md` (the Explainer
one-page mode — conclusion + at most 4 reasons + panels + closing
checklist — viewer behaviour with Still default and Live comets,
node explanations, same-directory drill-down, the 6px/7.5px
readability floor, Taste diagrams layouts and presets, and the
layout-geometry numbers), anti-slop rule S26 (connector geometry +
complexity budget + dumbbell/slopegraph/waterfall honesty), a §9.5
extension to `rules/design-tokens.md` (dumbbell/slopegraph honesty),
a charts-section addition to `skills/saas-dashboard/SKILL.md`, a
chart-honesty extension to self-check check 11, and a new example
`examples/diagrams/` (Harbor Roast: five charts — line, bar,
slopegraph, dumbbell, waterfall — one interactive architecture
figure with drill-down, and one Explainer page; hand-written inline
SVG, no chart library; light theme only).

**Source.** Five sources, all studied read-only in separate research
directories (never merged into this repo), all adapted into
frontcraft's own system — rules, tokens, self-check gate — not
copied:

- [Diagram Design](https://github.com/diagram-design) (MIT, 79,797
  stars): the complexity budget (≤ 9 nodes, ≤ 12 arrows, ≤ 2
  emphases, ≤ 2 annotations per figure; per-type caps), the 6
  connector rules, the contrast contract, size presets and the
  font ramp, the bar spec, the dumbbell honesty rules, the
  slopegraph/ridgeline rules, the reveal-only motion clock
  (160/480/720ms, ≤ 8000ms), and the redraw-not-convert import
  method.
- [Archify](https://github.com/archify) (Apache-2.0, 104,294
  stars): the layout geometry (fan-out formula, label-gap budgets,
  routing thresholds, sequence/workflow/dataflow spacing), the
  Explainer one-page mode, and the viewer behaviour (Still default,
  Live comets on a shared cycle, node explanations, same-directory
  drill-down, 6px failure floor / 7.5px target).
- [Taste Skill diagrams](https://github.com/taste-skill)
  (MIT, 126,281 stars): the 8 layouts and 27 presets, the card and
  section sizes, the motion cycle and stagger, the label rules.
- [UI/UX Pro Max charts.csv](https://github.com/ui-ux-pro-max-skill)
  (MIT, 159,755 stars): the 25-row chart table — when to use each
  type, when not to, data-volume thresholds, and the keyboard /
  screen-reader fallback per row.
- [Hallmark data-viz](https://github.com/hallmark) (MIT, 67,640
  stars): the form-selection table, the bar/line/gridline rules,
  the single-y-axis rule, the accent lightness ramp, and the
  dashboard cap (one hero number + one chart + one table).

The licences are recorded here per D11.

**Reason.** frontcraft had chart rules only for the main trend line
chart and bars (§9.1–§9.4, S21): no selection table for the dozen
chart types a frontend or a document actually needs, no connector
geometry, no honesty rules for the comparison charts that lie most
easily (dumbbell, slopegraph, waterfall), no Explainer mode for
explaining a number, and no viewer behaviour for architecture
figures. The sources' value is measured numbers — budgets, spacing,
contrast floors, a reveal clock — so each rule is checkable like
every other rule. The example proves the rules compose: one fictional
dataset in five chart forms, one drill-down figure, one Explainer,
all green on `tsc -b` + build + `verify.mjs` and on the 12-check
self-check (see `examples/diagrams/CHECKS.md`).

**Deliberately not taken.** The full 54-type catalogue is not taken:
only the ~12 types relevant to frontend pages and documents
(architecture, flowchart, sequence, ER, quadrant, bar,
line/slopegraph, waterfall, treemap, heatmap, Gantt, timeline,
Sankey, dumbbell). No CLI or validator script; no Mermaid import
extractor; no Archify CLI, finalize pipeline, JSON schema, code
analysis, PR review, or brand-marks. The sources' visual skins are
not taken (Diagram Design's Instrument Serif / Geist / focus orange
`#bf4520` conflicts with the three frontcraft presets that
  existed at the time (seven now, one file each — D34); Archify's
all-JetBrains-Mono skin on a `#020617` canvas is not taken — only
its structure and numbers). No terminal/sketchy variants. The pie /
donut / gauge allowance in Pro Max (≤ 5 categories) is not taken:
Hallmark's stricter ban wins, so the origin mix is a bar chart.
The source's typical 72px bar on a 110px pitch (65%) is not taken:
it violates §9.1's bar ≤ 50% of slot cap, so the bar is 55px on
110px pitch (exactly 50% — the single width satisfying both the
source's ≥ 50% floor and the §9.1 cap). The source's 7–11px dense
annotation sizes are not taken: they are below frontcraft's 12px
type floor, so every SVG text is ≥ 12px and the gutters are sized
to fit. Taste's layout count is recorded as a discrepancy, not
resolved: the source text says 8 layouts, its table lists 9 rows
(hub, ring, tree, lanes, fanin/bowtie, sync, timeline, grid, free)
— fanin and bowtie share one row; the pattern file records all
9 rows and notes the mismatch.

**Constraint.** Pattern files are in English, like the rest of the
repo. Citations of S26 / D19 in the new files are plain text, not
markdown links, so the link check stays green while entries are
still being added. The
example is light-theme only: a dark theme would need the whole
chart ramp recomputed, and the reason is recorded in
`examples/diagrams/src/index.css`. `examples/diagrams/` was verified
separately (`tsc -b` + `npm run build` green, screenshots at
1440/1024/768/390 reviewed) before being added to the verify
script's app lists.

## D20 — Copy system: five rules, word budgets, device budgets, two generations of tells, registers, interface copy

**Decision.** Add `rules/copy.md` (rules C01–C14): the five copy rules
(h1 names the category in 2–8 words; first screen holds one hard fact;
every heading has a noun; buttons are verb + object, 1–5 words from a
23-verb allowlist; at most 10 distinct button labels per page, main
action worded identically everywhere and at most twice per screen);
word budgets (product 47 / place 44 / service 34 / tech 60–80 words per
screen at 1440 px; hero sub-line 15–30 words; section headings 1–6
words; card bodies at most 25 words; paragraphs at most 5 lines at
1440 px; 450 visible words per page recommended, 900 outer ceiling);
device budgets (two-fragment headings at most 1, number-pair 0–1,
contrast frames at most 2 in all, negation runs at most 1, virtue
words 0 with the lint allowing 2 literal uses, dry closers at most 2,
puns at most 1 and never the h1, footer sign-offs 0, eyebrows 1–2,
testimonials only from the brief, response-time promises 1, "Since
[year]" 1 — over budget WARN, at or above 2 × budget + 1 FAIL);
first-generation tells (47 ban words, 18 stock lines, residue, banned
shapes, banned punctuation and dead metaphors); second-generation tells
(house voice, invented specifics, stat strips, device overuse, the
default cast of 17 person names and 11 company names, the section
template, response-time promises, proof figures, perfect evenness,
unwritten microcopy, process talk, stale year, plus the 10-row
over-correction table); 12 voice registers plus the default to avoid,
the voice-card format, and the 11-field fact sheet; interface copy
(verb-first buttons, destination-named links, one case policy per
element type, errors that name the field and the fix, undo over
confirmation, confirmations titled action + object, toggles describing
the ON state, empty states that point forward, placeholder values as
format examples only, status copy, whole-string plurals via `Intl`);
the three-question headline test (pictured, falsifiable, only this
business); contact rules (address street + district only, no phone
unless the brief gives one, email behind a `.example` mailto and never
printed, maps as OpenStreetMap search links with no iframe and no
loaded map, coined brand names searched and recorded in `names.json`);
missing-fact slots (at most 2 per page, dashed outline, written into
the handoff) and the no-endpoint form rule (`data-endpoint=""`, plainly
stating nothing was sent, never a fake success state); and the copy-lint
procedure (C14: count the countable tells, then the rival-name test,
the sameness check across pages, the read-aloud, and the
over-correction check). Add anti-slop rule S25 (copy discipline summary
pointing at `rules/copy.md`, §2.1 below) and a copy-lint check in the
self-check skill before the handover verdict (§2.2 below).

**Source.** Adapted from three MIT-licensed sources, each studied
2026-12-06 in a separate research directory (never merged into this
repo): Taste Skill copy system
(https://github.com/taste-skill/taste-skill — MIT, 126,281 stars;
`skills/taste-skill/references/copy.md`, `copy-voice.md`,
`copy-registers.md`, `copy-moves.md`, `copy-tells.md`); Jakub
better-writing
(https://github.com/jakubkrehel/skills — MIT, 13,684 stars;
`skills/better-writing/SKILL.md`, `patterns.md`); Hallmark craft
(https://github.com/hallmark/hallmark — MIT, 67,640 stars;
`skills/hallmark/references/craft.md` §6–§8 and gate 19 in
`skills/hallmark/references/gates.md`). Rewritten in frontcraft's own
system — rule IDs, counts, greps, self-check gate — not copied. The
licences are recorded here per D11.

**Reason.** frontcraft had bans for fabricated numbers (S07), filler
copy (S14), and fabricated testimonials (S20), but no positive account
of what the words must do: a page could pass every ban and still read
as written to a template — the same warm, wry, modest voice, the same
two-fragment headings, the same "X, not Y" frames, the same three
polished quotes. The sources' value is that the failures are countable:
47 ban words, 18 stock lines, device budgets with WARN/FAIL counts,
12 registers to choose from, and interface-copy rules (errors that name
the fix, confirmations titled action + object, undo over confirmation)
that the page rules never covered. Those numbers become C01–C14 and the
copy-lint check, so copy is checkable like every other rule.

**Deliberately not taken.** The Taste source's no-caption house rule is
not taken: frontcraft requires a caption on the hero figure (S22) and
on every figure carrying a specification, so a caption ban would
contradict the repo's own rules. The Taste source's section-opening
moves (12 ways in) are not taken here: they belong to the
section-opening rule, not to copy discipline. The Stitch `[metric]`
placeholder convention is not taken here: it belongs to the metrics
rule, not to copy discipline. The Taste source's per-page word ceilings
are not taken as hard caps: "about 900 words a page" and "60–80 words
per tech screen" are recommended values in C06 (450 recommended, 900
outer ceiling, over-budget a WARN with a reason in the review note),
because a hard word cap would fail pages whose brief genuinely needs
the words. The Jakub source's locale-file inventory (translation calls,
locale JSON) is not taken as a frontcraft requirement: C11 keeps the
one-term-one-word rule and the `Intl` formatting rule, but does not
require a translation setup the project may not have. The Hallmark
source's "450 visible words a page at most" is taken as the recommended
target, reconciled with the Taste source's 900 as the outer ceiling
(C06), not as a second competing cap.

**Constraint.** Copy budgets are recommended values, not gate FAILs:
only the invented, the unsourced, and the over-budget devices fail
(C07, C14). Word counts are WARNs with a reason in the review note.
Every number on the page still needs its source and date in the same
section (S07); every quote still needs full attribution (S20). The
voice card and the fact sheet live on the plan, never on the page.

## D21 — Surface polish, ramp construction, and texture budgets, adapted from jakub-skills, Hallmark, and Taste

**Decision.** Add a ramp-construction method (`rules/design-tokens.md`
§4.5: OKLCH step spacing, hue hold, chroma shape, pin-vs-snap, the
role mapping table, and the palette audit), typography rendering
rules (`rules/design-tokens.md` §2.3: line-height by role, tracking
by size, wrap and trim rules, the iOS 16px input fixes), a dark-mode
derivation table (`rules/design-tokens.md` §4.3: per-token derivation
from light values), ground-token values in the three aesthetic
presets that existed then (`rules/aesthetic-presets.md` §1–§3 at
the time: main / alt / dark grounds and the brand band; the chooser
now covers seven presets, one file each under `rules/presets/` —
D34), and two pattern files —
`patterns/surface-polish.md` (concentric radius, the three-layer
light shadow recipe and the dark ring-only recipe, the transparent
border under every ring, image outlines, icon stroke by text
weight, optical alignment, hover gating, overscroll containment)
and `patterns/texture.md` (the texture budget and five print
artifacts — grain, halftone, misregistration, scanline, deckle —
with the boundaries against S18 glow and S24 glass).

**Source.** Values adapted from three MIT sources, each studied
2026-12-06 in a separate research directory (never merged into
this repo): jakub-skills (13,684 stars) `better-colors`
(palette-generation and palette-structure: ramp step spacing in
OKLCH L, the Tailwind 50–950 ↔ Radix 1–12 role mapping, pin-vs-snap
for a contract-fixed brand colour, the OKLab ΔE palette audit),
`better-ui` (surfaces and icons: the concentric-radius formula, the
three-layer shadow recipe, image outlines, icon stroke by weight,
optical nudges, hover gating, overscroll containment), and
`better-typography` (line-height by role, tracking by size, wrap
rules, text-box trim, the iOS 16px input fixes); Hallmark
(67,640 stars) `dark-mode.md` (per-token dark derivation) and
`texture.md` (the texture budget and the five artifact recipes);
Taste (126,281 stars) `backgrounds.md` and `system.md` (the three
ground tokens `--g-main` / `--g-alt` / `--g-dark` and the brand
band). Rewritten in frontcraft's own system — tokens, anti-slop
rules, self-check gate — not copied. The licences are recorded
here per D11.

**Reason.** frontcraft §4 said which system to use and how tokens
are ordered, but not how to build a ramp from one brand colour:
a model asked for a palette invented its own step spacing, let
adjacent steps blur into each other, and put the brand fill on a
step whose white text fails contrast. The ramp method makes the
construction checkable (step spacing in OKLCH L, a ΔE audit, the
3.68:1 fact that puts #3b82f6 at 500 and the fill at 600). Surface
polish had the same gap: §6.2 fixed three shadow values and S12
fixed where shadows may appear, but nothing fixed concentric
radius, the ring-plus-transparent-border pair that survives
forced-colors mode, image outlines, or icon strokes — so every
model invented its own. Texture had no rule at all: without a
budget, grain becomes ambience smeared over everything, and
without the S18/S24 boundaries a blurred blob or a frosted panel
gets passed off as texture. These numbers become §4.5, §2.3,
§4.3, the preset ground values, and the two pattern files, so
surface and type foundations are checkable like every other rule.

**Deliberately not taken.** Taste's sixteen CSS grounds are not
taken: frontcraft already has liquid-glass (D16), and the grounds
are tech-only in the source — the three ground tokens are taken,
the grounds catalogue is not. Jakub's gradient interpolation-space
rule is not taken (S01 already bans the gradient wash; a gradient
that survives as a tokenised hero effect does not need a second
rule). Jakub's thin weights (100–300 at ≥ 28px) are not taken:
frontcraft §2.1 bans 300 outright, and the stricter ban stands.
Hallmark's `[data-mode]` + `prefers-color-scheme` emission is not
taken: frontcraft already has one switching mechanism per colour
system (§4.3), and only the per-token derivation table is taken.
The source kits themselves are not vendored: no files copied, no
new dependency. Hallmark's settle-once misregistration motion is
taken only as "settle once, never loop" — its duration is set at
merge to ≤ 0.5s (with the §7 feedback-motion ceiling).

**Constraint.** The ramp method, the polish recipes, and the
texture budget are foundations, not licences: the polish shadow
recipe defines the small elevation's exact layers and never adds
a shadow to a resting card (S12 stands); texture is one artifact
family per page at tokened opacity (≤ 0.08 page-wide, ≤ 0.15
scoped, ≤ 0.05 under body text), never animated, and never on a
glass surface or over a photograph; dark mode is derived
per token, never inverted, and every pair is re-measured in dark
mode separately (§5). At merge, the three-layer polish recipe is
adopted as the `--shadow-sm` value (§6.2, §8 starter), and the
§2.3 role table snaps Title to 22px and Caption to 14px (the
§2.1 ramp); the dark tint chroma (0.008–0.015) applies when
building a new ramp, and projects already on neutral dark values
keep them.

**Amendment (2026-12-07).** The grounds catalogue is now partly
taken, and the "Deliberately not taken" line above is superseded for
the soft grounds only. What was added: `patterns/section-grounds.md`
— the five soft grounds (mist, halo, ruled, dots, arcs) with their
deal discipline (at most 2 per page, each once, never on a card,
never two mutual avoids adjacent, 120px soft fade) and their recipes
— plus rule S29 in `rules/anti-slop.md`, the S29 sub-check in
`skills/self-check/SKILL.md` Check 8, and a demo on the Fieldnotes
example (mist on `#features`, arcs on `#order`, contrast measured on
the ground result in its `CHECKS.md` §10). Why now: the value
question was asked directly — whether the Taste skill was worth
adding — and the judgement was that only the soft grounds' discipline
plus recipes earn their place: the hard grounds duplicate
`patterns/texture.md` and D16 glass, and the moving ground breaks
the motion budget. What is still not taken: the hard grounds (grain,
dusk, band, field, photo, horizon, deep), the moving ground (liquid),
the `pick.mjs` deal script and `index.json` tooling, and the
sixteen-ground catalogue as a whole — the five soft grounds are taken
as a pattern, not as a catalogue. The source's screen-high minimum
for soft grounds is also not adopted: a frontcraft ground takes the
section's own height (S11 rhythm is the layout authority), except
arcs, whose `clamp(420px, 36vw, 540px)` minimum is part of its own
recipe.

## D22 — Layouts, heroes, and sections: page shapes, compositions, heroes, recipes

**Decision.** Add `patterns/page-shapes.md` (21 macrostructures, the
fingerprint six axes with the shared-at-most-3 rule, the SaaS section
deck with its deal rules, the domain-to-trio table),
`patterns/section-compositions.md` (17 compositions, 8 hero postures,
the 120/144/176 px gap steps, the 1440 px canvas and type numbers, the
7 nav forms), `patterns/heroes.md` (the 11 dealt heroes with 1440/390
numbers and motion, the place hero, the hero rules), and
`patterns/section-recipes.md` (the six-part recipe format, 5 full
recipes — app-frame, bento, pricing-three, close-type,
footer-statement — and a name index of the remaining recipes and place
compositions). Add the L9 strict mode and the RTL / logical-properties
section to `patterns/layouts.md`; upgrade
`skills/landing-page/SKILL.md` (Picks block, material-first, job
anatomy, page plans, deal mechanism); add anti-slop rule S27 (the 12
section openings, as the positive supplement to S04); and record two
pilot preset proposals for `rules/aesthetic-presets.md` (§6 Paper Desk
and §7 Type Specimen, contents only).

**Source.** Page shapes, compositions, hero postures, section openings,
and job anatomy adapted from the Hallmark skill (MIT, 67,640 stars:
macrostructures, layout, craft section 7, anatomy), studied 2026-12-06
in a separate research directory (never merged into this repo). Heroes,
section recipes, page plans, and the deal mechanism adapted from the
taste-skill (MIT, 126,281 stars: layout-v4, sections, sections-library).
Spacing, mirroring, and adaptivity numbers adapted from the Jakub
better-layout skill (MIT, 13,684 stars: SKILL.md,
grouping-and-alignment.md). RTL levels adapted from UI/UX Pro Max
`--rtl` (three levels: full, partial, caveats). All rewritten in
frontcraft's own system — tokens, anti-slop rules, self-check gate —
not copied. The licences are recorded here per D11. The Hallmark theme
directory holds 50 theme files (51 markdown files including its README);
none was copied.

**Reason.** frontcraft had no page-shape vocabulary (every landing page
risked the same hero plus three features plus call-to-action shape), no
measured section compositions beyond L1–L8, no hero catalogue beyond
the single editorial hero, and no section recipes with numbers. The
sources supply measured geometry: the 21-shape vocabulary with a
rotation rule that keeps two pages from reading as colour swaps, 17
compositions with canvas and gap numbers, 11 heroes with 1440/390
sizes and motion, and about 40 recipes in one six-part format. The
landing-page skill gains the two disciplines it lacked: material-first
(design from what the brief really supplied) and a deal mechanism (nav,
footer, close, rhythm, buttons, mark dealt from lists, so the same kind
looks different every time). S27 gives sections an opening that is not
the tracked-caps label S04 bans.

**Deliberately not taken.** The 50 Hallmark theme files are not copied:
frontcraft presets are its own system; only the theme-file structure
(frontmatter plus Tokens / Type / Surfaces / Range / Motion) is borrowed
for the two pilot preset proposals below. The place and service full
page plans are not taken: frontcraft's landing-page skill targets
SaaS and landing pages, so only the generic hero, close, and footer
parts are taken (the place hero, close-photo, footer-visit as named
recipes); the place and service orderings and trade-specific rules stay
out. The taste-skill dealer scripts, hero demo files, font-pairing
deals, and UI-fragment kit are not taken: the deal is a plan-time
decision recorded in the Picks block, and fragments are translated into
the project's own tokens and classes. The Hallmark lint, gates,
scripts, and log-file rotation machinery are not taken: rotation is a
plan-file record of the last three shapes. The Jakub container-query and
breakpoint prescriptions are taken as guidance only where frontcraft has
no rule; frontcraft's fixed breakpoints (design-tokens section 6)
stand. The Pro Max `--rtl` filter is a search filter, not a layout
rule; only the three-level meaning and the logical-property mapping are
taken.

**Constraint.** Section height: frontcraft keeps content-determined
height; the taste-skill one-or-two-screen rule is an opt-in strict mode
(L9 in patterns/layouts.md), not a ban. The centred hero is built with
one primary button plus a text link (S05 and S08 stand); the source's
two pill buttons are not taken. The Hallmark 84 px hero head and 52 px
section head are off the frontcraft type ramp; they are recorded as
source scale and need a justified arbitrary value to use. No theme
file, script, demo, or fragment is copied; no file in the research
directories is modified. The job anatomy stands at 10 jobs (the source
anatomy lists 10, not 9 as first recorded). The two pilot
presets (§6 Paper Desk, §7 Type Specimen in the single-file
layout of the time; now `rules/presets/paper-desk.md` and
`rules/presets/type-specimen.md`) are contents only: their
token values are assigned at first use from the ramp method (§4.5),
not invented up front.

## D23 — Motion grading, accessibility numbers, form/feedback numbers, and a gate mechanism

**Decision.** Add size-graded motion values, WCAG 2.2-numbered
accessibility checks, form/feedback numbers, and a waiver/round gate
mechanism to frontcraft, in the places named in §1–§4 below:
`patterns/motion-recipes.md` gains recipes M10–M16 (size-graded
durations, staged hero entrance, icon cross-fade, drag snap,
theme-switch suppression, loops/pause/tech budget, hero entrance
choreography); `rules/primitives.md` gains a §9 (forms & feedback);
`skills/self-check/SKILL.md` gains three new checks (numbered
accessibility checks, perf-budget checks, gate-mechanism checks) placed
before Check 12, plus a review-method appendix (13 escalation triggers,
fix priority, 15-finding cap, change classification); `rules/anti-slop.md`
gains five taste-design values folded into existing S rules (no new S
number); `llms.txt` and `README.md` gain the lines in §3–§4.

**Source.** Motion values, accessibility criteria, and review method
adapted from Jakub better-motion, better-accessibility,
better-interface, and interface-review (MIT, 13,684 stars, studied
2026-12-06 in a separate research directory, never merged into this
repo); hover/loop/hero-entrance numbers, finish-gate mechanics, and
perf budgets adapted from Taste motion.md, gate.md, and perf.md (MIT,
126,281 stars, studied 2026-12-06 in a separate research directory,
never merged into this repo); gate tiers, waiver form, and pre-emit
critique method adapted from Hallmark gates.md (MIT, 67,640 stars,
studied 2026-12-06 in a separate research directory, never merged
into this repo); form/feedback numbers adapted from UI/UX Pro Max
quick-reference.md (MIT, 159,755 stars, studied 2026-12-06 in a
separate research directory, never merged into this repo). Rewritten
in frontcraft's own system — tokens, anti-slop rules, self-check gate
— not copied. Licences recorded here per D11.

**Reason.** frontcraft's motion rules (§7) give one duration band
(0.2–0.5s) and one stagger (0.06s) for everything, so a tooltip and a
modal animate alike and a staged hero entrance has no sanctioned form.
Its accessibility coverage is spread across Check 9 (tap targets),
Check 10 (keyboard walk), and primitives §6, with no numbered WCAG
criterion cited anywhere and no hit-area tiers, so a reviewer cannot
tell a 24px AA baseline from a 44px touch target. Its form rules cover
labelling and focus but not the feedback numbers (toast lifetime,
blur validation, error-summary focus, submit-button state, paste,
disabled opacity, IME Enter) that decide whether a form is usable.
And its gate (max 3 fix rounds, D9) has no waiver bookkeeping: a
finding judged false has nowhere to go on the record except a fix
round spent on it. The sources' value is numbers with a criterion or
a mechanism attached — durations by element size, hit areas by WCAG
2.2 clause, waivers with a 12+ character reason and a hard cap — so
each becomes checkable like every other frontcraft rule.

**Deliberately not taken.** The Jakub/Taste spring literal
`{ type: "spring", duration: 0.3, bounce: 0 }` (0.3 small swaps, 0.4
tab indicator, 0.45 drawer) is not introduced: frontcraft keeps its
four named spring presets (snappy 400/30, bouncy 300/12, smooth
200/20, gentle 120/14, D5) and the only motion model in the repo.
The durations map onto the existing presets by use (small swap →
snappy, tab indicator → smooth, drawer → smooth); colour/opacity
changes never take a spring in either system. The 100ms stagger is
taken only for the staged hero first-screen entrance (M11); the list
stagger stays 0.06s (design-tokens §7.2, M3) and the two must never be
mixed — a list that staggers at 100ms fails M3. Taste's
stiffness 100 / damping 20 spring from taste-design is not taken, for
the same reason. Hallmark's sloplint code and eval scripts are not
taken — only the method ideas (tiers, waiver form with guard
evidence, pre-emit critique, the evaluation harness shape).
Taste's `data-enter` / `data-motion` kit attributes and its
`gate.mjs` / `perf.mjs` scripts are not taken; frontcraft's gate is
the self-check skill plus `scripts/verify.mjs` (D9). The M4
scroll-reveal vs dealt-moment either/or rule stands as recorded in
D6 and D18. Deck motion and scroll motion are not touched here.

**Constraint.** No duration above 0.5s for feedback motion (D5) still
stands: the 350–450ms modal band, the 700ms hero line rise, and the
1.1s hero total are entrances, not feedback, and each carries the
reduced-motion branch that settles to its final state. The 3-round
fix cap (D9, self-check) still stands; the gate mechanism below adds
waiver bookkeeping and DONE/OPEN states to it, it does not add rounds.
A waiver never covers a Floor-equivalent finding: in frontcraft terms,
a check-1–11 FAIL that blocks handover cannot be waived, only fixed;
waivers apply to the new checks' judgement calls (perf WARN-tier
items, a11y heuristic targets) and are recorded, capped, and reported.
At merge, the three new checks are numbered 12–14 (accessibility,
performance, gate), the copy-lint check is 15, and the handover
verdict is 16; the perf-budget harness (headless load, median of 3)
is specified but not built — check 13 states its thresholds and that
the harness is separate work.

## D24 — Stitch extraction: second mode for website-rebuild, plus prompt enhancement

**Decision.** Add a second mode to `skills/website-rebuild/SKILL.md`
("Extract a design system document", DESIGN.md): framework detection
table, six-dimension extraction (atmosphere, colour roles, typography,
component styles, layout principles, generation notes), the fixed
DESIGN.md format (YAML frontmatter with name + colours, then §1–§6),
the live-URL computed-style mapping table, and the honesty rule that
unobserved dimensions (hover/focus, breakpoints, functional colours)
are marked `unknown`, never invented. Add the reference file
`skills/website-rebuild/references/prompt-enhancement.md` (vague-term
→ professional-term table, structured prompt template, the
no-theme-leak rule, shape/adjective translation tables, a worked
before/after example). Mode 1 (Map → Observe → Build → Compare)
is unchanged.

**Source.** Method adapted from Google Stitch Skills
(Apache-2.0, 16,908 stars, studied 2026-12-06 in a separate research
directory, never merged into this repo): extract-design-md SKILL.md
(framework detection, six dimensions, DESIGN.md format, quality
checklist, live-URL computed-style mapping), generate-design SKILL.md
(prompt enhancement pipeline, structured prompt template, variant
parameters, no-theme-leak rule), design-mappings.md and
prompt-keywords.md (terminology refinement, atmosphere descriptors,
shape translation), taste-design SKILL.md (quantified scales and the
new numeric bans folded into existing S rules per §4), enhance-prompt
SKILL.md (enhancement pipeline steps). Rewritten in frontcraft's own
system — tokens, anti-slop rules, self-check gate — not copied. The
licence is recorded here per D11.

**Reason.** frontcraft had a rebuild path (D15) but no path for the
adjacent job: a codebase or a live site whose visual language needs
documenting as a reusable system, without rebuilding it. The source's
value is a fixed extraction shape — detect the framework from
tell-tale files, extract six dimensions in order, write one fixed
DESIGN.md format — plus the honesty rule that a live page cannot show
hover/focus states, breakpoints, or functional colours, so those are
marked unknown instead of invented. The prompt-enhancement value is
the split the source enforces: the generation brief carries purpose,
platform, and structure only, while theme tokens stay in the DESIGN.md
at project level, so the two cannot conflict.

**Deliberately not taken.** Everything that depends on the Stitch MCP
or an API key is not taken: generate-design, manage-design-system,
upload-to-stitch, code-to-design orchestration, and the stitch-loop
relay. No Stitch account, key, or hosted call is needed to use mode 2;
the DESIGN.md is a plain document in the project. The
shadcn-ui / react-components / react-vite-dashboard code-generation
skills are not taken. The remotion video skill is not taken.
taste-design's bans that already exist as S01–S24 are not repeated;
only the new numeric values listed in §4 are folded into existing S
rules, with no new S number. The Stitch `design-md` skill (rendered
HTML input) is not taken as a separate mode: live-URL extraction in
mode 2 covers the same input through the computed-style mapping table.

**Constraint.** The rights rule (step 0) applies to both modes: a live
URL is fetched only on a recorded rights basis, and extracted assets
keep their attribution where the source carries one. A DESIGN.md is
never a substitute for a rebuild (no route map, no comparison, no
build), and a rebuild is never a substitute for a DESIGN.md (a rebuilt
page carries one site's values, not a documented system).

## D25 — Font pairing: verified free-commercial faces, recorded licences

**Decision.** Add `patterns/font-pairing.md` (pairing rules, the
verified free-commercial table, the Fontshare CSS API loading
recipe, the Font Loading API verification), new rule S30 (every
`--font-*` token names its source and licence), `rules/design-tokens.md`
§2.4 (font sourcing), complete the Type Specimen preset
(`rules/aesthetic-presets.md` §7 at the time; now
`rules/presets/type-specimen.md`) with its assigned trio — display
Gambetta, body General Sans, mono JetBrains Mono — and add the
runnable specimen
`examples/type-specimen/`, which reports the load status of all
eleven faces from `document.fonts.check` after
`document.fonts.ready`.

**Source.** Fontshare API (`https://api.fontshare.com/v2/fonts`,
read 2026-12-07, `license_type` and `axes` fields) and the
Fontshare CSS API (read 2026-12-07, one `@font-face` block per
requested weight, each with `font-display: swap`). Fourteen
families are ITF Free Font Licence (`itf_ffl`): Gambetta, General
Sans, Satoshi, Switzer, Clash Display, Cabinet Grotesk, Boska,
Sentient, Zodiak, Rowan, Erode, Bespoke Sans, Author, Chillax.
Two mono families are SIL Open Font Licence (`sil_ofl`):
JetBrains Mono (wght 100–800) and Azeret Mono (wght 100–900).
The CSS API takes the family *slug* (`jet-brains-mono`), while
the token takes the family *name* (`"JetBrains Mono"`) — the wrong
slug returns nothing for that family, silently, which the first
draft hit and the pattern now documents. Rewritten in frontcraft's
own system — tokens, anti-slop rules, self-check gate — not copied.
The licences are recorded here per D11.

**Reason.** S09 required a typographic decision (2 families + 1
mono, each with a role) but gave no method for choosing the faces
and no source to fetch them from, and §7 Type Specimen was a pilot
with unassigned token values. A page that ships a "free font"
found by search ships an unchecked licence: the face looks
finished and nobody verified the right to use it. Fontshare fills
exactly the gap — a named source with a verifiable licence per
family and a CSS API that serves discrete weights — and the
specimen page proves the load instead of asserting it.

**Deliberately not taken.** The other eighty-four Fontshare
families are not listed: a list is not a decision, and the table
holds the sixteen checked for this pattern. Single-weight display
faces are not assigned as body faces (a display face at 12–18px
reads as a book, not a product). Raw ITF-FFL font files are never
copied into a project or self-hosted — the CSS API serves them;
only the two OFL families may be self-hosted. No variable-axis
request is made through the CSS endpoint: it serves discrete
weights, and the recipe requests exactly the weights the page
uses.

**Constraint.** A family outside the §3 table is unverified, not
banned: to use one, check its licence at the source and record it
the same way. "Free" in a search result is not a licence. The
specimen page is the first use of that preset (§7 at the time), so
it graduates
from pilot with its values assigned; its checklist now requires
all three faces named with roles, sources, and licences.

## D26 — Cinematic hero: the contract for motion as the Hero's main visual

**Decision.** Add `patterns/cinematic-hero.md` (the six-clause
contract: silent always, seamless loop, still twin, reduced-motion
still, measured text contrast, budget), extend S22 with the
motion-media Hero as a fifth allowed Hero visual, and add the
runnable demo `examples/cinematic-hero/` (Dune & Tide, a small inn
whose Hero is a procedural canvas seascape with a still twin, a
pause control, and a reduced-motion still). The self-check gains
the motion-hero sub-check in Check 8, and the landing-page skill
points at the pattern.

**Source.** Technique vocabulary (seamless video loops,
word-by-word blur titles, mouse-scrub video, spotlight reveal,
depth carousel, scroll stories, Three.js true 3D) named in the
MotionSites free Claude skill (MIT instructions, studied
2026-12-07 in a read-only pass, never merged into this repo). The
pattern takes the technique names and writes its own contract in
frontcraft's numbers — D6 (one hero effect), check 13 (transfer
budget, ≤ 4 live WebGL contexts), the §7 motion budgets (pause
control 32px, 12px from the bottom-right; nothing moving past 5s
without a pause control), S24's both-backdrops measurement method.
No prompt text and no media is copied from the source.

**Reason.** S22 listed four Hero visuals (miniature UI, typography,
data spec card, photography) and no motion. A page whose subject
moves — a place, a film, a product in use — had no legitimate Hero
except a still, and the obvious workaround (a looping video with
text over it) fails every measurement the repo cares about: no
poster, no still twin, no pause control, text over unmeasured
pixels. The contract makes motion pass the same way a still does:
the loop is silent and seamless, the poster is the first frame,
reduced motion shows only the still, text sits on a solid token
surface (or is measured against the lightest and darkest frame),
and the media counts against the page transfer budget.

**Deliberately not taken.** The MotionSites prompt texts
themselves are not taken: the forty example prompts, the prompt
library (paid), and the media shelf (hero videos, 3D cutouts) stay
with the source — a prompt is a brief, and this pattern governs
what the result must satisfy once it exists. The MotionSites MCP
and the Studio product are not taken (see below). A scroll
narrative and a motion hero never share a page: each claims the
page's one hero effect. The demo proves the contract with a
procedural canvas scene, not a video file — generated video is
unavailable, and a stock clip would be
someone else's footage — and the check record states what the
canvas does not prove (real video compression, a video file's
transfer size).

**Evaluated in the same pass, not taken.** (1) cta.gallery: a pure
inspiration gallery (screenshots + links, filterable by industry
and pattern) with no anatomical text and no rules. frontcraft
already covers its ground — L5 pricing table, section-recipes
pricing-three / pricing-two, close-type, footer-statement, S19 CTA
repetition, copy C04 verb + object, the CTA rows in layouts — so
there is nothing to turn into a rule. (2) footer.design: a pure
inspiration gallery. frontcraft already has L8 Footer as sitemap
(brand column + 4 link columns, 14px, bottom bar, Bad vs Good),
footer-statement, and the close/footer compositions — covered.
(3) studio.motionsites.ai (MotionSites Studio): a hosted
AI site builder (free tier, Pro from $12/month). It is a tool, not
a design system, and there is nothing in it that becomes a rule,
a pattern, or a skill for frontcraft — frontcraft is the system a
builder's agent follows, not a hosted builder.

**Constraint.** A motion hero is allowed only where the motion is
the subject (a place, a film, a product in use). Never on a
data-dense screen, never as decoration, never with a scroll
narrative on the same page. A page that ships a real video
re-checks the transfer budget against the actual file; the canvas
demo is a stand-in for the contract, not a claim that video
behaves the same.

## D27 — Carousel discipline: one slide, one peek, autoplay off by default

**Decision.** Add `patterns/carousel.md` (geometry, controls,
autoplay, reduced motion, three forms, Detect greps, Bad vs
Good), anti-slop rule S31 (a carousel with no controls, or
autoplay the reader cannot stop), and the runnable demo
`examples/carousel/` (Meridian Press, a fictional letterpress
studio: four prints, one slide in view, 24px peek, autoplay off
by default, `inert` off-screen slides, M13 drag snap). The
self-check gains the carousel sub-check in Check 8, and the
micro-interactions skill gains Step 12.

**Source.** Technique names from the public catalogue listing
of [SceneAI](https://sceneai.art) (read 2026-12-07: "3D
Infinite Coverflow Carousel", "Curved Image Gallery", "3D
Image Ring", "Liquid Glass Curl Carousel"). No prompt text is
copied from the source — the prompts are the source's paid
product (free part, $49 premium, $199 lifetime) — and no media
is copied. The pattern takes the technique names and writes its
own contract in frontcraft's numbers: D5 presets, M13 drag
snap, M15 pause control, check 12 (WCAG 2.2). The licence
question does not arise for names, and the source's terms are
not a licence grant for its prompts; nothing is taken that
needs one.

**Reason.** frontcraft had no carousel discipline at all: the
only mentions in the repo were incidental (a rebuild checklist
item, a prompt-enhancement word list). A carousel is one of the
most common generated components, and its failure modes are
all control failures, not taste failures: autoplay the reader
cannot stop, dots as `<div>`s, off-screen slides left in the
tab order, slides of different heights moving the page below
on every advance. D26 had already named the "depth carousel"
as a technique without giving it a discipline; this decision
supplies it. The numbers become the pattern file and S31, so a
carousel is checkable like every other rule.

**Deliberately not taken.** The SceneAI prompts themselves are
not taken: the forty-odd section prompts, the prompt library
(paid), the animated-background shelf (80+ backgrounds), and
the gradients stay with the source — a prompt is a brief, and
this pattern governs what the result must satisfy once it
exists. The animated backgrounds add nothing frontcraft does
not already cover (S18 bans the blurred blob, texture.md owns
print artifacts, section-grounds.md owns washes, M15 owns
loops). The coverflow and 3D-ring forms are taken as forms
only: inactive slides tilt at most 45° and flatten under
reduced motion; no 3D library is added, and no WebGL is
involved. Glass on a slide counts toward the S24 budget; no
new glass rule is written.

**Evaluated in the same pass, not taken.** (1) land-book.com:
a pure inspiration gallery (screenshots + links, filterable by
industry, style, and colour; some templates paid, $79–$99).
No anatomical text, no rules. frontcraft already covers its
ground — L1–L8, the hero postures, the section recipes, S27
openings — so there is nothing to turn into a rule. (2)
recent.design (formerly Godly): a pure curated gallery, free
to browse, animated thumbnails, one tech-stack annotation per
entry (framework, hosting, styling, component library). The
annotation is metadata about other sites, not a rule; the
gallery itself is inspiration. (3) landdding.com: a pure
inspiration gallery (daily/weekly picks, Design and AI
categories, templates, blog). Same verdict as (1) and (2):
nothing rule-shaped. The three galleries are recorded here so
the next pass does not re-evaluate them as if they were
unseen.

**Constraint.** A carousel is a control, not a layout: at most
2 per page, at most 1 autoplaying, 3–8 slides, one fixed
height. Manual navigation clamps at the ends (Previous
disabled on the first slide, Next on the last); autoplay wraps
from the last slide to the first — the two do not share a rule
because they are not the same action. A hero carousel claims
the page's one hero effect (D6). A slide that opens a detail
view uses the M5 shared element; the carousel itself does not
animate the opening.

## D28 — Text swap: one word changes, the line never moves

**Decision.** Add recipe M17 to `patterns/motion-recipes.md`
(text swap: slot sized to the widest value, ≥ 2.5s per value,
0.3s opacity + 4px rise, one pass by default, final value
static under reduced motion), a step in
`skills/micro-interactions/SKILL.md` (Step 12, shared with
the carousel), and the text-swap sub-check in self-check
Check 8. No new example: the recipe is code-level, and it
follows the D23 precedent (M10–M16 were added without a new
example). The demo gap is recorded in the pattern file's
neighbour — the carousel example's check record states it.

**Source.** The rotating value-prop lines in the public feed
listing of [60fps.design](https://60fps.design) (read
2026-12-07: Brick "Intro Value Prop Text Flip", Runmo "Intro
Value Prop Carousel" — video clips of real iOS apps, free to
browse). No timing data is published by the source and no
footage is copied; the numbers are frontcraft's own (M10's 4px
text-swap travel, the 0.3s cross-fade, the M15 pause rule).

**Reason.** The 60fps vocabulary was audited against the
existing recipes before anything was added: card scale morph
maps to M5 (shared element), bottom-sheet open to M2 + M13
(dialog entrance + drag snap), drag-to-adjust wheel to M13,
splash animations to M11/M16 (staged hero entrance), looping
pictures and counters to M15, ticket pop and shuffle to M15
loops. The one uncovered item is the rotating word inside a
headline: a staple of generated landing pages with real
failure modes — the slot resizing to each value (a layout
shift on every swap), a sub-second interval (unreadable), a
scale-and-blur swap (unreadable mid-swap), a loop with no
pause control. M17 names the failure and the fix, so a text
swap is checkable like every other recipe.

**Deliberately not taken.** The 60fps video clips themselves
are not taken: they are recordings of other apps' interfaces,
and frontcraft has no video shelf. The spring/duration numbers
in the surrounding literature (Emil Kowalski's tables,
read 2026-12-07) are not taken either: frontcraft already has
its own duration table (M10) and its four named presets (D5),
and a second table would contradict the first. The bottom
sheet is not taken as a separate recipe: it composes from M2
(dialog/drawer entrance) and M13 (drag snap) already, and a
third name for the same composition would be a duplicate.

**Constraint.** One swap slot per page; 1–3 words per value,
at most 4 values; the static part of the line carries the
category (C01). A swap never runs on a value the reader must
compare (a price, a date, a number — a swapping number is a
count-up without a source, M6). Looping needs the M15 pause
control; without it, the swap runs one pass and stops on the
final value, which is the page's real headline word.

## D29 — Forms: behaviour contract by form type, adapted from GOV.UK, Primer, and Carbon

**Decision.** Add `patterns/forms.md`: form-type decision table
(wizard / settings / dialog / auth), the submit-then-inline
validation state machine, error-summary thresholds (always for
wizards, ≥ 3 for product forms), required-marking by majority,
the input discipline table (type / inputmode / autocomplete,
never `type="number"`, never block paste, avoid `maxlength`),
password Show/Hide and single-field OTP, character count,
file-upload error templates, check-answers and confirmation
contents, and destructive friction by blast radius.
`components.md` C2 stays field anatomy and links out; the
saas-dashboard Forms section keeps density and points here.

**Source.** GOV.UK Design System (alphagov/govuk-design-system,
alphagov/govuk-frontend — code MIT, documentation OGL 3.0; no
branding or typeface taken), Primer form/delete patterns
(primer.style), Carbon form pattern
(carbon-design-system/carbon, Apache-2.0), all read 2026-12-13.
The three disagree on timing, summary threshold and required
marking; the file encodes the decision by form type rather
than picking one dogma. Wording templates are adapted, not
copied wholesale.

**Reason.** Form coverage was wiring only (C2, one llms.txt
line): nothing governed when validation runs, how errors are
announced, or what an input must declare — exactly the
decisions generated forms get wrong (keystroke validation,
per-digit OTP boxes, `type="number"`, pre-disabled submit,
bare "Invalid input"). The state machine (validate on submit;
after failure, invalid fields re-validate while typing, valid
fields only after change + blur) is the most directly
encodable rule found in any of the three systems.

**Deliberately not taken.** USWDS's validation checklist and
input mask (both failed their own usability/accessibility
research; the checklist is deprecated after v3.12.0). Carbon's
radio pre-selection (manufactures data on consequential
choices) and disabled-submit on short forms (hides what is
missing). GOV.UK one-question-per-page as a universal rule
(wrong for dense settings) and its no-`required`-attribute
position (inseparable from its server-rendered context;
programmatic requiredness stays). Unverified completion-time
statistics from secondary syntheses — plausible, untraceable,
not encoded as parameters.

**Constraint.** One required-marking convention per product.
Error summary wording identical to inline wording. Submit
never pre-disabled. Server validation always runs.

## D30 — Modern CSS platform: container queries, view transitions, anchored overlays

**Decision.** Three integrations, each at the maturity its
support earns. (1) `patterns/container-queries.md`:
media/container decision rule, containment silent-failure
bans, named containers, `rem` component breakpoints from
content failure, `cqi` clamping, multi-slot verification
(wired into self-check Check 9). (2) Recipe M18 in
`patterns/motion-recipes.md`: view transitions inside the D5
budgets (root fade 180–300ms, morph 250–400ms, 500ms ceiling,
unique names, slow work before the callback, explicit
reduced-motion handling on both sides). (3) Recipe C11 in
`patterns/components.md`: CSS anchor positioning for
tooltips/menus/popovers with ordered flip fallbacks, triple
`@supports` gate, and a working non-anchor fallback.

**Source.** MDN documentation (mdn/content — facts extracted,
prose not copied), support data from mdn/browser-compat-data
(CC0) and web-platform-dx/web-features (Apache-2.0), Chrome
for Developers view-transition guides, web.dev Learn CSS
anchor positioning, all read 2026-12-13. Support as recorded:
container size queries Baseline widely available 2025-08-14;
same-document view transitions Baseline newly available
2025-10-14; cross-document newest (Firefox 162, December
2026) and therefore decoration only; anchor positioning core
Baseline newly available January 2026, fallback mandatory.

**Reason.** Zero coverage of all three, and each maps to a
named weakness: component responsiveness had no method behind
the 320px/200% criteria (viewport breakpoints cannot express
"wide in the main column, narrow in the sidebar"); route
changes had no motion contract; overlay positioning math was
left to JavaScript measurement or hand-rolled absolute
placement. Each integration names the silent failure
generated code hits (container on the component itself,
duplicate transition names aborting the transition, obsolete
`inset-area` syntax) — the checkable form frontcraft uses.

**Deliberately not taken.** Scroll-state container queries
(Chromium-only), element-scoped view transitions
(Chrome-only), anchored container queries and
`position-visibility` as load-bearing rules (uneven support),
container/anchor polyfills as defaults (maintenance-mode or
opt-in legacy only), style queries as the primary variant
system (newly Baseline; classes stay the baseline), the
Tailwind v3 container-query plugin as a dependency (v4 has it
built in), and every pre-2025 anchor syntax example.

**Constraint.** Container queries own component shape; page
breakpoints do not move. View transitions never exceed the
500ms feedback ceiling and never run unguarded. Anchored
overlays keep primitive behaviour (focus trap, Escape) —
anchor positioning replaces positioning math only.

## D31 — Dark hierarchy tiers: measured surface steps, three accent roles

**Decision.** Strengthen the dark rules with measured tiers:
resting card one step (≈1.07–1.14:1) + border; structural
region (sidebar, top bar, inspector) two-step jump or accent
tint (≈1.15–1.30:1); overlay a further step + border +
shadow. Accent split into three roles with three values
(saturated small solid; lighter desaturated text/icon at
5:1–7.5:1 preferred; dark container tone for regions),
saturated solid area 1–3% of viewport (5% ceiling), primary
text ≈13:1–16.5:1, readable secondary ≈6:1–9:1, selective
media dimming. Landed in `rules/design-tokens.md` §4.3 and
the Dark Technical preset's hierarchy-tiers rule.

**Source.** Published dark token values from Radix Colors
(radix-ui/colors, MIT), Primer (primer/primitives, MIT),
Carbon (carbon-design-system/carbon, Apache-2.0) and Material
3 surface-container roles (material-components/material-web,
Apache-2.0), read and recomputed 2026-12-13: adjacent-step
ratios Radix Slate dark 1.07–1.14, Primer dark 1.09–1.25,
Carbon Gray 100 1.20–1.48; Carbon solid blue as dark text
3.62:1 vs its dark link blue 7.68:1.

**Reason.** The Dark Technical preset had starter values and
accent discipline but no tier rule, and the benchmark dark arm
lost first impression to a control with a dark sidebar plus a
saturated accent. The measured data explains why: one-step
separation (~1.1:1) is a card boundary, not structure. The
tiers give the preset the missing structural signal without
licensing glow or neon (S01/S18 unchanged).

**Deliberately not taken.** Material 2 elevation-overlay
percentages as current guidance (superseded by surface-
container roles), literal 60-30-10 area enforcement (measured
product interfaces use far less saturated area; the 1–3%
budget replaces it), blanket image dimming, and any system's
palette values themselves — frontcraft keeps its own tokens
and takes the ratios.

**Constraint.** Dark is not light inverted (unchanged);
hierarchy comes from lightness steps and hairlines, shadows
only on genuinely floating layers; saturated solid never
becomes a full sidebar background by default.

## D32 — Performance harness: zero-dependency CDP measurement for Check 13

**Decision.** Add `scripts/perf.mjs`: plain Node (≥ 22), no
dependencies, drives headless Chromium over CDP (the browser
the screenshot checks already use), injects buffered
PerformanceObservers before navigation, collects transfer and
requests from Network events, runs median-of-3 sequentially at
1440 and 390, and evaluates the Check 13 budget table with
WARN/FAIL rows and a failing exit code. Two profiles: local
(unthrottled regression) and mobile (CDP Slow 4G + 4× CPU,
labelled a lab profile, never a Lighthouse score). Self-check
Check 13 now names the command instead of calling the harness
separate work. Not wired into `verify.mjs`: timing variance
would make the repo gate flaky; measurement runs on demand.

**Source.** Metric semantics from GoogleChrome/web-vitals
(Apache-2.0: buffered observers, session-window CLS,
last-entry LCP), throttling and median-aggregation model from
GoogleChrome/lighthouse and lighthouse-ci documentation
(Apache-2.0), read 2026-12-13. Method implemented from the
platform APIs; no code copied. Verified on three examples
2026-12-13: saas-console PASS (JS parsed 541 KiB WARN),
cinematic-hero PASS, editorial-landing mobile profile PASS
(FCP median 2.25s, LCP 3.06s, CLS 0).

**Reason.** Check 13 had thresholds and no instrument — the
one check that could not be run. Raw CDP reuses the existing
browser, adds no package weight, and keeps examples
representative (observers injected by the harness, nothing
shipped in the page). The assertion shape (warn/error,
explicit median) is borrowed from Lighthouse CI without its
dependency stack.

**Deliberately not taken.** Lighthouse CI as a mandatory
dependency (heavy; optional external validation instead),
sitespeed.io (monitoring/reporting weight), Unlighthouse
(parallel whole-site scanning — variance by design), shipping
web-vitals inside examples (contaminates the measurement),
naive CLS summation, Resource Timing as the only transfer
source, and any claim that CDP throttling equals Lighthouse
simulated throttling.

**Constraint.** Sequential runs, fresh target per run, cache
disabled, raw runs printed beside medians. Budget numbers
live in one table in the script, kept in sync with Check 13.

## D33 — Executors: source checker and browser QA; rule conflicts adjudicated

**Decision.** Two more zero-dependency scripts beside `perf.mjs`.
`scripts/check.mjs <project-dir>` consolidates the self-check's
source greps into one program: 34 rules, 23 auto (FAIL) and 11
semi-auto (WARN candidates a human confirms), each finding carrying
its rule ID and file:line. `scripts/qa.mjs <dist-dir>` drives
headless Chromium over CDP like `perf.mjs` and machine-checks the
rendered page: screenshots at 1440/1024/768/390, horizontal
overflow with the offending elements named, console and network
errors, dead controls (static and click-probed), a form smoke test
that never submits off the machine, contrast sampling of rendered
text, and tap targets. Both print a timestamped verdict block and
exit non-zero on FAIL; the self-check requires the blocks pasted
into the handover, so a check that was not run cannot be reported
as passed. Every anti-slop rule and self-check item now carries a
coverage tag — auto, semi-auto, or manual — so enforcement is
stated honestly instead of implied.

**Adjudications recorded with this change.** The rules had drifted
into contradicting each other in places; encoding them before
settling the contradictions would have frozen random FAILs into
the tools. Settled, winner first: the main CTA keeps one wording
in nav/hero/close/phone bar and appears nowhere else (C05 over
S19's blanket repeat ban; S19 keeps section discipline); the
ALL-CAPS eyebrow cap is 1 per page, hero only (S04 over C07's 1–2;
scroll-narrative beat markers are chapter markers, exempt, but
never in the caps stamp style); feature count follows the brief
(C10 §10.4 over S15's cap of 3; identical triples still fail);
card-grid cap is 1 per page and the grep is a candidate finder
(S03); the frosted glass card's resting shadow is the one named
exception to S12, and a link card gets one hover signal — shadow
or background, never both (S12/S13); Inter recorded as the body
family beside a display family passes S09 — the absence of a
decision is the tell, not the family; families are at most
2 + 1 mono everywhere, loaded families fail above 3, and 350 is
allowed only for dark-mode body text; radius assignment follows
the derived scale by role (sm badges/tags/code, md
buttons/inputs/cards, lg modals/panels, max 3 values per page) —
the formula wins over the stale pixel assignments; token
gradients for the single hero effect and single-word headings
stand (S01/S17), grounds use masks only (S29); missing facts use
one mechanism, the marked `data-fill` slot, max 2 per page (C12.3
over S07's `[metric]` label; assumed place hours/prices under
C13.5 are the one exception); interface buttons use the plain
operation verb (C11) while page actions use the C04 allowlist;
hit area is 44px on touch, 40px desktop, and small visuals pad
their hit area (S05 over the primitives recipe's bare sizes);
Base UI `Positioner` nesting applies to anchored popups only —
Dialog and Drawer popups sit directly in `Portal`. S25 is now a
gate pointer into copy.md and S27's twelve openings live inside
S04, so each rule has one home.

**Reason.** The gate's standards were written down; its execution
was honour-based — the checker and the checked were the same
party, and the verdict was prose. These two scripts turn the
machine-checkable majority into evidence with timestamps and
screenshot paths, at the same zero-dependency weight as
`perf.mjs`. What they deliberately do not do is judge quality: a
page can pass every executor and still be mediocre. Error
detection and design judgement are different systems, and only
the first one is automated here.

**Deliberately not taken.** A visual quality score inside qa.mjs
(screenshots are evidence for a human or a rubric, not a number
the tool invents), Playwright/Puppeteer as dependencies (raw CDP
covers the need), wiring qa.mjs or check.mjs into `verify.mjs`
(they check user pages, not this repo; verify keeps the repo
gate), and renumbering decisions after removals (gaps in a
decision log are normal).

**Constraint.** Executors encode the rule text; where an executor
and a rule disagree, the rule wins and the executor is fixed.
Semi-auto WARNs never block handover by themselves — they require
a human read recorded in the verdict. Verified 2026-12-13:
check.mjs passes all nine examples — after genuine findings were
fixed in four of them (default-cast demo names in saas-console;
font tokens naming families that were never loaded or licensed
in editorial-landing, presentation-deck, and scroll-narrative,
now loaded with source and licence recorded) and three false
positives were tuned out of the checker (the M6 count-up's
sanctioned 0.6s, icon-only circular deck controls, a font family
named Bespoke Sans) — and fails a planted-slop fixture on every
planted class. qa.mjs passes saas-console, editorial-landing,
and carousel — the latter two with a warning that the font CDN
was unreachable from the test network and the fallback stack
rendered, which is reported, not hidden — and fails a
planted-broken page on overflow, console errors, dead link,
contrast, tap target, and form labelling. Its first run over the
examples also caught a 20px tap target in carousel, since fixed.

## D34 — Context budget: L1 kernel, per-preset files, llms-lite

**Decision.** The mandatory pre-read is now `rules/core.md` (8 KB:
build order, token discipline, the 32 bans in one line each, preset
choice, executors, gate, on-demand triggers) plus the one preset
file the page picks and one scenario skill. The five rule files
(317 KB together) became reference, read when a trigger fires —
primitives before an overlay, copy before page copy, anti-slop full
text when `check.mjs` flags a ban — instead of "read in full before
writing code". The seven presets moved out of the single 42 KB
`rules/aesthetic-presets.md` into `rules/presets/<name>.md`, one
file each; the old path is now the chooser (P0, category map,
recording rules) so existing references still resolve. For web chat
with no repo access there is `llms-lite.txt` (under 8 KB,
self-contained: bans, preset values, token template, self-check
summary, no instruction pointing at a local file); `llms.txt` stays
the full condensed rulebook and says so at the top. The self-check
skill shrank from 1,043 lines to under 100: executors first, manual
criteria compressed but complete, check numbering unchanged.

**Reason.** Entry points used to order roughly 100k tokens of
pre-read before the first line of code — attention dilution and
token burn for every user, on every page — and `llms.txt` told a
web chat with no repo access to go read local files it cannot see.
Progressive disclosure existed at the skill layer only. The kernel
plus executors carry the normative weight; the long files keep the
full text for the moment a rule actually bites.

**Deliberately not taken.** Deleting or summarising away rule text
(the L2 files are unchanged in substance), splitting the scenario
skills (the deck skill is still the largest single load), and a
generated llms-full (the hand-maintained `llms.txt` plus check-docs
count checks keep drift visible without a build step).

**Constraint.** Core one-liners never override the full rule text;
where they disagree, the rule file wins and core.md is fixed.
`check-docs.mjs` now also guards the ban count stated in core.md
and llms-lite.txt and the preset file count, so the kernel cannot
drift from the rules it summarises.

## D35 — Verifiable verdicts, CJK rules, CI, and repo slimming

**Decision.** The executors now emit timestamped, content-hashed
JSON, and `scripts/verdict.mjs` assembles the self-check verdict
mechanically from that evidence: machine failures fail the gate,
manual items stay pending until attested, and no conclusion is
hand-written. `scripts/qa.mjs` gains CDP keyboard traversal (tab
order, visible focus, Escape on overlays). Fixture tests cover
every registered source rule, the browser checks, and verdict
aggregation; CI runs documentation checks, tests, and repo
verification on push and pull requests. `rules/cjk.md` (K01–K12)
adds Chinese/Japanese/Korean typography and copy discipline,
including Chinese ban lists enforced by `scripts/check.mjs`
(registry 34 → 38 checks). Duplicate screenshots were removed and
large preview PNGs converted to WebP, cutting the repository from
about 27 MB to about 20 MB excluding dependencies and git data.

**Reason.** A pasted verdict that cannot be tied to the checked
source and build is still self-report. Hashes, timestamps, tests,
and CI make the gate evidence reproducible; CJK pages need their
own measure, leading, tracking, font, and copy values rather than
Latin defaults; duplicate and oversized screenshots tax every
clone without adding evidence.

**Deliberately not taken.** A visual quality score inside the
executors (error detection is not design judgment), generated
single-source indexes, config tiers, and hosted galleries. Those
remain separate decisions if the project grows into them.

## Directory structure

```
frontcraft/
├── AGENTS.md                  # root entry point (Antigravity / Codex / generic)
├── CLAUDE.md                  # Claude Code entry point
├── DECISIONS.md               # this file
├── LICENSE                    # MIT
├── README.md                  # project overview, usage, examples
├── CHANGELOG.md               # release notes (v0.1.0, untagged)
├── llms.txt                   # full condensed rulebook (long-context agents)
├── llms-lite.txt              # D34 — self-contained lite rulebook for web chat
├── previews/                  # example + A/B screenshots
├── .cursor/
│   └── rules/
│       ├── frontcraft.mdc     # always-on: kernel + preset + skill + executors
│       ├── tokens.mdc         # design tokens (points at rules/design-tokens.md)
│       └── anti-slop.mdc      # anti-slop bans (points at rules/anti-slop.md)
├── research/
│   └── github-breakdown.md    # competitor teardown, gap analysis
├── rules/
│   ├── core.md                # D34 — always-loaded kernel (8 KB)
│   ├── anti-slop.md           # 32 banned slop patterns + replacements (D17–D28, D33)
│   ├── design-tokens.md       # executable token spec
│   ├── aesthetic-presets.md   # preset chooser: P0 + category map (D17, D22, D34)
│   ├── presets/               # D34 — one file per preset, read only the chosen one
│   ├── copy.md                # copy system C01–C14 (D20)
│   ├── cjk.md                 # CJK type + copy K01–K12 (D35)
│   └── primitives.md          # Radix/Base UI composition + a11y lint rules
├── skills/
│   ├── landing-page/
│   │   └── SKILL.md           # marketing / product landing page
│   ├── saas-dashboard/
│   │   └── SKILL.md           # dense product UI
│   ├── micro-interactions/
│   │   └── SKILL.md           # motion and micro-interactions
│   ├── website-rebuild/
│   │   ├── SKILL.md           # D15 — rebuild an existing site as clean code
│   │   └── references/
│   │       └── prompt-enhancement.md  # D24 — prompt enhancement for DESIGN.md briefs
│   ├── presentation-deck/
│   │   └── SKILL.md           # D17 — fixed-stage presentation deck
│   └── self-check/
│       └── SKILL.md           # handover gate: executors + manual checks (D33, D34)
├── patterns/
│   ├── layouts.md             # layout recipes
│   ├── components.md          # component recipes
│   ├── motion-recipes.md      # motion recipes
│   ├── rebuild-compare.md     # D15 — matched-size comparison, motion-driver table, asset extraction
│   ├── liquid-glass.md        # D16 — glass material: three grades, press light, budgets
│   ├── deck-stage.md          # D17 — deck-stage contract: scale, switching, print, controller
│   ├── scroll-narrative.md    # D18 — scrub narrative: engine, seams, camera, moments budget
│   ├── diagrams.md            # D19 — chart selection, connector rules, honesty rules
│   ├── explainer.md           # D19 — Explainer one-page mode, viewer behaviour
│   ├── surface-polish.md      # D21 — concentric radius, shadow recipes, icon stroke, optical alignment
│   ├── texture.md             # D21 — texture budget and print artifacts
│   ├── section-grounds.md     # D21 amendment — five soft grounds, deal discipline
│   ├── font-pairing.md        # D25 — pairing rules, verified Fontshare table, CSS API recipe
│   ├── cinematic-hero.md      # D26 — motion-media Hero contract: still twin, pause, budget
│   ├── carousel.md            # D27 — carousel: one slide, peek, controls, autoplay, reduced motion
│   ├── page-shapes.md         # D22 — 21 page shapes, fingerprint, SaaS deck
│   ├── section-compositions.md  # D22 — 17 compositions, hero postures, nav forms
│   ├── heroes.md              # D22 — 11 dealt heroes, place hero, hero rules
│   ├── section-recipes.md     # D22 — section recipes in one six-part format
│   ├── forms.md               # D29 — form behaviour contract by form type
│   └── container-queries.md   # D30 — component responsiveness, multi-slot verification
├── examples/
│   ├── editorial-landing/     # Fieldnotes — editorial landing page
│   ├── saas-console/          # Ledgerline — dense payments console
│   ├── interaction-showcase/  # Tidepool — interactive showcase
│   ├── presentation-deck/     # D17 — fixed-stage deck, 3 slides at 3 densities
│   ├── scroll-narrative/      # D18 — six-beat scrub narrative, no video file
│   ├── diagrams/              # D19 — Harbor Roast: 5 charts, drill-down figure, Explainer
│   ├── type-specimen/         # D25 — three faces, live load status, sixteen-family table
│   ├── cinematic-hero/        # D26 — Dune & Tide: canvas seascape hero, still twin, pause control
│   └── carousel/              # D27 — Meridian Press: four prints, one slide, peek, autoplay off
├── benchmarks/
│   ├── AB-REPORT.md           # A/B verdict (round-1 FAIL + re-run PASS)
│   ├── control/               # unguided baseline apps (deliberately unpolished)
│   │   ├── coffee-landing/
│   │   ├── podcast-dashboard/
│   │   └── screenshots/
│   ├── treatment/             # frontcraft-guided apps + CHECKS.md each
│   │   ├── coffee-landing/
│   │   ├── podcast-dashboard/
│   │   ├── podcast-dashboard-dark/  # Dark Technical arm of the podcast page
│   │   └── shots/
│   └── ab-shots/              # reviewer evidence, round 1 + re-run `r2-`
├── tests/                    # executor fixture tests (D35)
├── .github/workflows/        # CI: docs, tests, verify (D35)
└── scripts/
    ├── verify.mjs             # repo-wide checks (no TODOs, no dead links)
    ├── check.mjs              # D33 — source checker (38 rules, no deps)
    ├── check-docs.mjs         # frontmatter + stated-count consistency (verify check 6)
    ├── qa.mjs                 # D33/D35 — browser QA + keyboard traversal (CDP, no deps)
    ├── perf.mjs               # D32 — Check 13 measurement harness (CDP, no deps)
    └── verdict.mjs            # D35 — mechanical verdict from executor evidence
```
