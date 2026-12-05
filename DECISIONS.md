# frontcraft — Decisions

> Every decision below is a judgement call with a recorded reason. If a decision
> turns out wrong, change the decision *and* this file in the same commit.
> Research basis: `research/github-breakdown.md` (M1, fetched 2026-12-04),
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

**Reason.** React + TS + Tailwind is the stack the brief names and the stack
the most-cited sources use (shadcn/ui, Magic UI, React Bits, 21st). Tailwind
v4 (not v3) because its spacing system is a single `--spacing` variable and
its theming is `@theme inline` over OKLCH tokens — the exact chain M1 §1.3
documents. The toolchain was smoke-tested on this machine 2026-12-04:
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

**Reason (M1 §1.1, §1.3, §1.4).** Radix owns focus trap, focus return,
Escape, roving tabindex, ARIA wiring and scroll-lock in code; hand-rolled
dialogs/menus are the single most common accessibility regression in
AI-generated UI (v0 walkthroughs: ~30% of generated components). Vendored
source is editable, diffable and has no runtime black box.

**Alternative recorded.** Base UI (`@base-ui/react`) is the documented
alternative for NumberField / Combobox / Autocomplete / Toast, where Radix has
no equivalent. It uses the `render` prop, **not** `asChild` — the two
mechanisms are not interchangeable and must never be mixed in one file.
Base UI is *not* used in the M4 examples (one behaviour base per repo keeps
the examples auditable); its rules live in `rules/` for users who choose it.

## D4 — Colour discipline: one system per project, step roles or semantic pairs

**Decision.** Each project picks exactly one colour system and the choice is
recorded in its token file:
- (a) Radix Colors 12-step roles (steps 1–2 backgrounds, 3–5 interactive,
  6–8 borders, 9–10 solid, 11–12 text), or
- (b) shadcn semantic pairs (`--background`/`--foreground`,
  `--primary`/`--primary-foreground`, …).

**Reason (M1 §3.3–§3.4).** Both systems give every colour a job. Arbitrary
hex picks are the mechanism behind "every page a different palette". Mixing
(a) and (b) drifts (M1 §3.3 dark-mode section).

**Constraint.** Text/background contrast is computed (WCAG AA 4.5:1 normal,
3:1 large/non-text), never asserted. The M5 verifier computes it.

## D5 — Motion: Motion (`motion/react`), named presets, hard budgets

**Decision.** Motion is the only motion library in examples. Named spring
presets are tokens, not inline objects:
- snappy `stiffness: 400, damping: 30` (buttons, toggles)
- bouncy `stiffness: 300, damping: 12` (notifications)
- smooth `stiffness: 200, damping: 20` (dialogs, drawers)
- gentle `stiffness: 120, damping: 14` (backgrounds)

Budgets (enforced by the M5 verifier): at most one orchestrated entrance per
viewport; total stagger ≤ 0.5 s; micro-interaction durations 0.2–0.5 s;
transform/opacity only (never `width`/`height`/`top`/`left`); every looping or
canvas effect has a reduced-motion branch settling to its final state;
`<MotionConfig reducedMotion="user">` at the root.

**Reason (M1 §2.1, §2.5).** Springs for movement, tweens for visual
properties; the presets converge across two independent production skills.
Restraint is implemented as numbers, not advised as taste.

## D6 — Effect budget: at most one hero effect per page, zero on dense screens

**Decision.** Magic UI / Aceternity / React Bits components are a parts bin,
not a system. Budget: ≤ 1 hero effect per page; 0 on data-dense screens;
canvas/WebGL heroes only with a still twin; per-component dependency install
only.

**Reason (M1 §2.2–§2.4, G7).** Stacking three effects per screen is the
default failure mode of the catalogues, and the catalogues share no token
layer, accessibility contract or verification.

## D7 — Theming version split: detect Tailwind major version first

**Decision.** Before emitting any token, the AI detects the Tailwind major
version and branches: v3 = space-separated HSL values + `hsl(var(--…))`
wrappers in `tailwind.config.js`; v4 = OKLCH values + bare `var(--…)` +
`@theme inline`. The two conventions never mix.

**Reason (M1 §1.3).** Mixing them is "the single largest source of style
bugs" in generated shadcn projects.

## D8 — Multi-agent entry points, no key, no account

**Decision.** The repo is usable from any AI with no account, key or hosting:
- `AGENTS.md` at root (Antigravity, Codex, generic agents),
- `CLAUDE.md` at root (Claude Code),
- `.cursor/rules/*.mdc` (Cursor),
- `skills/` — one `SKILL.md` per scenario with frontmatter, progressively
  disclosed (index → scenario → detail),
- `rules/` — the normative, greppable rule files every entry point loads.

**Reason (M1 §4, G8).** Every competitor reviewed is Claude-Code-only in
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
   pass (M5 benchmark harness; taste-skill's inspect loop, extended to
   product UI).

Max 3 fix rounds, then the gate blocks handover.

**Reason (M1 §4.4, G4).** taste-skill is the only competitor with a machine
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
failure to "let it breathe" (M1 §3.5).

## D11 — Licence: MIT; licence awareness for borrowed parts

**Decision.** frontcraft is MIT. Any borrowed component records its licence
(MIT vs MIT + Commons Clause vs Aceternity Licence) and the repo never
re-bundles a Commons-Clause or paid component as a competing library.

**Reason (M1 §2.4, G12).** React Bits is MIT + Commons Clause; Aceternity
blocks/templates are paid-licence. Redistribution limits are invisible to a
model unless recorded.

## D12 — Language: English in the repo, Chinese only in the delivery report

**Decision.** All repo documentation, comments and skill files are in English
(global GitHub audience). The final delivery report to the user is in Chinese.

## D13 — Writing rule: no AI-authorship claims anywhere

**Decision.** No file in the repo (code comments, READMEs, docs, skill files)
states the work was made by an AI or AI agent. Everything is presented as
the team's own development.

## D14 — Audit → re-verify → clean before every delivery

**Decision.** After any code is written, before delivery: audit (correctness,
security, edge cases, rule compliance), re-verify (re-run the full test/check
suite), clean (dead code, stray/temp files, debug output, anything
sensitive). This applies to every milestone, no exceptions.

---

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
research directory (`~/workspace/research/ai-website-cloner-template`,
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

## Directory structure

```
frontcraft/
├── AGENTS.md                  # root entry point (Antigravity / Codex / generic)
├── CLAUDE.md                  # Claude Code entry point
├── DECISIONS.md               # this file
├── LICENSE                    # MIT
├── README.md                  # 1-minute onboarding + quick index (M6)
├── .cursor/
│   └── rules/
│       ├── frontcraft.mdc     # always-on: load rules/ + skills index
│       ├── tokens.mdc         # design tokens (points at rules/design-tokens.md)
│       └── anti-slop.mdc      # anti-slop bans (points at rules/anti-slop.md)
├── research/
│   └── github-breakdown.md    # M1
├── rules/
│   ├── anti-slop.md           # 15+ banned slop patterns + replacements (M3)
│   ├── design-tokens.md       # executable token spec (M3)
│   └── primitives.md          # Radix/Base UI composition + a11y lint rules (M3)
├── skills/
│   ├── landing-page/
│   │   └── SKILL.md           # M3
│   ├── saas-dashboard/
│   │   └── SKILL.md           # M3
│   ├── micro-interactions/
│   │   └── SKILL.md           # M3
│   ├── website-rebuild/
│   │   └── SKILL.md           # D15 — rebuild an existing site as clean code
│   └── self-check/
│       └── SKILL.md           # visual + code self-check checklist (M3)
├── patterns/
│   ├── layouts.md             # M3
│   ├── components.md          # M3
│   ├── motion-recipes.md      # M3
│   └── rebuild-compare.md     # D15 — matched-size comparison, motion-driver table, asset extraction
├── examples/
│   ├── editorial-landing/     # M4 — Vite + React + TS + Tailwind v4
│   ├── saas-console/          # M4
│   └── interaction-showcase/  # M4
├── benchmarks/
│   ├── AB-REPORT.md           # A/B verdict (round-1 FAIL + re-run PASS) (M5)
│   ├── control/               # unguided baseline apps (M5; deliberately unpolished)
│   │   ├── coffee-landing/
│   │   ├── podcast-dashboard/
│   │   └── screenshots/
│   ├── treatment/             # frontcraft-guided apps + CHECKS.md each (M5)
│   │   ├── coffee-landing/
│   │   ├── podcast-dashboard/
│   │   └── shots/
│   └── ab-shots/              # reviewer evidence, round 1 + re-run `r2-` (M5)
└── scripts/
    └── verify.mjs             # repo-wide checks (no TODOs, no dead links) (M6)
```
