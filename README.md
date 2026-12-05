# frontcraft

frontcraft is a repo you feed to your AI coding tool so it produces production-grade frontend pages without the cheap AI-template look: one token system per project, real behaviour primitives instead of hand-rolled overlays, named motion presets with hard budgets, and a self-check gate that blocks handover until the build, the contrast numbers, the primitive usage, and the anti-slop greps all pass. The rules are written framework-agnostically first (tokens, CSS, HTML semantics) and illustrated with React 19 + TypeScript + Vite + Tailwind CSS v4; the runnable examples are Vite apps on that stack.

## Two ways to use it

### Path A — IDE Agent

For Claude Code, Cursor, Codex, Antigravity, or any other IDE agent. The repo is the instruction set; no install, no account, no key.

1. Open the repo folder in your IDE.
2. Load the entry point for your tool — most tools read it automatically:
   - **Claude Code**: `CLAUDE.md` at the root is read automatically; it points at `AGENTS.md` and the rules.
   - **Cursor**: `.cursor/rules/frontcraft.mdc` is always-on and loads `rules/` for every `.tsx` / `.ts` / `.css` / `.html` file.
   - **Codex / Antigravity**: `AGENTS.md` at the repo root is the entry point — Codex reads it automatically; in Antigravity attach it to the conversation.
   - **Other IDE agents**: attach `AGENTS.md` to the conversation, or paste its contents into the agent's instructions / rules file.
3. Attach one scenario skill for your page type: landing page → `skills/landing-page/SKILL.md`; dense product UI → `skills/saas-dashboard/SKILL.md`; motion → `skills/micro-interactions/SKILL.md`; rebuild an existing site → `skills/website-rebuild/SKILL.md`.
4. Describe the page you want. The agent reads `rules/design-tokens.md` and `rules/anti-slop.md` first, writes the token file before any component, and finishes with `skills/self-check/SKILL.md` as the handover gate.
5. Do not accept the page until the self-check verdict is PASS (build + type check green, contrast computed, rendered at 1440 / 1024 / 768 / 390 px). Per-tool details are in [Use it in 1 minute](#use-it-in-1-minute) below.

### Path B — Web AI, one-click copy

For ChatGPT, Claude, Gemini, or any web chat model with no repo access.

1. Open [`llms.txt`](llms.txt) in this repo and copy the entire file (109 lines: the anti-slop bans, the token values, the motion budgets, and the self-check gate).
2. Paste it into a new chat with the web AI as the first message.
3. In the same message, or the next one, describe the page: what it is, who it is for, and the stack (default: React 19 + TypeScript + Vite + Tailwind CSS v4). Example: "Build a pricing page for a developer tool, three tiers, monthly/yearly toggle, following the pasted rules."
4. When the model delivers code, ask it to run the self-check gate from the pasted file (`skills/self-check/SKILL.md`, check 11) and paste the filled verdict; a page with any FAIL is not done.
5. For the full rules behind any line in `llms.txt`, follow the links in its §6 index — they point at the files in this repo.

## Use it in 1 minute

Pick your tool, give it the entry point plus the one skill that matches your page, then describe the page. No install, no account, no key.

**Antigravity** — Open the repo, attach these files to the conversation: `AGENTS.md` (the entry point), `rules/design-tokens.md`, `rules/anti-slop.md`, and one scenario skill from `skills/` (below). Then describe the page you want.

**Claude Code** — Open the repo. `CLAUDE.md` at the root is the entry point and is read automatically; it points at `AGENTS.md` and the rules. Attach one scenario skill from `skills/` for your page type, then describe the page.

**Cursor** — Open the repo. `.cursor/rules/frontcraft.mdc` is always-on and loads `rules/` for every `.tsx` / `.ts` / `.css` / `.html` file; `.cursor/rules/tokens.mdc` and `.cursor/rules/anti-slop.mdc` cover tokens and the anti-slop bans. Attach one scenario skill from `skills/` for your page type, then describe the page.

**Codex** — Open the repo. Codex reads `AGENTS.md` at the repo root automatically. Attach one scenario skill from `skills/` for your page type, then describe the page.

**Any other chat model** — Attach (or paste) `AGENTS.md`, `rules/design-tokens.md`, `rules/anti-slop.md`, and one scenario skill from `skills/` to the conversation, then describe the page. If the model asks for a starting instruction, paste this:

> Build the page following frontcraft: read the attached rules first, write the token file before any component, use the attached skill for the page type, and finish with `skills/self-check/SKILL.md` as the handover gate. Do not hand over until every check in it passes.

**Which skill?** Landing / marketing page → `skills/landing-page/SKILL.md`. Dense product UI (dashboard, settings, tables, admin) → `skills/saas-dashboard/SKILL.md`. Motion and micro-interactions → `skills/micro-interactions/SKILL.md`. Rebuild an existing site as clean code → `skills/website-rebuild/SKILL.md`. Every build ends with `skills/self-check/SKILL.md`.

## What is inside

| Path | What it is |
|---|---|
| [AGENTS.md](AGENTS.md) | Root entry point: load the rules, pick one skill, use the patterns, verify before handover. |
| [llms.txt](llms.txt) | One-file condensed version for web AI: paste the whole file into a chat model, then describe the page. Anti-slop bans, token values, motion budgets, self-check gate, full index. |
| [CLAUDE.md](CLAUDE.md) | Claude Code entry point; points at `AGENTS.md`. |
| [.cursor/rules/](.cursor/rules/frontcraft.mdc) | Cursor rules: `frontcraft.mdc` (always-on), `tokens.mdc`, `anti-slop.mdc`. |
| [DECISIONS.md](DECISIONS.md) | The 15 architecture decisions (D1–D15) and why each was made. |
| [rules/design-tokens.md](rules/design-tokens.md) | Executable token spec: Tailwind v3/v4 detection, one colour system per project, type and spacing scales, computed contrast. |
| [rules/anti-slop.md](rules/anti-slop.md) | 23 banned cheap-template patterns (S01–S23), each with a greppable test and an exact replacement. |
| [rules/primitives.md](rules/primitives.md) | Behaviour-base rules: compose Radix Primitives (or Base UI where noted), never hand-roll an overlay. |
| [skills/landing-page/SKILL.md](skills/landing-page/SKILL.md) | Scenario skill: marketing / product landing page. |
| [skills/saas-dashboard/SKILL.md](skills/saas-dashboard/SKILL.md) | Scenario skill: high-density dashboard, console, settings, admin. |
| [skills/micro-interactions/SKILL.md](skills/micro-interactions/SKILL.md) | Scenario skill: motion and micro-interactions with named spring presets and hard budgets. |
| [skills/website-rebuild/SKILL.md](skills/website-rebuild/SKILL.md) | Scenario skill: rebuild an existing site as clean, editable code — rights check first, then Map → Observe → Build → Compare. |
| [skills/self-check/SKILL.md](skills/self-check/SKILL.md) | The handover gate: 11 numbered checks (build, placeholders, contrast, primitives, motion, arbitrary values, anti-slop, render widths, keyboard walk). |
| [patterns/layouts.md](patterns/layouts.md) | Layout recipes with `Bad vs Good` pairs, taken from top-tier open-source projects. |
| [patterns/components.md](patterns/components.md) | Component recipes in the vendored shadcn style (Radix + `cva` + `cn()` + `asChild`). |
| [patterns/motion-recipes.md](patterns/motion-recipes.md) | Motion recipes with named spring presets and a reduced-motion branch in every recipe. |
| [patterns/rebuild-compare.md](patterns/rebuild-compare.md) | Rebuild comparison method: matched-size comparison, width scan, evidence checklist, motion-driver table, generated-site inspection, asset extraction. |
| [research/github-breakdown.md](research/github-breakdown.md) | The research the decisions rest on: a teardown of Radix, shadcn/ui, Base UI, Motion, Magic UI, Aceternity, React Bits, Primer, and the existing design skills. |
| [benchmarks/AB-REPORT.md](benchmarks/AB-REPORT.md) | A/B benchmark: pages built with frontcraft vs unguided control pages. See below. |

## The three examples

Each is a complete Vite app and a different visual system — the point is that the rules are not a house style. Run any of them with `npm install && npm run build && npm run preview` inside its folder.

| Example | What it is |
|---|---|
| [examples/editorial-landing/](examples/editorial-landing/README.md) | **Fieldnotes** — editorial/magazine product landing for a print-first field notebook system: serif display, strict grid, one hero moment. |
| [examples/saas-console/](examples/saas-console/README.md) | **Ledgerline** — high-density failed-payments console: 14 px product type, 1 px borders as structure, tables and forms as first-class layout. |
| [examples/interaction-showcase/](examples/interaction-showcase/README.md) | **Tidepool** — restrained interactive showcase for a tide-table app: one hero effect, spring presets demonstrated, reduced-motion branch visible. |

## Does it work? The A/B benchmark

Two pages (a coffee landing page and a podcast dashboard) were built twice: once with no design guidance (control) and once following this repo (treatment), then judged from fresh screenshots, real input tests, and code greps. On re-run, the treatment was clearly better on both pages: 10 banned patterns to 0 on the coffee page and 4 to 0 on the dashboard, token-based code against hardcoded values, honest computed demo data against fabricated live claims, and every treatment control verified working (the control dashboard's primary button was dead).

Round 1 had failed: the treatment won on rules and correctness but looked unfinished on the dashboard — a sparse overview and a chart wasting a third of its height. The treatment apps were reworked for visual density within the rules (labelled truncated-axis chart, bar lists and computed prose on every view, working mobile navigation on the coffee page) and the re-run passed. The round-1 FAIL, the required fixes, and the re-run evidence are all on the record in [benchmarks/AB-REPORT.md](benchmarks/AB-REPORT.md). The treatment apps themselves are in [benchmarks/treatment/coffee-landing/](benchmarks/treatment/coffee-landing/README.md) and [benchmarks/treatment/podcast-dashboard/](benchmarks/treatment/podcast-dashboard/README.md); the controls are in [benchmarks/control/](benchmarks/control/coffee-landing/README.md) and are deliberately unpolished benchmark material, not examples to copy.

## Verify a page you build with it

1. `npm run build` and `npx tsc -b` must both exit 0.
2. Run [skills/self-check/SKILL.md](skills/self-check/SKILL.md) end to end: no placeholder copy, contrast computed for every text/background pair (WCAG AA), no hand-rolled overlay, motion budgets checked, at most 3 arbitrary Tailwind values per page, anti-slop greps clean, rendered at 1440 / 1024 / 768 / 390 px, keyboard walk done. Maximum 3 fix rounds; a page that fails a check is not done.
3. Check the whole repo with `node scripts/verify.mjs` (no placeholder copy, no dead links, every app builds, no dead `href="#"` in shipped pages). It exits non-zero on any failure.

## Licence

MIT — see [LICENSE](LICENSE). If you borrow a component, record its licence: React Bits is MIT + Commons Clause and Aceternity blocks/templates are paid-licence, so neither is re-bundled here as a competing library ([DECISIONS.md](DECISIONS.md) D11).
