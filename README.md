# frontcraft

Rules, patterns, and worked examples that stop AI coding tools from shipping the same cheap-looking frontend every time.

You know the look. Purple-blue gradient wash over everything. A card inside a card inside a card. Emoji where the icons should be. Every section opens with a tiny all-caps label, every button is a pill, and the numbers on the dashboard are invented. It renders fine. It also looks like nothing, and every product built this way looks like every other one.

frontcraft is the instruction set we feed our own tools — Claude Code, Cursor, Codex, Antigravity, or a plain web chat — so what comes out has an actual visual system behind it. One set of design tokens. One aesthetic direction, picked before any code gets written. Real component behavior instead of hand-rolled dropdowns that break on the second click. And a checklist at the end that has to pass before the page counts as done.

![Dune & Tide, the cinematic-hero example](examples/cinematic-hero/previews/cinematic-hero-1440.png)

![Type Specimen, the font-pairing example](examples/type-specimen/previews/type-specimen-1440.png)

Two of the nine examples. Same rules, deliberately different results — this is not a house style.

## 30-second try

```bash
git clone https://github.com/haoyuli0321/frontcraft.git
```

Open the folder in Claude Code, Cursor, or Codex, then ask for a page in plain words:

> Build a landing page for a trail-mapping app. Follow this repo: pick one preset first, write the token file before any component, and finish with the self-check. Show me the verdict.

That's the whole setup. The tool reads the entry file for its platform by itself; the detail below is for the cases where it doesn't.

## Using it

Nothing to install. Clone the repo, open the folder in your tool, and describe the page you want.

- **Claude Code** reads `CLAUDE.md` by itself. **Codex** reads `AGENTS.md`. **Cursor** picks up `.cursor/rules/` automatically.
- **Antigravity, or anything else**: attach `AGENTS.md` to the conversation.
- **Web chat** (ChatGPT, Claude, Gemini): copy [`llms-lite.txt`](llms-lite.txt) — a self-contained lite rulebook (bans, preset values, token template, self-check) — and paste it as your first message. [`llms.txt`](llms.txt) is the full condensed rulebook for long-context agents.

The mandatory pre-read is [`rules/core.md`](rules/core.md) (build order, token discipline, the 32 bans in one line each), the one preset file the agent picks, and one scenario skill — `skills/landing-page/` for marketing pages, `skills/saas-dashboard/` for dense product UI, `skills/micro-interactions/` for motion work, `skills/presentation-deck/` for slides, `skills/website-rebuild/` for rebuilding an existing site — plus the self-check in `skills/self-check/` at the end. The big rule files are reference, read when a trigger fires, not before writing code. That floor is only part of the cost, and we'd rather show the whole number:

| Scenario | Mandatory floor | Typical triggered total |
|---|---|---|
| Landing page | ~52 KB (~13k tokens) | ~221 KB (~55k tokens) |
| Dashboard | ~56 KB (~14k tokens) | ~225 KB (~56k tokens) |
| Presentation deck | ~74 KB (~18k tokens) | ~202 KB (~50k tokens); ~243 KB (~61k) if it also needs overlays |
| Web chat (`llms-lite.txt`) | 10.8 KB (~2.7k tokens), the whole thing | same — no repo files follow |

Measured on the current files, tokens estimated at bytes ÷ 4. The floor is `AGENTS.md` + `core.md` + the largest preset file (Editorial Warm, 8.1 KB; smaller presets cost less) + the scenario skill + the self-check. The typical total adds the full triggered rule files a real build usually fires: copy (68 KB) before writing page copy, design-tokens (60 KB) for token setup and charts, and primitives (41 KB) before any dialog, menu, or popover — landing and dashboard above include all three, the deck copy and design-tokens. So a typical build that reads those files in full runs well over 30k tokens of frontcraft context; reading only the triggered sections costs less, and pattern files are additional, one per component or section type built. The agent picks a preset and writes the token file before it touches a component. If the verdict isn't PASS, send it back.

The rules themselves are framework-agnostic — tokens, CSS, HTML semantics. The examples are React 19 + TypeScript + Vite + Tailwind v4 because that's our stack.

## What's in here

`rules/` is the core. [core.md](rules/core.md) is the always-loaded kernel — everything an agent must hold in context, in 8 KB. [anti-slop.md](rules/anti-slop.md) bans 32 specific template patterns; each ban comes with a way to grep for it and what to do instead, because "make it look premium" is not an instruction a model can follow. [aesthetic-presets.md](rules/aesthetic-presets.md) is the other half: a chooser for seven named directions — editorial, dark technical, Swiss, paper & ink, and a few more — each preset in its own file under `rules/presets/` with real type scales, spacing, and color numbers, so the agent reads only the one it picks. Bans alone just produce a blander template; the benchmark section below shows how we know. There are also rules for tokens, copy, component behavior, and CJK typography ([cjk.md](rules/cjk.md)) — measure, leading, tracking, punctuation, system-font stacks, Chinese ban lists, and character budgets for zh/ja/ko pages.

`patterns/` holds the recipes we reuse: layouts, forms, container queries, motion, charts, carousels, liquid glass, section grounds, font pairing. Twenty-one files, and they deal in parameters: if a recipe says 24px peek and 44px controls, there's a reason, and it's written down.

`skills/` is the per-scenario playbooks plus the self-check gate. `examples/` is nine runnable Vite apps, each in a different visual system; `npm install && npm run build && npm run preview` inside any of them. `benchmarks/` is the A/B test, including the round we failed. [DECISIONS.md](DECISIONS.md) records the 32 decisions behind the rules — why things are the way they are, and what we looked at and rejected.

## Does it actually help?

We built the same two pages twice — a coffee landing page and a podcast dashboard — once with no guidance at all, once following this repo. Then we compared screenshots, clicked through every control, and grepped the code.

The unguided coffee page had 10 banned patterns, the dashboard 4. The guided versions had none. Tokens instead of hardcoded values, demo data that was computed instead of fabricated, and every control worked — the unguided dashboard's main button was dead, which tells you something about how these pages usually get "finished". The full report is in [benchmarks/AB-REPORT.md](benchmarks/AB-REPORT.md).

Round one of that test failed, and it's worth saying why. The guided dashboard obeyed every rule and still looked unfinished — sparse, timid, a chart wasting a third of its height. We reworked it for density and it passed on the re-run, but the lesson stuck — a list of prohibitions produces compliant pages, and compliant pages can still look unfinished. That's why the presets carry concrete numbers and the patterns carry recipes, instead of the repo being one long list of don'ts.

## Status

Young project, worked on daily, not finished. Gaps we'd rather tell you about than have you find: keyboard traversal is machine-checked for tab order, visible focus, and Escape, but visual-order judgment and menu arrow keys remain manual; 200% zoom hasn't been measured on every example, a few pattern recipes don't have a visual demo yet, one example still wants real photography instead of CSS scenery, and the console example's JS bundle sits over our own warning line. We're fixing these in the open.

`node scripts/verify.mjs` checks the repo itself — dead links, placeholder copy, every example builds, documentation counts. Four more scripts check a page you build with it: `node scripts/check.mjs <project-dir>` runs 38 source-level rules (English and Chinese ban lists, dead links, hardcoded colors, gradient washes) as one program; `node scripts/qa.mjs <dist-dir>` drives a headless browser over the built page — screenshots at four widths, overflow, console errors, dead controls, form smoke test, contrast sampling, tap targets, keyboard traversal; `node scripts/perf.mjs <dist-dir>` measures it against the performance budgets; `node scripts/verdict.mjs <project-dir> <dist-dir>` assembles the handover verdict mechanically from the three executors' timestamped, content-hashed evidence. All zero-dependency, with fixture tests in `tests/` and CI on push/PR. They detect errors; whether the page is actually good is still judged from the screenshots.

## Glossary

- **Slop** — the default look: gradient wash, pill buttons, card grids, invented numbers. `rules/anti-slop.md` bans 32 specific instances of it.
- **Preset** — one named aesthetic direction with real numbers attached (type scale, spacing, color). You pick exactly one before writing tokens; mixing presets is how pages go bland.
- **Token file** — the single file where a page's colors, type, spacing, and radii are defined. Components reference tokens, never raw values, so a direction change is one file, not a search-and-replace.
- **Pattern** — a recipe with parameters: a layout, a form behavior, a carousel. If a pattern covers the job, you adapt it instead of inventing a layout.
- **Self-check** — the handover gate in `skills/self-check/`: sixteen numbered checks, assembled by `scripts/verdict.mjs` from executor evidence plus manual items. A page that fails one is not done, however good it looks.

## License

MIT, see [LICENSE](LICENSE). One note: a couple of libraries we studied while building this (React Bits, Aceternity) carry restrictive licenses, so none of their code is re-bundled here. DECISIONS.md D11 has the details if you care.
