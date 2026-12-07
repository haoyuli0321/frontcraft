# Type Specimen — font-pairing example

A specimen page for the three faces of the frontcraft Type Specimen
preset (`rules/aesthetic-presets.md` §7): Gambetta (display),
General Sans (body), and JetBrains Mono (data), loaded from the
Fontshare CSS API with their sources and licences recorded in the
token file (S30). The page demonstrates the font-pairing pattern
(`patterns/font-pairing.md`): the three roles, the weights actually
loaded (reported live from the Font Loading API), the sixteen
verified free-commercial families, and the loading recipe.

Self-check results live in `CHECKS.md`.

## Run

```bash
npm install
npm run build
npm run preview
```

## Design

- **Stack:** Vite + React 19 + TypeScript (strict) + Tailwind CSS v4.
- **Colour system:** (b) shadcn semantic pairs, OKLCH, light theme only.
  The specimen reproduces a printed type specimen — paper and ink —
  so a dark theme would misrepresent the sheet; the reason is
  recorded in `src/index.css`. Tokens are copied verbatim from the
  scroll-narrative example, so the computed contrast ratios in its
  `CHECKS.md` transfer.
- **Palette:** warm paper, ink text, one deep forest-green accent.
- **Type:** Gambetta (display, ≥ 28px), General Sans (body 12–18px),
  JetBrains Mono (data/labels). Ramp 12/14/16/18/22/28/36/48/64.
  Eleven faces load from one Fontshare stylesheet link
  (`index.html`): Gambetta 400/600/700 + 400/600 italic, General
  Sans 400/500/600 + 400 italic, JetBrains Mono 400/500.
- **Hero moment:** the specimen itself — the display face at 48 px
  (36 px on phones), with one hard fact in the first screen.
- **Primary action:** Read the pairing pattern →
  `patterns/font-pairing.md` on GitHub.
- **Load status:** each family row shows which weights really
  arrived, from `document.fonts.check` after `document.fonts.ready`.
  If the CDN is unreachable, Georgia, system-ui, and ui-monospace
  render the same roles.

## Structure

- `src/index.css` — the token file (Tailwind v4, `@theme inline`).
- `src/App.tsx` — the specimen page: hero, three family rows with
  live load status, weights on the ramp, the sixteen-family table,
  the loading recipe.
- `index.html` — the Fontshare stylesheet link (eleven faces, three
  families, `display=swap`).
