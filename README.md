# frontcraft

Rules, patterns, and worked examples that stop AI coding tools from shipping the same cheap-looking frontend every time.

You know the look. Purple-blue gradient wash over everything. A card inside a card inside a card. Emoji where the icons should be. Every section opens with a tiny all-caps label, every button is a pill, and the numbers on the dashboard are invented. It renders fine. It also looks like nothing, and every product built this way looks like every other one.

frontcraft is the instruction set we feed our own tools — Claude Code, Cursor, Codex, Antigravity, or a plain web chat — so what comes out has an actual visual system behind it. One set of design tokens. One aesthetic direction, picked before any code gets written. Real component behavior instead of hand-rolled dropdowns that break on the second click. And a checklist at the end that has to pass before the page counts as done.

![Dune & Tide, the cinematic-hero example](examples/cinematic-hero/previews/cinematic-hero-1440.png)

![Type Specimen, the font-pairing example](examples/type-specimen/previews/type-specimen-1440.png)

Two of the nine examples. Same rules, deliberately different results — this is not a house style.

## Using it

Nothing to install. Clone the repo, open the folder in your tool, and describe the page you want.

- **Claude Code** reads `CLAUDE.md` by itself. **Codex** reads `AGENTS.md`. **Cursor** picks up `.cursor/rules/` automatically.
- **Antigravity, or anything else**: attach `AGENTS.md` to the conversation.
- **Web chat** (ChatGPT, Claude, Gemini): copy [`llms.txt`](llms.txt) — the whole rulebook condensed into one file — and paste it as your first message.

One more step: attach the skill that matches what you're building. `skills/landing-page/` for marketing pages, `skills/saas-dashboard/` for dense product UI, `skills/micro-interactions/` for motion work, `skills/presentation-deck/` for slides, `skills/website-rebuild/` for rebuilding an existing site. The agent is supposed to pick a preset and write the token file before it touches a component, then finish with the self-check in `skills/self-check/`. If the verdict isn't PASS, send it back.

The rules themselves are framework-agnostic — tokens, CSS, HTML semantics. The examples are React 19 + TypeScript + Vite + Tailwind v4 because that's our stack.

## What's in here

`rules/` is the core. [anti-slop.md](rules/anti-slop.md) bans 31 specific template patterns; each ban comes with a way to grep for it and what to do instead, because "make it look premium" is not an instruction a model can follow. [aesthetic-presets.md](rules/aesthetic-presets.md) is the other half: seven named directions — editorial, dark technical, Swiss, paper & ink, and a few more — with real type scales, spacing, and color numbers. Bans alone just produce a blander template; the benchmark section below shows how we know. There are also rules for tokens, copy, and component behavior.

`patterns/` holds the recipes we reuse: layouts, forms, container queries, motion, charts, carousels, liquid glass, section grounds, font pairing. Twenty-one files, and they deal in parameters: if a recipe says 24px peek and 44px controls, there's a reason, and it's written down.

`skills/` is the per-scenario playbooks plus the self-check gate. `examples/` is nine runnable Vite apps, each in a different visual system; `npm install && npm run build && npm run preview` inside any of them. `benchmarks/` is the A/B test, including the round we failed. [DECISIONS.md](DECISIONS.md) records why things are the way they are, and what we looked at and rejected.

## Does it actually help?

We built the same two pages twice — a coffee landing page and a podcast dashboard — once with no guidance at all, once following this repo. Then we compared screenshots, clicked through every control, and grepped the code.

The unguided coffee page had 10 banned patterns, the dashboard 4. The guided versions had none. Tokens instead of hardcoded values, demo data that was computed instead of fabricated, and every control worked — the unguided dashboard's main button was dead, which tells you something about how these pages usually get "finished". The full report is in [benchmarks/AB-REPORT.md](benchmarks/AB-REPORT.md).

Round one of that test failed, and it's worth saying why. The guided dashboard obeyed every rule and still looked unfinished — sparse, timid, a chart wasting a third of its height. We reworked it for density and it passed on the re-run, but the lesson stuck — a list of prohibitions produces compliant pages, and compliant pages can still look unfinished. That's why the presets carry concrete numbers and the patterns carry recipes, instead of the repo being one long list of don'ts.

## Status

Young project, worked on daily, not finished. Gaps we'd rather tell you about than have you find: the keyboard walkthrough in the self-check is still mostly manual, 200% zoom hasn't been measured on every example, a few pattern recipes don't have a visual demo yet, one example still wants real photography instead of CSS scenery, and the console example's JS bundle sits over our own warning line. We're fixing these in the open.

`node scripts/verify.mjs` checks the repo itself — dead links, placeholder copy, every example builds. `node scripts/perf.mjs <dist-dir>` measures a built page against the performance budgets.

## License

MIT, see [LICENSE](LICENSE). One note: a couple of libraries we studied while building this (React Bits, Aceternity) carry restrictive licenses, so none of their code is re-bundled here. DECISIONS.md D11 has the details if you care.
