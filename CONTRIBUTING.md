# Contributing

frontcraft is a rulebook with worked examples. Contributions that make the
rules sharper, the patterns more concrete, or the examples better are
welcome. Contributions that add another list of vague advice are not —
"make it look premium" is the thing this repo exists to replace.

## Proposing a rule or pattern

Open an issue first if the change is large. A good proposal has three
parts, the same shape as the rules in `rules/anti-slop.md`:

1. **Detect** — how to recognize the problem, ideally a grep or a visual
   test a person can run in a minute.
2. **Why** — what makes it read cheap, broken, or unfinished. Name the
   mechanism, not just the taste.
3. **Replacement** — what to do instead, with numbers. "Use better
   spacing" is not a replacement; "16px between label and field, 24px
   between groups" is.

For a new banned pattern, use the
[new slop pattern](.github/ISSUE_TEMPLATE/new-slop-pattern.md) issue
template. For a pattern recipe, follow the format of an existing file in
`patterns/` — parameters and a Bad vs Good pair, not prose about
principles.

If a rule conflicts with an existing one, say so in the proposal and say
which should win. Rule conflicts get adjudicated and recorded in
`DECISIONS.md`; they don't accumulate.

## Changing code

- Run `node scripts/verify.mjs` before opening a PR. It checks links,
  placeholder copy, counts, and that every example builds. It must print
  `verify: PASS`.
- If you touch an example, also run the page checks against it:
  `node scripts/check.mjs examples/<name>` and, after building,
  `node scripts/qa.mjs examples/<name>/dist`. Paste the verdict blocks
  into the PR.
- Keep counts and indexes in sync. If you add a rule, a pattern, or a
  decision, update every place that states the total (`README.md`,
  `llms.txt`, `AGENTS.md`, `DECISIONS.md`). `scripts/check-docs.mjs`
  catches most of these; verify runs it.

## Example conventions

Examples are React 19 + TypeScript + Vite + Tailwind v4, one visual
system each, and they must pass the repo's own rules — an example that
violates anti-slop is a bug, not a style choice. Demo data must be
computed or clearly labelled, never fabricated metrics. Fonts named in a
token file must actually load, with source and licence recorded next to
the token.

## What we won't merge

- Copied prompt libraries, scraped galleries, or code from
  restrictively-licensed sources (see `DECISIONS.md` D11).
- Rules without a detection test or a concrete replacement.
- New examples that duplicate an existing visual system.
