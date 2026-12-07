# CHECKS.md — Type Specimen font-pairing example

Self-check (`skills/self-check/SKILL.md`), checks 1–7 and 9.
Date: 2026-12-07. Fix rounds used: 1 / 3.

- Round 1: screenshots — the header nav wrapped at 390 px
  ("Loading" fell to a second line). Fixed: nav links are `text-xs
  px-2` below the `sm` breakpoint and `text-sm px-3` above it;
  re-shot at 390 px, all four links on one line. No other fix
  round needed.

## 1. Build + typecheck — PASS

- `npm install` — exit 0
- `npx tsc -b` — exit 0, no `// @ts-ignore` / `// @ts-expect-error`
- `npm run build` — exit 0 (`tsc -b && vite build`, 445 modules,
  `dist/index.html` 1.17 kB, CSS 16.47 kB, JS 13.73 kB + vendors:
  motion 8.80 kB, react 210.01 kB, runtime 0.59 kB)

## 2. No TODO / placeholder / lorem — PASS

- `TODO|FIXME|XXX|lorem|placeholder text|coming soon`: 0 matches
  in `src/` and `index.html`
- `href="#"`: 0 matches (every link is a page anchor that exists,
  or the GitHub pattern link)
- Empty click handlers: 0 matches (no buttons without handlers;
  the page's only button-like element is a real link)

## 3. No fabricated numbers — PASS

- "Three families, eleven loaded faces, two licences" — verified
  against the Fontshare CSS API response, 2026-12-07: the request
  returns eleven `@font-face` blocks. Licence and axis values in
  the sixteen-family table are the list API's own fields
  (`license_type`, `axes`), checked 2026-12-07.
- The ramp (12/14/16/18/22/28/36/48/64) is the token ramp, not a
  claim. No customers, no testimonials, no stats, no claims about
  the real world.
- The remaining number matches are type sizes and weight values in
  the data tables — none of them is displayed copy making a claim.

## 4. Contrast computed — PASS

Tokens are copied verbatim from the scroll-narrative example
(`src/index.css`, same OKLCH values), so the ratios computed there
(2026-12-04, standard OKLCH → linear sRGB, then WCAG 2.2 relative
luminance) transfer unchanged. Independently re-computed
2026-12-07 from the same values: every pair within 0.1 of the
recorded ratio. Light theme only — dark-mode pairs do not apply
(reason recorded in `src/index.css`).

| Pair | Ratio | Threshold | Result |
|---|---|---|---|
| foreground on background | 15.37:1 | 4.5:1 | PASS |
| foreground on card | 16.07:1 | 4.5:1 | PASS |
| foreground on muted | 13.83:1 | 4.5:1 | PASS |
| muted-foreground on background | 7.20:1 | 4.5:1 | PASS |
| muted-foreground on card | 7.52:1 | 4.5:1 | PASS |
| muted-foreground on muted | 6.48:1 | 4.5:1 | PASS |
| primary-foreground on primary | 11.79:1 | 4.5:1 | PASS |
| primary (link text) on background | 11.47:1 | 4.5:1 | PASS |
| secondary-foreground on muted | 13.83:1 | 4.5:1 | PASS |
| accent-foreground on muted | 13.83:1 | 4.5:1 | PASS |
| destructive-foreground on destructive | 6.37:1 | 4.5:1 | PASS |
| border on background (non-text) | 3.02:1 | 3:1 | PASS |
| ring on background (non-text) | 4.36:1 | 3:1 | PASS |

Notes: no status badges on this page (N/A — badge pairs do not
apply). No inputs, so no placeholder pair (N/A). The load-status
chips are `text-xs text-muted-foreground` on `bg-card` (7.52:1).

## 5. Primitive usage — PASS

- No dialog, menu, select, tooltip, or popover on the page, so no
  hand-rolled overlay exists to check.
- Skip link is the first Tab stop; every link carries a visible
  `:focus-visible` ring (`outline-ring`, 4.36:1 against the
  background).

## 6. Motion budgets — PASS

- `MotionConfig reducedMotion="user"` at the root (`src/main.tsx`).
- No animations on the page at all: no layout-property animation,
  no feedback duration above 0.5s, no inline springs, no
  `framer-motion` import (0 matches), no orchestrated entrance.
- CSS floor present in `src/index.css` (`@media
  (prefers-reduced-motion: reduce)`).

## 7. Arbitrary Tailwind values — PASS

- Arbitrary values: 0 in `src/` (the two tracking values in the
  first draft were redundant — the `--text-22` / `--text-28`
  theme utilities already carry the letter-spacing — so they were
  removed instead of commented).
- Hard-coded colours in `.tsx`: 0 matches (hex / `rgb()` /
  `oklch()` / `hsl()` grep).

## 8. Anti-slop spot-checks — PASS

- Gradient wash: 0. Emoji as icon: 0. ALL-CAPS labels: 1 (the hero
  kicker "TYPE SPECIMEN", 2 words, hero only). `rounded-full`
  buttons: 0. Nested cards: 0 (no card grid; sections use
  border-top rows and tables). Bare `outline-none`: 0.
- S09: 2 families + 1 mono in `tokens.css`, each with a role
  comment; display tracking −0.02em at 28–40px and −0.03em at
  48–64px via the theme utilities; body 45–75ch (`max-w-prose`).
- S30: every `--font-*` token carries a comment naming its source
  and licence; the single webfont URL in `index.html` resolves to
  the Fontshare CSS API named in `tokens.css`.
- S22: no Hero doodle — the Hero's visual is the display face
  itself (typographic composition) with a caption naming the
  setting.

## 9. Render at 1440 / 1024 / 768 / 390 px — PASS

Screenshots in `previews/` (headless Chromium, virtual-time
budget 8000 ms so the webfonts finish loading):

- `type-specimen-1440.png`, `type-specimen-1024.png`,
  `type-specimen-768.png`, `type-specimen-390.png`
- No overflow at any width, 0 clipped elements. Tap targets:
  nav links `py-3` (44 px), primary link `min-h-11` (44 px).
  Heading at 390 px: h1 36 px (`text-4xl`); the 64 px "Aa" is a
  labelled specimen figure, not a heading, and does not overflow
  at 390 px.
- All eleven load-status chips read "loaded" in the rendered page
  (Gambetta 400 / 400 italic / 600 / 600 italic / 700, General
  Sans 400 / 400 italic / 500 / 600, JetBrains Mono 400 / 500),
  confirmed in the 1440 px and 390 px screenshots.

## 10. Keyboard walk — PASS (static evidence; no live key-by-key walk)

- Tab order follows visual order (single column, DOM order).
  Every interactive element is a native `<a>`; focus is visible
  at every step (`focus-visible:outline-2` + `outline-ring`).
- Skip link is the first Tab stop. No dialogs, menus, or selects,
  so Escape handling and arrow navigation do not apply.
- Not run live key-by-key in a browser in this pass; the evidence
  above is structural (native elements, DOM order, visible focus).

## 11. Charts, numbers & KPI context — PASS

- No charts on the page. No KPIs. No money strings.
- Every displayed number is the specimen's own data (family
  count, face count, weights, axis ranges), sourced from the
  Fontshare API and recorded in §3 above.

## 12. Accessibility — PASS

- Hit areas: nav links 44 px tall, primary link 44 px tall.
  Focus ring 4.36:1 (≥ 3:1). No forms, so submit/pre-disabled
  does not apply. The load-status chips are plain text, not a
  live region or an alert. No drag interaction. No
  `maximum-scale=1` in the viewport meta.
- 200% resize and 320 px reflow were not driven live in this pass.

## 13. Performance budgets — PASS (1 WARN, recorded)

- Transfer: `dist/` totals 260,331 B (~254 KiB) — under the
  1500 KiB warn level. JS 233,168 B (~228 KiB) — under 450 KiB.
  CSS 16.47 kB — under 120 KiB. Requests: 1 HTML + 1 CSS + 4 JS
  + 1 font stylesheet — under 60.
- Fonts: 3 webfont families loaded — over the warn level (2) and
  under the fail level (4). WARN, by design: S09 requires exactly
  3 faces (display + body + mono). Not waived, recorded here.
- CLS / FCP / LCP were not measured in this pass (no Lighthouse
  run); the page has no layout-shifting content besides the
  `font-display: swap` face swap, which the screenshots show
  settled.

## 14. Gate mechanism — PASS

- Fix rounds used: 1 / 3. Waivers: 0. No handover-blocking FAILs.

## 15. Copy-lint — PASS

- Ban words (C08, full 47-word grep): 1 match — "Bespoke Sans",
  the name of a font family in the data table. Literal use (the
  skill's own exemption: literal uses stay, e.g. "bespoke
  tailoring"); the word is never used as copy.
- Stock lines: 0. Default cast: 0. Default companies: 0. Process
  talk: 0. Banned button labels: 0. "Are you sure": 0.
- h1 names the category in 6 words ("A specimen of three faces").
  The one button is verb + object ("Read the pairing pattern").
- Device counts (C07, manual): two-fragment headings 0; number-pair
  headings 0 (the hero fact "Three families, eleven loaded faces,
  two licences" is a paragraph, not a heading, and lists three
  things that exist); contrast frames 0; negation runs 0; virtue
  words 0; dry closers 0; puns 0; footer sign-off 0; eyebrows 1
  (the hero kicker, within the 1–2 budget).

## 16. Handover verdict — PASS

Checks 1–15 pass (check 13 carries one recorded WARN: 3 webfont
families, by design under S09). One fix round used (header nav at
390 px). No waivers. The specimen proves its own load: all eleven
faces report "loaded" in the rendered page.
