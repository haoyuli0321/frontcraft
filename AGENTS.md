# frontcraft — agent instructions

You are building frontend pages with frontcraft. Read this file and
`rules/core.md` first, then follow them in order. Do not skip steps.

## 1. Load the kernel, then read on demand

Mandatory pre-read, and nothing else before writing code:

- `rules/core.md` — build order, token discipline, the
  32 banned cheap-AI-page patterns in one line each, preset choice,
  executor commands, and the gate. This is the normative core; it overrides
  taste.
- The one preset file you pick (`rules/presets/<name>.md`), chosen
  from the category map in core.md before writing tokens. Record the
  choice in the plan and the token file header. Bans alone converge
  on the same bare white page with a blue button; the preset is what
  makes the page a specific product's page (P0).
- Exactly one scenario skill (§2).

Everything else is reference, read when its trigger fires — core.md
lists the triggers. In short: `rules/primitives.md` before any
dialog, menu, select, tooltip or popover (never hand-roll an
overlay); `rules/copy.md` before writing page copy;
`rules/cjk.md` before any zh/ja/ko page (it overrides Latin
type/copy values);
`rules/design-tokens.md` when setting up tokens or charts;
`rules/anti-slop.md` full text when `scripts/check.mjs` flags a ban.
Do not pre-read the big rule files in full; the executors enforce
the machine-checkable rules, and core.md carries the rest.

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
scratch when a pattern covers the job. Read a pattern file when you
build that component or section type, not before.

## 4. Build in the open, verify before handover

1. Write the token file first (`tokens.css` or the project's equivalent),
   then components, then composition. Never write a page before its tokens exist.
2. Run the project's build and type check. Both must be green.
3. Run the executors, then the self-check skill
   (`skills/self-check/SKILL.md`): `node scripts/check.mjs <project-dir>`
   for the source rules, `node scripts/qa.mjs <dist-dir>` for browser QA
   (screenshots, overflow, console errors, dead controls, forms,
   contrast, tap targets, keyboard traversal),
   `node scripts/perf.mjs <dist-dir>` for the performance budgets,
   then `node scripts/verdict.mjs <project-dir> <dist-dir>` to
   assemble the mechanical handover verdict from executor evidence.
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

- Always-loaded kernel: `rules/core.md`
- Decisions and rationale: `DECISIONS.md`
- Research basis: `research/github-breakdown.md`
- Rules: `rules/` (presets in `rules/presets/`) · Skills: `skills/` ·
  Patterns: `patterns/`
- Web-chat entry points: `llms-lite.txt` (self-contained) ·
  `llms.txt` (full condensed rulebook)
- Runnable examples: `examples/` (nine apps across the presets)
- Benchmarks and verification harness: `benchmarks/`
