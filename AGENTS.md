# frontcraft — agent instructions

You are building frontend pages with frontcraft. Read this file first, then
follow it in order. Do not skip steps.

## 1. Load the rules (normative — they override taste)

Read these two files in full before writing any code:

- `rules/design-tokens.md` — the token system. Detect the Tailwind major
  version first (v3 HSL vs v4 OKLCH — the two never mix), then read the
  project's token file. Every colour, size, space, radius and shadow you emit
  must come from tokens. No invented hex values.
- `rules/anti-slop.md` — 32 banned cheap-AI-page patterns with their
  replacements. If a design you are about to write matches a banned pattern,
  stop and use the replacement.

Also read `rules/primitives.md` before building any dialog, menu, select,
tooltip or popover: interactive components compose Radix Primitives (or Base
UI where noted) — never hand-roll an overlay.

Then read `rules/aesthetic-presets.md` and pick exactly one preset before
writing tokens (Precision SaaS, Editorial Warm, Dark Technical, Swiss
Modern, Paper & Ink, Paper Desk, or Type Specimen), recording the choice in
the plan and the token file header. The bans alone converge on the same bare
white page with a blue button; the preset is what makes the page a specific
product's page (P0). Read `rules/copy.md` before writing any page copy.

## 2. Pick the scenario skill (progressive disclosure)

Load exactly one skill for the page you are building:

- Landing / marketing page → `skills/landing-page/SKILL.md`
- Dense product UI (dashboard, settings, tables, admin) →
  `skills/saas-dashboard/SKILL.md`
- Motion and micro-interactions → `skills/micro-interactions/SKILL.md`
- Presentation deck → `skills/presentation-deck/SKILL.md`
- Rebuild an existing site's layout as clean code →
  `skills/website-rebuild/SKILL.md` (rights check first, then Map →
  Observe → Build → Compare; the source's design is the spec; or
  extract its design system as DESIGN.md — mode 2 in the same skill,
  with `skills/website-rebuild/references/prompt-enhancement.md` for
  turning a vague brief into a DESIGN.md brief)

Load `skills/self-check/SKILL.md` at the end of every build (it is the
handover gate, not optional).

## 3. Use patterns, don't invent layouts

`patterns/` holds 21 recipes — layouts, components and motion, plus
page shapes, heroes, section compositions and recipes, section grounds,
texture, surface polish, diagrams, explainer, font pairing, cinematic hero,
carousel, liquid glass, scroll narrative, deck stage, rebuild comparison,
forms, and container queries.
Copy the Good form and adapt its tokens — do not invent a new layout from
scratch when a pattern covers the job.

## 4. Build in the open, verify before handover

1. Write the token file first (`tokens.css` or the project's equivalent),
   then components, then composition. Never write a page before its tokens exist.
2. Run the project's build and type check. Both must be green.
3. Run the executors, then the self-check skill
   (`skills/self-check/SKILL.md`): `node scripts/check.mjs <project-dir>`
   for the source rules, `node scripts/qa.mjs <dist-dir>` for browser QA
   (screenshots, overflow, console errors, dead controls, forms,
   contrast, tap targets), `node scripts/perf.mjs <dist-dir>` for the
   performance budgets. Paste each verdict block into the handover.
4. Look at the qa.mjs screenshots at 1440 / 1024 / 768 / 390 px. Fix what
   you see. Maximum 3 fix rounds.
5. Hand over only when every check passes. A page that fails a check is not
   done, however good it looks.

## 5. Hard bans (no exceptions)

- No purple/blue gradient wash as a background. No emoji as icons or bullets.
- No card-grid-everything: if the page is a grid of identical cards, the
  layout is wrong.
- No ALL-CAPS label above every heading. No pill buttons/badges by default.
- No nested cards. No fabricated numbers in counters or stats.
- No `outline: none` without a visible `:focus-visible` replacement.
- No hand-rolled dialog/menu/select/tooltip/popover.
- No animation on `width`, `height`, `top` or `left`. No duration above
  0.5 s for feedback motion. No looping animation without a reduced-motion
  branch.
- No size, colour, space or radius off the token scale without a comment
  justifying it.

## 6. Where things live

- Decisions and rationale: `DECISIONS.md`
- Research basis: `research/github-breakdown.md`
- Rules: `rules/` · Skills: `skills/` · Patterns: `patterns/`
- Runnable examples: `examples/` (nine apps across the presets)
- Benchmarks and verification harness: `benchmarks/`
