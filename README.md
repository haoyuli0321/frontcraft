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
3. Attach one scenario skill for your page type: landing page → `skills/landing-page/SKILL.md`; dense product UI → `skills/saas-dashboard/SKILL.md`; motion → `skills/micro-interactions/SKILL.md`; presentation deck → `skills/presentation-deck/SKILL.md`; rebuild an existing site → `skills/website-rebuild/SKILL.md` (or extract its design system as DESIGN.md — mode 2).
4. Describe the page you want. The agent reads `rules/design-tokens.md`, `rules/anti-slop.md`, and `rules/aesthetic-presets.md` first, picks exactly one preset, writes the token file before any component, and finishes with `skills/self-check/SKILL.md` as the handover gate.
5. Do not accept the page until the self-check verdict is PASS (build + type check green, contrast computed, rendered at 1440 / 1024 / 768 / 390 px). Per-tool details are in [Use it in 1 minute](#use-it-in-1-minute) below.

### Path B — Web AI, one-click copy

For ChatGPT, Claude, Gemini, or any web chat model with no repo access.

1. Open [`llms.txt`](llms.txt) in this repo and copy the entire file (163 lines: the anti-slop bans, the token values, the motion budgets, and the self-check gate).
2. Paste it into a new chat with the web AI as the first message.
3. In the same message, or the next one, describe the page: what it is, who it is for, and the stack (default: React 19 + TypeScript + Vite + Tailwind CSS v4). Example: "Build a pricing page for a developer tool, three tiers, monthly/yearly toggle, following the pasted rules."
4. When the model delivers code, ask it to run the self-check gate from the pasted file (`skills/self-check/SKILL.md`, check 16) and paste the filled verdict; a page with any FAIL is not done.
5. For the full rules behind any line in `llms.txt`, follow the links in its §6 index — they point at the files in this repo.

## Use it in 1 minute

Pick your tool, give it the entry point plus the one skill that matches your page, then describe the page. No install, no account, no key.

**Antigravity** — Open the repo, attach these files to the conversation: `AGENTS.md` (the entry point), `rules/design-tokens.md`, `rules/anti-slop.md`, `rules/aesthetic-presets.md`, `rules/copy.md`, and one scenario skill from `skills/` (below). Then describe the page you want.

**Claude Code** — Open the repo. `CLAUDE.md` at the root is the entry point and is read automatically; it points at `AGENTS.md` and the rules. Attach one scenario skill from `skills/` for your page type, then describe the page.

**Cursor** — Open the repo. `.cursor/rules/frontcraft.mdc` is always-on and loads `rules/` for every `.tsx` / `.ts` / `.css` / `.html` file; `.cursor/rules/tokens.mdc` and `.cursor/rules/anti-slop.mdc` cover tokens and the anti-slop bans. Attach one scenario skill from `skills/` for your page type, then describe the page.

**Codex** — Open the repo. Codex reads `AGENTS.md` at the repo root automatically. Attach one scenario skill from `skills/` for your page type, then describe the page.

**Any other chat model** — Attach (or paste) `AGENTS.md`, `rules/design-tokens.md`, `rules/anti-slop.md`, `rules/aesthetic-presets.md`, `rules/copy.md`, and one scenario skill from `skills/` to the conversation, then describe the page. If the model asks for a starting instruction, paste this:

> Build the page following frontcraft: read the attached rules first, pick exactly one aesthetic preset, write the token file before any component, use the attached skill for the page type, and finish with `skills/self-check/SKILL.md` as the handover gate. Do not hand over until every check in it passes.

**Which skill?** Landing / marketing page → `skills/landing-page/SKILL.md`. Dense product UI (dashboard, settings, tables, admin) → `skills/saas-dashboard/SKILL.md`. Motion and micro-interactions → `skills/micro-interactions/SKILL.md`. Presentation deck → `skills/presentation-deck/SKILL.md`. Rebuild an existing site as clean code → `skills/website-rebuild/SKILL.md` (or extract its design system as DESIGN.md — mode 2). Every build ends with `skills/self-check/SKILL.md`.

## What is inside

| Path | What it is |
|---|---|
| [AGENTS.md](AGENTS.md) | Root entry point: load the rules, pick one skill, use the patterns, verify before handover. |
| [llms.txt](llms.txt) | One-file condensed version for web AI: paste the whole file into a chat model, then describe the page. Anti-slop bans, token values, motion budgets, self-check gate, full index. |
| [CLAUDE.md](CLAUDE.md) | Claude Code entry point; points at `AGENTS.md`. |
| [.cursor/rules/](.cursor/rules/frontcraft.mdc) | Cursor rules: `frontcraft.mdc` (always-on), `tokens.mdc`, `anti-slop.mdc`. |
| [DECISIONS.md](DECISIONS.md) | The 32 architecture decisions (D1–D32) and why each was made. |
| [rules/aesthetic-presets.md](rules/aesthetic-presets.md) | The additive visual system: 7 presets (Precision SaaS, Editorial Warm, Dark Technical, Swiss Modern, Paper & Ink, Paper Desk, Type Specimen) — pick exactly one before writing tokens, so different categories never collapse into one "white background + blue button" template (P0). |
| [rules/design-tokens.md](rules/design-tokens.md) | Executable token spec: Tailwind v3/v4 detection, one colour system per project, type and spacing scales, computed contrast. §9.5 adds dumbbell/slopegraph honesty rules. |
| [rules/anti-slop.md](rules/anti-slop.md) | 31 banned cheap-template patterns (S01–S31), each with a greppable test and an exact replacement. |
| [rules/copy.md](rules/copy.md) | Copy system (C01–C14): five rules, word budgets, device budgets, two generations of tells, 12 voice registers, interface copy, headline test, contact rules, copy-lint. |
| [rules/primitives.md](rules/primitives.md) | Behaviour-base rules: compose Radix Primitives (or Base UI where noted), never hand-roll an overlay. |
| [skills/landing-page/SKILL.md](skills/landing-page/SKILL.md) | Scenario skill: marketing / product landing page. |
| [skills/saas-dashboard/SKILL.md](skills/saas-dashboard/SKILL.md) | Scenario skill: high-density dashboard, console, settings, admin. |
| [skills/micro-interactions/SKILL.md](skills/micro-interactions/SKILL.md) | Scenario skill: motion and micro-interactions with named spring presets and hard budgets. |
| [skills/website-rebuild/SKILL.md](skills/website-rebuild/SKILL.md) | Scenario skill: rebuild an existing site as clean, editable code — rights check first, then Map → Observe → Build → Compare; or extract its design system as a DESIGN.md document (mode 2 in the same skill). |
| [skills/website-rebuild/references/prompt-enhancement.md](skills/website-rebuild/references/prompt-enhancement.md) | Prompt enhancement for DESIGN.md briefs: vague-term table, structured prompt template, no-theme-leak rule, shape/adjective translation tables. |
| [skills/presentation-deck/SKILL.md](skills/presentation-deck/SKILL.md) | Scenario skill: fixed 1920×1080 presentation deck — stage rules, density modes, Phase 0–5 flow, 3-preview style discovery. |
| [skills/self-check/SKILL.md](skills/self-check/SKILL.md) | The handover gate: 15 numbered checks + handover verdict (Check 16) — build, placeholders, contrast, primitives, motion, arbitrary values, anti-slop, render widths, keyboard walk, charts, accessibility, performance budgets, gate mechanism, copy-lint. |
| [patterns/layouts.md](patterns/layouts.md) | Layout recipes with `Bad vs Good` pairs, taken from top-tier open-source projects. |
| [patterns/components.md](patterns/components.md) | Component recipes in the vendored shadcn style (Radix + `cva` + `cn()` + `asChild`). |
| [patterns/motion-recipes.md](patterns/motion-recipes.md) | Motion recipes with named spring presets and a reduced-motion branch in every recipe. |
| [patterns/rebuild-compare.md](patterns/rebuild-compare.md) | Rebuild comparison method: matched-size comparison, width scan, evidence checklist, motion-driver table, generated-site inspection, asset extraction. |
| [patterns/liquid-glass.md](patterns/liquid-glass.md) | Liquid glass material: three grades (clear / frosted card / tinted), measured tints, press light, budgets, backdrop rules. |
| [patterns/deck-stage.md](patterns/deck-stage.md) | The deck-stage contract: scale formula, switching, print, reduced motion, controller contract. |
| [patterns/scroll-narrative.md](patterns/scroll-narrative.md) | Scroll narrative: one scrubbed story per page — fixed engine parameters, frame-matched seams, camera grammar, hardening checklist, Hallmark recipes, moments budget, mobile 9:16 rule. |
| [patterns/diagrams.md](patterns/diagrams.md) | Data-chart selection (12 types), layout budgets, connector rules, size presets, dumbbell/slopegraph/waterfall honesty, reveal-only motion clock, redraw-not-convert import, contrast contract. |
| [patterns/explainer.md](patterns/explainer.md) | Explainer one-page mode (conclusion + ≤ 4 reasons + panels + checklist), viewer behaviour (Still default, Live comets, drill-down), Taste layouts/presets, layout geometry. |
| [patterns/surface-polish.md](patterns/surface-polish.md) | Surface polish: concentric radius, shadow recipes, image outlines, icon stroke by weight, optical alignment, hover gating, overscroll containment. |
| [patterns/texture.md](patterns/texture.md) | Texture and print artifacts: budget, grain, halftone, misregistration, scanline, deckle, and the boundaries against S18 glow and S24 glass. |
| [patterns/section-grounds.md](patterns/section-grounds.md) | Section grounds: the five soft grounds (mist, halo, ruled, dots, arcs), deal discipline, pairs and avoids, contrast contract, and the boundaries against S01, texture, and S24 glass. |
| [patterns/font-pairing.md](patterns/font-pairing.md) | Font pairing: the three roles, the verified free-commercial families (Fontshare, ITF Free Font Licence / SIL OFL), the CSS API loading recipe, and the Font Loading API verification. |
| [patterns/cinematic-hero.md](patterns/cinematic-hero.md) | Cinematic hero: motion as the Hero's main visual — silent loop, still twin, reduced-motion still, pause control, measured text contrast, budget. |
| [patterns/carousel.md](patterns/carousel.md) | Carousel: one slide in view, 24px peek, 44px controls, dots and live counter, autoplay off by default, inert off-screen slides, reduced-motion instant switch. |
| [patterns/page-shapes.md](patterns/page-shapes.md) | Page shapes, section compositions, heroes, and section recipes: 21 named page shapes with a six-axis fingerprint, 17 section compositions, 11 dealt heroes, and recipes with measured 1440/390 numbers — so two landing pages for two different briefs look like different sites, not colour swaps of one template. |
| [patterns/section-compositions.md](patterns/section-compositions.md) | 17 section compositions, 8 hero postures, gap steps, canvas and type numbers, 7 nav forms. |
| [patterns/heroes.md](patterns/heroes.md) | 11 dealt heroes with 1440/390 numbers and motion, place hero, hero rules. |
| [patterns/section-recipes.md](patterns/section-recipes.md) | Section recipes in one six-part format: app-frame, bento, pricing-three, close-type, footer-statement in full, the remaining recipes as a name index. |
| [patterns/forms.md](patterns/forms.md) | Form behaviour contract by form type: validation timing state machine, error summary thresholds, required marking, input discipline, password/OTP, file upload, destructive friction. |
| [patterns/container-queries.md](patterns/container-queries.md) | Component responsiveness: media/container decision rule, containment silent-failure bans, named containers, cqi clamping, multi-slot verification. |
| [scripts/perf.mjs](scripts/perf.mjs) | Performance budget harness for self-check Check 13: zero-dependency CDP measurement (FCP/LCP/CLS/long tasks/transfer), median-of-3, local and mobile lab profiles. |
| [research/github-breakdown.md](research/github-breakdown.md) | The research the decisions rest on: a teardown of Radix, shadcn/ui, Base UI, Motion, Magic UI, Aceternity, React Bits, Primer, and the existing design skills. |
| [benchmarks/AB-REPORT.md](benchmarks/AB-REPORT.md) | A/B benchmark: pages built with frontcraft vs unguided control pages. See below. |

## The nine examples

Each is a complete Vite app and a different visual system — the point is that the rules are not a house style. Run any of them with `npm install && npm run build && npm run preview` inside its folder.

| Example | What it is |
|---|---|
| [examples/editorial-landing/](examples/editorial-landing/README.md) | **Fieldnotes** — editorial/magazine product landing for a print-first field notebook system: serif display, strict grid, one hero moment. |
| [examples/saas-console/](examples/saas-console/README.md) | **Ledgerline** — high-density failed-payments console: 14 px product type, 1 px borders as structure, tables and forms as first-class layout. |
| [examples/interaction-showcase/](examples/interaction-showcase/README.md) | **Tidepool** — restrained interactive showcase for a tide-table app: one hero effect, spring presets demonstrated, glass controls (M9), reduced-motion branch visible. |
| [examples/presentation-deck/](examples/presentation-deck/README.md) | **A fixed-stage deck** — three slides at three densities on a 1920×1080 stage: keyboard navigation, `?slide=` persistence, one slide per printed page. |
| [examples/scroll-narrative/](examples/scroll-narrative/README.md) | **Northline Traverse** — six-beat scrub narrative for a folding trekking pole: no video file, DOM layers + CSS transforms, pinned-chapter recipe, reduced-motion still state. |
| [examples/diagrams/](examples/diagrams/README.md) | **Harbor Roast** — dense chart reference: five charts (line, bar, slopegraph, dumbbell, waterfall), one interactive architecture figure with drill-down, and one Explainer — all from one demo dataset, hand-written inline SVG. |
| [examples/type-specimen/](examples/type-specimen/README.md) | **Type Specimen** — Gambetta, General Sans, and JetBrains Mono: the three roles, live load status per weight, the sixteen verified free-commercial families, the loading recipe. |
| [examples/cinematic-hero/](examples/cinematic-hero/README.md) | **Dune & Tide** — a small inn whose Hero is a procedural canvas seascape: still twin, pause control, reduced-motion still, text on a solid token surface. |
| [examples/carousel/](examples/carousel/README.md) | **Meridian Press** — four prints from the winter series, one slide in view, 24px peek, autoplay off by default, inert off-screen slides, M13 drag snap. |

## Does it work? The A/B benchmark

Two pages (a coffee landing page and a podcast dashboard) were built twice: once with no design guidance (control) and once following this repo (treatment), then judged from fresh screenshots, real input tests, and code greps. On re-run, the treatment was clearly better on both pages: 10 banned patterns to 0 on the coffee page and 4 to 0 on the dashboard, token-based code against hardcoded values, honest computed demo data against fabricated live claims, and every treatment control verified working (the control dashboard's primary button was dead).

Round 1 had failed: the treatment won on rules and correctness but looked unfinished on the dashboard — a sparse overview and a chart wasting a third of its height. The treatment apps were reworked for visual density within the rules (zero-based labelled chart, bar lists and computed prose on every view, working mobile navigation on the coffee page) and the re-run passed. The round-1 FAIL, the required fixes, and the re-run evidence are all on the record in [benchmarks/AB-REPORT.md](benchmarks/AB-REPORT.md). The treatment apps themselves are in [benchmarks/treatment/coffee-landing/](benchmarks/treatment/coffee-landing/README.md) and [benchmarks/treatment/podcast-dashboard/](benchmarks/treatment/podcast-dashboard/README.md); the controls are in [benchmarks/control/](benchmarks/control/coffee-landing/README.md) and are deliberately unpolished benchmark material, not examples to copy.

## Verify a page you build with it

1. `npm run build` and `npx tsc -b` must both exit 0.
2. Run [skills/self-check/SKILL.md](skills/self-check/SKILL.md) end to end: no placeholder copy, contrast computed for every text/background pair (WCAG AA), no hand-rolled overlay, motion budgets checked, at most 3 arbitrary Tailwind values per page, anti-slop greps clean, rendered at 1440 / 1024 / 768 / 390 px, keyboard walk done. Run the copy-lint from rules/copy.md C14 (0 ban words, 0 stock lines, devices within their C07 budgets) as self-check Check 15 before the handover verdict. Maximum 3 fix rounds; a page that fails a check is not done.
3. Check the whole repo with `node scripts/verify.mjs` (no placeholder copy, no dead links, every app builds, no dead `href="#"` in shipped pages). It exits non-zero on any failure.

## Licence

MIT — see [LICENSE](LICENSE). If you borrow a component, record its licence: React Bits is MIT + Commons Clause and Aceternity blocks/templates are paid-licence, so neither is re-bundled here as a competing library ([DECISIONS.md](DECISIONS.md) D11).
