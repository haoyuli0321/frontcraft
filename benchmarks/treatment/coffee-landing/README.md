# Northwind Coffee — landing page

A single-page landing page for Northwind Coffee, a fictional coffee
subscription service. Built with React 19 + TypeScript (strict) + Vite +
Tailwind CSS v4, following the frontcraft repo's rules, skills, and
patterns (`AGENTS.md`, `rules/anti-slop.md`, `rules/design-tokens.md`,
`skills/landing-page/SKILL.md`, `patterns/`). See `PLAN.md` for the
two-pass plan and `CHECKS.md` for the self-check verdict.

## What it is

- Hero (patterns L1): asymmetric 12-column grid — copy left, an inline
  SVG drawing of the month's coffee bag right. No stock photos, no
  external images.
- How it works: a numbered 3-step list (roast Monday → ship Tuesday →
  brew your way).
- This month's coffees: a comparison table (coffee, origin, altitude,
  roast, tasting notes, price per 250 g bag).
- Roast and grind: a two-column split with a roast-level definition list.
- Plans: a comparison table with a Monthly / Every two weeks Tabs
  toggle and one highlighted column; below `md` it becomes a stacked
  plan list.
- FAQ: a definition list. Footer: a sitemap (patterns L8).
- Subscribe dialog (Radix Dialog + Select primitives): email, plan,
  and grind, with label / `aria-describedby` / `aria-invalid` wiring
  and an inline success panel. Submitting stores nothing server-side
  and takes no payment — the page is a demo.

All coffees, prices, and dates on the page are fictional demo data
(stated in the footer).

## Run it

```bash
npm install
npm run build   # runs tsc -b && vite build
npm run dev     # local dev server
```

Serve the production build with any static server, for example:

```bash
npm run build
python3 -m http.server 8000 --directory dist
```

## Stack

React 19, TypeScript (strict), Vite, Tailwind CSS v4 (OKLCH tokens in
`src/index.css`), `motion/react` (named spring presets only, in
`src/lib/motion.ts`), Radix Primitives via the vendored shadcn-style
components in `src/components/ui/`.
