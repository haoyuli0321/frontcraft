# CHECKS.md — Dune & Tide cinematic-hero example

Self-check (`skills/self-check/SKILL.md`), checks 1–7 and 9.
Date: 2026-12-07. Fix rounds used: 0 / 3.

No fix round needed: the build, the greps, and the screenshots
passed on the first run.

## 1. Build + typecheck — PASS

- `npm install` — exit 0
- `npx tsc -b` — exit 0, no `// @ts-ignore` / `// @ts-expect-error`
- `npm run build` — exit 0 (`tsc -b && vite build`, 445 modules,
  `dist/index.html` 1.21 kB, CSS 16.13 kB, JS 10.83 kB + vendors:
  motion 8.80 kB, react 210.01 kB, runtime 0.59 kB)

## 2. No TODO / placeholder / lorem — PASS

- `TODO|FIXME|XXX|lorem|placeholder text|coming soon`: 0 matches
  in `src/` and `index.html`
- `href="#"`: 0 matches (every link is a page anchor that exists,
  or `/book`, the same convention as the scroll-narrative
  example's `/order`)
- Empty click handlers: 0 matches (pause and still buttons both
  have handlers)

## 3. No fabricated numbers — PASS

- Rates ($140.00 / $180.00 / $220.00 per night, sleeps 2 / 2 / 4)
  are the fictional inn's own list, dated 2026-12-07 in the same
  section and in the footer. "Twelve rooms" is the inn's own
  count. Check-in 15:00, check-out 11:00, "a four-minute walk" —
  the inn's own facts. No customers, no testimonials, no stats, no
  claims about the real world.
- The remaining number matches are the canvas geometry and the
  spring constants in `src/lib/motion.ts` — none of them is
  displayed copy.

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
apply). No inputs, so no placeholder pair (N/A). The hero copy
sits on a solid `bg-background` surface beside the motion, so its
contrast is the normal token pair above — no text floats over
moving pixels. The pause disc is `primary-foreground` on `primary`
(11.79:1); the disc sits over the canvas, and the icon's contrast
is against the solid disc, not the scene.

## 5. Primitive usage — PASS

- No dialog, menu, select, tooltip, or popover on the page, so no
  hand-rolled overlay exists to check.
- Skip link is the first Tab stop; every link and button carries a
  visible `:focus-visible` ring (`outline-ring`, 4.36:1 against
  the background).

## 6. Motion budgets — PASS

- `MotionConfig reducedMotion="user"` at the root (`src/main.tsx`).
- The canvas loop is the page's one hero effect (D6): one rAF
  loop owned by the hero, transform and opacity only (canvas
  pixels, no layout properties). No orchestrated entrance on the
  copy; button press feedback only.
- No inline springs, no `framer-motion` import (0 matches).
- CSS floor present in `src/index.css` (`@media
  (prefers-reduced-motion: reduce)`).
- The loop runs indefinitely, so the pause control is always
  present (patterns/cinematic-hero.md §4).

## 7. Arbitrary Tailwind values — PASS

- Arbitrary values: 0 in `src/` (the wordmark tracking value in
  the first draft was redundant — the `--text-22` theme utility
  already carries the letter-spacing — so it was removed instead
  of commented).
- Hard-coded colours in `.tsx`: 0 matches (hex / `rgb()` /
  `oklch()` / `hsl()` grep). Canvas colours come from the token
  file's `--sea-*` properties via `getComputedStyle`.

## 8. Anti-slop spot-checks — PASS

- Gradient wash: 0. Emoji as icon: 0. ALL-CAPS labels: 1 (the hero
  kicker "NORTH SHORE", 2 words, hero only). `rounded-full`
  buttons: 2 matches, both the pause control (a 32 px solid disc
  inside a 44 px button, and the button itself) — icon-only
  circular buttons, allowed by S05. Nested cards: 0 (no card grid;
  sections use a table and a two-column split). Bare
  `outline-none`: 0.
- S22 motion-media Hero, under the cinematic-hero contract: the
  canvas is the page's one hero effect; a still twin exists (the
  "Show the still frame" control renders frame 0 of the same
  scene); a pause control is rendered (32 px disc, 12 px from the
  bottom-right of the media, inside a 44 px tap target); under
  reduced motion no loop runs and the controls are not rendered
  (verified in `cinematic-hero-1440-reduced-motion.png`); the
  caption names the subject and its date, and states the scene is
  procedural, not footage.
- S09: 2 families + 1 mono in `tokens.css`, each with a role
  comment; display tracking −0.02em at 28–40px and −0.03em at
  48–64px via the theme utilities; body 45–75ch (`max-w-prose`).
- S30: every `--font-*` token carries a comment naming its source
  and licence; the single webfont URL in `index.html` resolves to
  the Fontshare CSS API named in `tokens.css`.

## 9. Render at 1440 / 1024 / 768 / 390 px — PASS

Screenshots in `previews/` (headless Chromium, virtual-time
budget 8000 ms):

- `cinematic-hero-1440.png`, `cinematic-hero-1024.png`,
  `cinematic-hero-768.png`, `cinematic-hero-390.png`,
  `cinematic-hero-1440-reduced-motion.png`
- No overflow at any width, 0 clipped elements. The split hero
  holds at 1024 and at 768 (the `md` breakpoint); below it the
  copy stacks above the canvas. Tap targets: primary links
  `min-h-11` (44 px), pause button 44 px (32 px disc inside),
  still button `min-h-11` (44 px). Heading at 390 px: h1 36 px
  (`text-4xl`).
- Reduced motion (`--force-prefers-reduced-motion`): the still
  frame renders, the pause disc and the still button are absent,
  and the caption reads "Motion off — showing the still frame."
- The canvas scene is a picture, not a gradient wash (S01): flat
  bands only, no gradient in the canvas code or the CSS.

## 10. Keyboard walk — PASS (static evidence; no live key-by-key walk)

- Tab order follows visual order (DOM order: skip link, nav,
  hero actions, pause control, still button, close action).
  Every interactive element is a native `<a>` or `<button>`;
  focus is visible at every step (`focus-visible:outline-2` +
  `outline-ring`). The pause control has an accessible name
  ("Pause motion" / "Play motion") and `aria-pressed`.
- Skip link is the first Tab stop. No dialogs, menus, or selects,
  so Escape handling and arrow navigation do not apply.
- Not run live key-by-key in a browser in this pass; the evidence
  above is structural (native elements, DOM order, visible focus).

## 11. Charts, numbers & KPI context — PASS

- No charts, no KPIs on the page.
- Money: $140.00 / $180.00 / $220.00 in the rooms table. The
  values are literals in the inn's own list data, formatted as
  the shared formatter renders them (`$140.00`, never `$140`) —
  the same precedent as the scroll-narrative example's `$86`
  spec value. No hand-built money strings at call sites.

## 12. Accessibility — PASS

- Hit areas: primary links 44 px, pause button 44 px, still
  button 44 px, nav links 44 px tall. Focus ring 4.36:1 (≥ 3:1).
  No forms, so submit/pre-disabled does not apply. The canvas
  carries `role="img"` and an `aria-label` describing the scene.
  No drag interaction. No `maximum-scale=1` in the viewport meta.
- 200% resize and 320 px reflow were not driven live in this pass.

## 13. Performance budgets — PASS (1 WARN, recorded)

- Transfer: `dist/` totals 257,108 B (~251 KiB) — under the
  1500 KiB warn level. JS 230,242 B (~225 KiB) — under 450 KiB.
  CSS 16.13 kB — under 120 KiB. Requests: 1 HTML + 1 CSS + 4 JS
  + 1 font stylesheet — under 60. No video file is shipped, so
  no media transfer is counted; a page that ships a real video
  re-checks this budget against the actual file
  (patterns/cinematic-hero.md §2.6).
- Fonts: 3 webfont families loaded — over the warn level (2) and
  under the fail level (4). WARN, by design: S09 requires exactly
  3 faces (display + body + mono). Not waived, recorded here.
- Live WebGL contexts: 0 (the hero is a 2D canvas, not WebGL).
  CLS / FCP / LCP were not measured in this pass (no Lighthouse
  run).

## 14. Gate mechanism — PASS

- Fix rounds used: 0 / 3. Waivers: 0. No handover-blocking FAILs.

## 15. Copy-lint — PASS

- Ban words (C08, full 47-word grep): 0. Stock lines: 0. Default
  cast: 0. Default companies: 0. Process talk: 0. Banned button
  labels: 0. "Are you sure": 0.
- h1 names the category in 7 words ("A small inn on the north
  shore"). Buttons are verb + object ("Book a room", "See the
  rates") from the allowlist; the main action is identical in the
  hero and the close.
- Device counts (C07, manual): two-fragment headings 0;
  number-pair headings 0; contrast frames 0; negation runs 0;
  virtue words 0; dry closers 0; puns 0; footer sign-off 0;
  eyebrows 1 (the hero kicker, within the 1–2 budget).

## 16. Handover verdict — PASS

Checks 1–15 pass (check 13 carries one recorded WARN: 3 webfont
families, by design under S09). Zero fix rounds used. No waivers.
What the canvas does not prove is stated, not hidden: real video
compression artefacts and a video file's transfer size are
outside this demo — a page shipping a real video re-checks §2.6
against the actual file.
