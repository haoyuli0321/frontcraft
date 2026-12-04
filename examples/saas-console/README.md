# Ledgerline — failed payments console

A high-density SaaS console for a small payments team to review failed
payments and retry them. Built with the frontcraft saas-dashboard skill:
Primer-density layout, 14px product type, 1px borders as structure, blue
only for links and primary actions, green/red/yellow only for status.

## Views

- **Payments** — table of failed payments (25 demo rows, 10 per page) with
  search, status tabs, pagination, retry, details dialog and write-off
  behind a confirm dialog.
- **Retries** — queue of retry attempts with a status filter and a
  "Run now" action per attempt, plus "Run all due".
- **Settings** — notification toggles and retry policy as sectioned
  definition lists, saved per section to `localStorage`, with a danger
  zone (reset demo data) behind a confirm dialog.

All state is local React state. Retry outcomes follow one deterministic
rule, documented in `src/data.ts` and in the payment details dialog:
a retry of an `insufficient_funds` failure fails again; every other
failure code recovers on retry.

## Stack

Vite + React 19 + TypeScript (strict) + Tailwind CSS v4
(`@tailwindcss/vite`, `@import "tailwindcss"`, OKLCH tokens in
`src/index.css`) + Radix Primitives (`radix-ui`) vendored as
shadcn-style components in `src/components/ui/` + Motion
(`motion/react`, named spring presets in `src/lib/motion.ts`).

## Run

```bash
npm install
npm run dev
```

## Verify

```bash
npm install
npx tsc -b
npm run build
```

Self-check results (checks 1–7 and 9 of `skills/self-check/SKILL.md`)
are recorded in `CHECKS.md`, including the computed contrast ratios.

## Notes

- Light theme only. No dark-mode toggle is shipped: the console is an
  internal ops tool and every text/background pair on the page is one
  of the computed pairs in `CHECKS.md`. See the header comment in
  `src/index.css` for the reasoning.
- The demo dataset in `src/data.ts` is fictional (example.com addresses,
  invented ids and amounts). It makes no claims about the real world.
