# frontcraft — Claude Code instructions

This repo teaches you to build frontend pages without cheap AI-template
tells. `AGENTS.md` (repo root) is the normative instruction file — read it
and `rules/core.md` in full and follow them in order. This file adds only
Claude Code specifics.

## How to work here

1. **Kernel first.** `rules/core.md` is the mandatory pre-read: build
   order, token discipline, the 32 bans in one line each, preset
   choice, executors, gate. Pick exactly one preset from the category
   map in core.md and read only that file (`rules/presets/<name>.md`)
   before writing tokens; record the choice. The big rule files are
   reference, read on trigger — `rules/primitives.md` before any
   dialog, menu, select, tooltip or popover; `rules/copy.md` before
   writing page copy; `rules/anti-slop.md` full text when
   `scripts/check.mjs` flags a ban. Do not pre-read them in full.
2. **One scenario skill.** Load exactly one of `skills/landing-page/`,
   `skills/saas-dashboard/`, `skills/micro-interactions/`,
   `skills/presentation-deck/`, `skills/website-rebuild/` (each has a
   `SKILL.md`), then `skills/self-check/` as the handover gate.
3. **Patterns over invention.** `patterns/` holds `Bad vs Good` recipes from
   top-tier open-source projects. Use the Good form; read a pattern
   file when you build that component or section type.
4. **Verify before handover.** Build + type check green, then run the
   executors — `node scripts/check.mjs <project-dir>` (source rules),
   `node scripts/qa.mjs <dist-dir>` (browser QA: screenshots at 1440 /
   1024 / 768 / 390 px, overflow, console errors, dead controls, forms,
   contrast, tap targets), `node scripts/perf.mjs <dist-dir>` (budgets) —
   and finish the `skills/self-check/` gate, pasting each verdict block
   into the handover. Max 3 fix rounds. A failing check means the page is
   not done.

## Skills

frontcraft skills are plain `SKILL.md` files under `skills/`. They are
self-contained: each states its scenario, its token requirements, its
step-by-step build order and its checks. When a user asks for a page, pick
the skill by scenario (see `AGENTS.md` §2) rather than improvising a plan.

## Decisions

`DECISIONS.md` records every architectural decision and why. If a decision
blocks the build, say which one and propose the change — do not silently
work around it.
