# Changelog

## [0.1.0] - 2026-12-13

First public version. frontcraft is a rulebook, pattern library, and
worked examples for building frontend pages that don't collapse into
the same template look: one aesthetic direction picked before any
code, one token file, real component behavior, and a self-check gate
at the end.

### Included

- **Rules** (`rules/`): an always-loaded kernel (`core.md` — build
  order, token discipline, the bans in one line each, preset choice,
  on-demand triggers), 32 anti-slop bans with replacements
  (`anti-slop.md`), and reference rules for design tokens, copy, CJK
  typography and copy (`cjk.md`, K01–K12), and component primitives, read when their trigger fires.
- **Presets** (`rules/presets/`): seven named aesthetic directions —
  Precision SaaS, Editorial Warm, Dark Technical, Swiss Modern,
  Paper & Ink, Paper Desk (pilot), Type Specimen — each with real
  type, spacing, and color values. The chooser in
  `rules/aesthetic-presets.md` maps page categories to presets; a
  page picks exactly one before writing tokens.
- **Patterns** (`patterns/`): 21 recipes — layouts, page shapes,
  heroes, section compositions and grounds, forms, container queries,
  motion, charts and diagrams, carousel, liquid glass, scroll
  narrative, cinematic hero, font pairing, deck stage, rebuild
  comparison — with the parameters and the reasons behind them.
- **Skills** (`skills/`): five scenario playbooks (landing page,
  SaaS dashboard, micro-interactions, presentation deck, website
  rebuild) plus the self-check handover gate, sixteen numbered
  checks.
- **Examples** (`examples/`): nine runnable React 19 + TypeScript +
  Vite + Tailwind v4 apps, each in a different visual system,
  including the A/B benchmark in `benchmarks/` — guided vs unguided
  builds of the same pages, including the round that failed.
- **Executors** (`scripts/`, zero-dependency Node):
  `check.mjs` for 38 source-level rules (including Chinese ban
  lists), `qa.mjs` for browser QA (screenshots at four widths,
  overflow, console errors, dead controls, forms, contrast, tap
  targets, keyboard traversal), `perf.mjs` for the performance
  budgets, `verdict.mjs` to assemble the handover verdict from
  timestamped, content-hashed executor evidence, `verify.mjs` for
  the repo itself, and `check-docs.mjs` for documentation
  consistency. Fixture tests cover the executors; CI runs docs,
  tests, and verification on push and pull requests.
- **Entry points**: `AGENTS.md` / `CLAUDE.md` / `.cursor/rules/` for
  coding tools, `llms-lite.txt` as a self-contained rulebook for web
  chat, `llms.txt` as the full condensed rulebook. The 32 recorded
  decisions and their reasons are in `DECISIONS.md`.

### Known limits

- Keyboard traversal is machine-checked for tab order, visible
  focus, and Escape; visual-order judgment and menu arrow keys
  remain manual. 200% zoom hasn't been measured on every example.
- A few pattern recipes don't have a visual demo yet; one example
  still wants real photography instead of CSS scenery; the console
  example's JS bundle sits over our own warning line.
- Paper Desk is a pilot preset: its values are assigned at first use,
  not proven in a shipped example yet.
- Context cost is real. The mandatory floor is roughly 13–18k tokens
  depending on scenario, but a typical build that reads the triggered
  rule files in full runs well over 30k tokens (see the table in
  README.md). The executors detect errors; whether a page is actually
  good is still judged from the screenshots.
