# Design tokens — executable spec

Normative. Every rule in this file is a checkable assertion: a number, a
token name, a class, or a grep. A page passes this spec only when every
assertion below holds. Adjectives do not pass. If a value is not on the
scale in this file, it is not used unless a justification comment is
attached (see §3) and the arbitrary-value budget (§3) is not exceeded.

Read order: detect the Tailwind major version first (§1), then write the
token file (§8), then build components against it. Never write a component
before its tokens exist.

Source: `DECISIONS.md` D4, D5, D7; `research/github-breakdown.md` §1.3,
§3.1–§3.4, §2.1, §2.5.

---

## 1. Tailwind version detection — FIRST, before any token

Detect the Tailwind major version before emitting any token. The two
conventions never mix in one project. Mixing them is the single largest
source of style bugs in generated shadcn projects.

### 1.1 Detection procedure (run in order, stop at the first match)

1. Read `package.json`. If `tailwindcss` is `^4` / `4.x` → **v4**.
   If it is `^3` / `3.x` → **v3**.
2. If `package.json` is ambiguous, read the CSS entry file:
   - Contains `@import "tailwindcss"` → **v4**.
   - Contains `@tailwind base; @tailwind components; @tailwind utilities;`
     → **v3**.
3. If both are ambiguous, read `tailwind.config.js` / `tailwind.config.ts`:
   - File exists and defines `theme.extend.colors` → **v3**.
   - No config file, or config file is empty → **v4** (v4 is CSS-first).
4. Record the result in one line at the top of the token file:
   `/* Tailwind v4 — OKLCH + @theme inline. Detected 2026-12-04 from package.json tailwindcss@4.x. */`
   or the v3 equivalent. A token file with no version line fails this
   section.

```bash
# Detection commands
node -e "console.log(require('./package.json').dependencies.tailwindcss)"
grep -rn '@import "tailwindcss"' src/ app/ 2>/dev/null | head -1
grep -rn '@tailwind base' src/ app/ 2>/dev/null | head -1
ls tailwind.config.* 2>/dev/null
```

### 1.2 v3 branch (use only when §1.1 says v3)

- Colour values are **space-separated HSL** triplets, no `hsl()` wrapper
  in the variable: `--background: 0 0% 100%;`
- Utilities reference them through the wrapper:
  `hsl(var(--background))` in `tailwind.config.js`
  `theme.extend.colors`.
- Dark mode: same variables redefined under `.dark` in the CSS file.
- Never write an OKLCH value in a v3 project. Never write `@theme inline`
  in a v3 project.

```js
// tailwind.config.js — v3 only
/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  theme: {
    extend: {
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: "hsl(var(--primary))",
        "primary-foreground": "hsl(var(--primary-foreground))",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
};
```

```css
/* globals.css — v3 only */
:root { --background: 0 0% 100%; --foreground: 222.2 84% 4.9%; --primary: 222.2 47.4% 11.2%; --primary-foreground: 210 40% 98%; --radius: 0.625rem; }
.dark { --background: 222.2 84% 4.9%; --foreground: 210 40% 98%; --primary: 210 40% 98%; --primary-foreground: 222.2 47.4% 11.2%; }
```

### 1.3 v4 branch (use only when §1.1 says v4)

- Colour values are **OKLCH**: `--background: oklch(1 0 0);`
- Mapping is `@theme inline { --color-background: var(--background); … }`
  in the CSS file. No `tailwind.config.js` colour mapping.
- Dark mode: same variables redefined under `.dark` in the CSS file, plus
  `@custom-variant dark (&:is(.dark *));`
- Never write a space-separated HSL triplet in a v4 project. Never write
  `hsl(var(--…))` in a v4 project. Never write a `tailwind.config.js`
  colour map in a v4 project.

```css
/* globals.css — v4 only (see §8 for the complete starter) */
@import "tailwindcss";
@custom-variant dark (&:is(.dark *));
:root { --background: oklch(1 0 0); --foreground: oklch(0.145 0 0); }
.dark { --background: oklch(0.145 0 0); --foreground: oklch(0.985 0 0); }
@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
}
```

### 1.4 Assertions

- [ ] The token file's first line names the Tailwind major version and the
  detection source.
- [ ] `grep -rn 'hsl(var(' src/ app/` returns 0 matches in a v4 project.
- [ ] `grep -rn '@theme inline' src/ app/` returns 0 matches in a v3 project.
- [ ] `grep -rn 'oklch(' src/ app/` returns 0 matches in a v3 project.
- [ ] No file contains both `hsl(var(--` and `@theme inline`.

---

## 2. Type ramp

CJK text (Chinese, Japanese, Korean) keeps this ramp's sizes and
overrides its Latin values: line length, line-height, tracking,
label weight, font stacks, and the loading budget are in
`rules/cjk.md` K02–K06. Read it before setting tokens for a CJK
page. In particular, S09 display tracking and the 45–75ch body
measure below do not apply to CJK text.

### 2.1 The ramp (9 steps maximum, no size off the ramp)

| Step | Size | Line-height | Tracking | Tailwind class | Use |
|---|---|---|---|---|---|
| 1 | 12px / 0.75rem | 16px / 1rem | 0 | `text-xs leading-4` | Micro labels, timestamps |
| 2 | 14px / 0.875rem | 20px / 1.25rem | 0 | `text-sm leading-5` | Secondary text, captions, form fields |
| 3 | 16px / 1rem | 24px / 1.5rem | 0 | `text-base leading-6` | Body (default) |
| 4 | 18px / 1.125rem | 28px / 1.75rem | 0 | `text-lg leading-7` | Lead paragraphs, card titles |
| 5 | 22px / 1.375rem | 28px / 1.75rem | -0.01em | `text-[22px] leading-[28px] tracking-[-0.01em]` | Section sub-headings |
| 6 | 28px / 1.75rem | 36px / 2.25rem | -0.02em | `text-[28px] leading-[36px] tracking-[-0.02em]` | Section headings (h2) |
| 7 | 36px / 2.25rem | 40px / 2.5rem | -0.02em | `text-4xl leading-10 tracking-[-0.02em]` | Page headings (h1, small) |
| 8 | 48px / 3rem | 48px / 3rem | -0.03em | `text-5xl leading-none tracking-[-0.03em]` | Hero headings |
| 9 | 64px / 4rem | 64px / 4rem | -0.03em | `text-[64px] leading-none tracking-[-0.03em]` | Display only, 1 per page maximum |

Rules:

- A size not in this table is not used. `text-[13px]`, `text-[15px]`,
  `text-[26px]`, `text-[40px]` (off-ramp) are rejected.
- **Maximum 3 sizes per screen.** Count distinct `text-*` sizes in one
  viewport (1440 px screenshot). If the count is ≥ 4, remove one.
- **Maximum 2 families + 1 mono.** Record them in `tokens.css` as
  `--font-display`, `--font-sans`, `--font-mono`, each with a role comment.
  A third family is rejected. A family with no recorded role is rejected.
  A single-family preset records the same family in the display and
  body tokens — one family, still a recorded decision.
- **Weights:** 400 (body), 500 (medium, labels and buttons), 600
  (semibold, headings). 700 is allowed only for the single hero heading
  on the page. 300 and 800 are not used. 900 is not used. The one
  exception is dark-mode body text at 350 where the family ships that
  face (§4.3).
- **Body line-length:** 45–75 characters per line. Enforce with
  `max-w-prose` (65ch) on body copy, or `max-w-3xl` (768px) on a text
  column. A body paragraph wider than 75ch fails.
- **Display tracking:** at 28–40px use `tracking-[-0.02em]`; at 48–64px
  use `tracking-[-0.03em]`. Tracking is never loosened (`tracking-wide`,
  `tracking-wider`) on a heading, except the single hero kicker in
  `rules/anti-slop.md` S04 (`tracking-[0.12em]`, `text-xs` only).

```css
/* tokens.css — type tokens (v4) */
@theme inline {
  --font-display: var(--font-display);
  --font-sans: var(--font-sans);
  --font-mono: var(--font-mono);
}
:root {
  --font-display: "Fraunces", Georgia, serif; /* headings >= 28px */
  --font-sans: "Inter", system-ui, sans-serif; /* body 12-18px */
  --font-mono: "IBM Plex Mono", ui-monospace, monospace; /* code / data */
}
```

### 2.2 Assertions

- [ ] Every `text-[Npx]` in source has N in {12, 14, 16, 18, 22, 28, 36,
  48, 64}.
- [ ] No screen uses more than 3 distinct text sizes.
- [ ] `tokens.css` defines exactly `--font-display`, `--font-sans`,
  `--font-mono`, each with a role comment.
- [ ] No `font-light` (300), `font-extrabold` (800), or `font-black` (900)
  class in source.
- [ ] Body copy is wrapped in `max-w-prose` or `max-w-3xl`.

### 2.3 Rendering rules (line-height, tracking, wrap, trim, inputs)

The §2.1 ramp fixes sizes. This section fixes how the text set
in those sizes renders. Line-heights are unitless everywhere, so
they scale with the font size; a fixed `24px` line-height does
not.

**Line-height by role.** Display text 1.1, headings 1.2–1.3,
body copy 1.5–1.6. Any text that wraps to 3 or more lines needs
at least 1.4, even in a height-constrained row — `leading-none`
or `leading-tight` on a wrapping description is a failure.

**Tracking by size, in em, never px.** Headings at 24px and up
take -0.01em to -0.02em. Uppercase labels at 14px or smaller
take 0.05em. Body copy stays at 0. Tracking in px does not scale
with the size; the same value in em does.

**Role starting scale.** One decision per role — size, line-height,
and weight together:

| Role | Size | Line-height | Weight |
|---|---|---|---|
| Display | 2.25rem | 1.1 | 600 |
| Title | 1.375rem | 1.2 | 600 |
| Heading | 1.125rem | 1.3 | 600 |
| Body | 1rem | 1.5 | 400 |
| Caption | 0.875rem | 1.4 | 400 |

Title and Caption are snapped to the §2.1 ramp (22px step 5,
14px step 2); the source values (24px / 13px) sit off the ramp
and are not used.

**Weight floor.** Below 18px, use weight 400 or heavier. The
source permits weights 100–300 at 28px and up; frontcraft §2.1
bans 300 outright, and the stricter ban stands — thin weights
are not used at any size.

**Wrap deliberately.** `text-wrap: balance` is for headings and
short text only — never on paragraphs, and Chromium ignores it
past 6 lines. Paragraphs use `text-wrap: pretty`, which keeps a
lone word off the last line. `overflow-wrap: break-word` where a
long word, link, or ID could escape its container.

**Trim text boxes in tight containers.** In buttons and badges,
the space a font reserves above and below its letters makes text
sit low. `text-box: trim-both cap alphabetic` trims it as a
progressive enhancement (Chromium 133+ / Safari 18.2+; Firefox
does not support it yet — the untrimmed rendering is the
fallback, not a failure).

**Inputs at 16px on mobile.** iOS Safari zooms the whole page
when an input's text is smaller than 16px. Pick one fix per
project: size the input up on mobile (`text-base sm:text-sm`,
which changes how it looks on small screens), or keep
`font-size: 16px` and render the intended size with
`transform: scale()` (identical at every viewport, more code to
maintain).

**Properties over raw tags.** `font-weight: 650`, not
`font-variation-settings: "wght" 650`.
`font-variant-numeric: tabular-nums`, not
`font-feature-settings: "tnum" 1`. Properties keep working when
a non-variable fallback renders. `font-synthesis` disables only
the unwanted single item, after verifying the fallback stack —
never `font-synthesis: none` on body or interface text.

#### 2.3.1 Assertions

- [ ] Every line-height is unitless; text wrapping to ≥ 3 lines
  has line-height ≥ 1.4.
- [ ] Tracking is in em: -0.01em to -0.02em on headings ≥ 24px,
  0.05em on uppercase labels ≤ 14px, 0 on body copy.
- [ ] No `text-wrap: balance` on a paragraph; no `leading-none`
  / `leading-tight` on wrapping text.
- [ ] No text below 18px uses weight 100–300.
- [ ] Every input is 16px on mobile (one of the two fixes above).
- [ ] No `font-variation-settings: "wght"` or
  `font-feature-settings: "tnum"` in source.

### 2.4 Font sourcing — every family names its source and licence (S30)

- **Record.** Every `--font-*` token in `tokens.css` carries one
  comment: family, role, source, licence. A family with no source
  cannot be re-fetched; a family with no licence cannot be shipped.
  The recording format is fixed:

  ```css
  --font-display: "Gambetta", Georgia, serif;
  /* display >= 28px · Fontshare CSS API · ITF Free Font Licence (itf_ffl) */
  ```

- **Sources.** A webfont comes from a named source with a
  verifiable licence, never from a search result that only says
  "free". The verified sources in `patterns/font-pairing.md` are
  Fontshare (ITF Free Font Licence, `itf_ffl`, for its own families;
  SIL Open Font Licence, `sil_ofl`, for the two mono families it
  carries) and Google Fonts (SIL OFL / Apache 2.0 per family).
  A commercial family needs the licence recorded the same way —
  "commercial, licence held" is a recording, "free download" is not.
- **Loading.** Webfonts load through the source's CSS API with
  `font-display: swap`, discrete weights only (400/500/600/700 as
  the page needs — no variable-axis request the API does not serve),
  and a system fallback stack that renders the same roles if the
  CDN is unreachable. The fallback stack is written in the token,
  not invented at the call site.
- **Budget.** At most 3 loaded webfont families per page — display,
  body, mono (§2.1); a single-family preset loads 2. The budget counts
  loaded webfont families, not fallback names, and self-check Check 13
  fails above 3. A fourth family for one heading fails the budget.
  CJK exception (`rules/cjk.md` K06): a CJK system stack counts as 0
  loaded families; a CJK webfont is display-only, subset to the
  page's glyphs at ≤ 120 KB per weight, or unicode-range sliced with
  the file-count exception recorded in the token header.

#### 2.4.1 Assertions

- [ ] Every `--font-*` token has a comment naming its source and
  licence; every webfont URL in the page resolves to a source named
  in `tokens.css`.
- [ ] Every webfont `<link>` or `@import` carries
  `display=swap` (or the source's equivalent).
- [ ] The fallback stack after each family renders the same role
  (serif for display, sans for body, mono for data).
- [ ] Loaded webfont families ≤ 3 per page (display, body, mono).

---

## 3. Spacing

- **Base:** `--spacing: 0.25rem` (4px at the 16px root). Every spacing
  utility is `calc(var(--spacing) * N)`: `p-4` = 16px, `gap-6` = 24px,
  `mt-12` = 48px. To convert a design measurement to a class, divide
  pixels by 4.
- **Allowed steps (N):** 0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 7, 8, 9,
  10, 11, 12, 14, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64, 72,
  80, 96. In Tailwind v4 any integer N works natively (`p-17` =
  `calc(var(--spacing) * 17)`); the list above is the allowed set, not the
  technical limit. In v3, only the listed steps exist.
- **Rhythm (8px rhythm on the 4px base):** micro gaps 4px (`gap-1`),
  small gaps 8px (`gap-2`), compact padding 12px (`p-3`), standard
  padding 16px (`p-4`), section separators 24px (`gap-6` / `py-6`), major
  blocks 32px (`gap-8` / `py-8`), section gaps 48px (`py-12`), page
  padding 64px (`px-16` at `lg` and above, `px-6` at base).
- **Section vertical rhythm by weight:** hero `py-16 md:py-24`; standard
  section `py-12 md:py-16`; dense section (table, form, settings) `py-8
  md:py-12`; footer `py-8`. Two adjacent sections must differ in padding
  or alignment (see S11).
- **Arbitrary-value budget:** at most **3 arbitrary Tailwind values per
  page** (`p-[13px]`, `w-[137px]`, `text-[26px]`, `gap-[18px]`). Each one
  requires a justification comment on the same line or the line above,
  in this exact form: `{/* arbitrary: <value> — <reason the scale cannot
  express it> */}`. A 4th arbitrary value fails. An arbitrary value with
  no comment fails. An arbitrary value that duplicates a scale step
  (`p-[16px]` instead of `p-4`) fails.

```bash
# Count arbitrary values per page
grep -rhoE '\[[0-9]+(px|rem|em|%)\]' src/app/page.tsx | wc -l
# Fail if > 3. Then check each has a justification comment above it.
grep -rnE '\[13px\]|\[137px\]' src/ | head
```

### 3.1 Assertions

- [ ] `--spacing: 0.25rem` is defined in the token file (v4: in
  `@theme`; v3: Tailwind default, do not redefine).
- [ ] Every padding, margin, gap, width, and height is a scale step from
  the list above, or a counted arbitrary value with a justification
  comment.
- [ ] Arbitrary values per page ≤ 3, each with a justification comment.
- [ ] No `p-[16px]`, `m-[8px]`, `gap-[24px]`, or any arbitrary value equal
  to a scale step.

---

## 4. Colour — one system per project

Pick exactly one system and record the choice in the token file. Mixing
the two systems drifts, especially in dark mode. The choice line is:

`/* Colour system: (a) Radix 12-step roles | (b) shadcn semantic pairs. Choice: (a). */`

### 4.1 System (a) — Radix Colors 12-step roles

Every hue has 12 steps. Each step has one job. A colour choice must cite
a step number and its role; a hex with no step is rejected.

| Steps | Role | Use | Example (blue) |
|---|---|---|---|
| 1–2 | App & subtle backgrounds | Page background (1); subtle card/section fills, striped rows (2) | `--blue-1`, `--blue-2` |
| 3–5 | Interactive component backgrounds | Normal (3), hover (4), pressed/selected (5) | `--blue-3`, `--blue-4`, `--blue-5` |
| 6–8 | Borders | Subtle, non-interactive (6); interactive (7); strong + focus rings (8) | `--blue-6`, `--blue-7`, `--blue-8` |
| 9–10 | Solid backgrounds | Highest-chroma solid (9 — primary buttons, badges); its hover (10) | `--blue-9`, `--blue-10` |
| 11–12 | Text | Low-contrast text (11); high-contrast text (12) | `--blue-11`, `--blue-12` |

Rules for system (a):

- Every scale ships 12 solid steps + 12 alpha variants (`--blue-5` /
  `--blueA5`), in light and dark. Use the alpha variant when the colour
  sits on a surface that is not step 1.
- Step 11 text on steps 1–2 targets APCA Lc 60; step 12 targets Lc 90.
  The guarantee holds **within the same colour family only** — cross-family
  pairs (red text on a blue background) are not guaranteed and must be
  checked with the WCAG ratio in §5.
- Step 9 is the anchor (purest colour). Most step-9 colours take white
  text, except Sky, Mint, Lime, Yellow, and Amber, which take dark text
  (`sand-12` / `slate-12`).
- Never use step 9 for body text. Never use step 11/12 for a background.
  Never use step 3/4/5 for a border. Never use step 6/7/8 for a solid
  button.
- Dark mode: every hue ships a matched dark scale under the same step
  numbers (`--blue-5` vs `--blueDark5`). A component styled by step role
  re-themes light ↔ dark with no `dark:` variant in the markup. If a
  `dark:` class appears in a system-(a) project, it is a failure.

### 4.2 System (b) — shadcn semantic pairs

Tokens come in surface + `-foreground` pairs. Components never see a hex.

| Token | Job | Light (OKLCH, v4) | Dark (OKLCH, v4) |
|---|---|---|---|
| `--background` / `--foreground` | Page surface / page text | `oklch(1 0 0)` / `oklch(0.145 0 0)` | `oklch(0.145 0 0)` / `oklch(0.985 0 0)` |
| `--card` / `--card-foreground` | Card surface / card text | `oklch(1 0 0)` / `oklch(0.145 0 0)` | `oklch(0.205 0 0)` / `oklch(0.985 0 0)` |
| `--popover` / `--popover-foreground` | Floating surface / floating text | `oklch(1 0 0)` / `oklch(0.145 0 0)` | `oklch(0.205 0 0)` / `oklch(0.985 0 0)` |
| `--primary` / `--primary-foreground` | Primary action / text on primary | `oklch(0.205 0 0)` / `oklch(0.985 0 0)` | `oklch(0.922 0 0)` / `oklch(0.205 0 0)` |
| `--secondary` / `--secondary-foreground` | Secondary action / text on secondary | `oklch(0.967 0.001 286.375)` / `oklch(0.205 0 0)` | `oklch(0.269 0 0)` / `oklch(0.985 0 0)` |
| `--muted` / `--muted-foreground` | Muted surface / muted text | `oklch(0.967 0.001 286.375)` / `oklch(0.556 0 0)` | `oklch(0.269 0 0)` / `oklch(0.708 0 0)` |
| `--accent` / `--accent-foreground` | Hover surface / text on hover surface | `oklch(0.967 0.001 286.375)` / `oklch(0.205 0 0)` | `oklch(0.269 0 0)` / `oklch(0.985 0 0)` |
| `--destructive` / `--destructive-foreground` | Destructive action / text on destructive | `oklch(0.577 0.245 27.325)` / `oklch(0.985 0 0)` | `oklch(0.704 0.191 22.216)` / `oklch(0.985 0 0)` |
| `--border` | 1px borders | `oklch(0.922 0 0)` | `oklch(1 0 0 / 10%)` |
| `--input` | Input borders | `oklch(0.922 0 0)` | `oklch(1 0 0 / 15%)` |
| `--ring` | Focus ring | `oklch(0.708 0 0)` | `oklch(0.556 0 0)` |
| `--radius` | Base radius (see §6) | `0.625rem` | `0.625rem` (unchanged) |

Rules for system (b):

- Every colour utility in components is a token (`bg-background`,
  `text-foreground`, `bg-primary`, `text-primary-foreground`,
  `border-border`, `bg-muted`, `text-muted-foreground`). A hard-coded hex
  (`bg-[#3b82f6]`), RGB (`bg-[rgb(59,130,246)]`), or palette class
  (`bg-blue-600`, `text-gray-500`) in a component is a failure.
- Chart and sidebar tokens (`--chart-1`…`--chart-5`, `--sidebar-*`) are
  separate namespaces; they do not replace the pairs above.
- **Maximum 1 accent colour per page.** The accent is `--primary`. Status
  colours (`--destructive`, green/yellow for status) are used only for
  status, never as a second brand accent.

### 4.3 Dark-mode mapping rules (both systems)

- Light and dark values are defined in the same token file, under `:root`
  and `.dark` respectively. No other file defines a colour.
- In system (b), primary inverts: light `oklch(0.205 0 0)` ↔ dark
  `oklch(0.922 0 0)`; background inverts: light `oklch(1 0 0)` ↔ dark
  `oklch(0.145 0 0)`. Verify the inversion by reading the token file;
  a dark value equal to its light value is a failure.
- In system (a), dark steps are the same step numbers under the dark
  scale; no `dark:` variant is used.
- In system (b), use `@custom-variant dark (&:is(.dark *));` (v4) and a
  theme provider that sets `.dark` on `<html>` (for example `next-themes`,
  or a `localStorage` provider on Vite) plus `suppressHydrationWarning`
  on `<html>` to avoid a flash of the wrong theme.
- Never mix the two dark-mode mechanisms: a page that uses both
  `dark:bg-slate-900` utilities and `.dark` token overrides fails.
- Contrast must be recomputed for dark mode separately (§5). A pair that
  passes in light mode does not automatically pass in dark mode.

**Per-token dark derivation.** Dark mode is a second, equally
designed rendering of the same system — not an inversion. Every
token is re-derived from its light value by the table below; the
anchor hue never moves. If a token would fail its contrast pairing
after re-derivation, fix the derivation, never the requirement.
Contrast is recomputed for dark mode separately (§5). The tint
chroma below applies when building a new ramp (§4.5); projects
already on neutral dark values keep them.

| Token | Dark derivation |
|---|---|
| Page background (paper) | L 12–18%, anchor-tinted (chroma 0.008–0.015). Never pure black. |
| Elevated surfaces | Elevation is lighter: +3% L per level above paper (light mode steps darker; dark mode steps lighter). |
| Page text (ink) | L 92–96%, anchor-tinted. Never pure white. |
| Muted / secondary text | Re-space the L steps between the new paper and ink so the typographic depth reads even; keep every chroma tint. |
| Rule / hairline | L ~26–34%; check hairlines against the elevated surface, not just the paper. |
| Accent | Chroma −0.02 to −0.04, L +5–10% (a saturated light-mode accent glares on dark). |
| Text on accent | Re-verify: ≥ 4.5:1 body / 3:1 large on the new accent fill. |
| Focus ring | Follows the accent derivation; ring contrast ≥ 3:1 against both papers. |
| Hue | Never moves between modes, on any token. |

Plus one non-token move: reduce body `font-weight` by 50 units
in dark (400 → 350); light-on-dark text reads optically heavier.
(If the loaded font family ships no 350 face, keep 400 and record
why — do not synthesise a weight the family does not ship.)

**Dark discipline.** Shadows off: elevation is lightness (the +3%
ladder above) or an inset hairline ring
(`box-shadow: inset 0 0 0 1px var(--border)`). A drop shadow on
dark reads as glow. Cards are lighter than the canvas — a card
darker than its ground reads as a hole. Both modes run the full
gate sweep: every pairing is contrast-checked in both modes.

**Dark hierarchy tiers — measured, not vibes.** Adjacent dark
surface steps in production systems are subtle: Radix Slate
dark steps measure 1.07 / 1.11 / 1.10 / 1.10 / 1.14 against
each other, Primer dark 1.09 / 1.14 / 1.25, Carbon Gray 100
1.20 / 1.31 / 1.48 (computed from the published token values,
2026-12-13). One step is enough for a card boundary with a
border; it is not enough for a structural region. The tiers:

| Tier | Separation from its ground |
|---|---|
| Resting card / panel | One step (≈1.07–1.14:1) + 1px border |
| Structural region (sidebar, top bar, inspector) | Two-step jump or a controlled accent tint, ≈1.15–1.30:1 against the content ground — a hairline alone is not hierarchy |
| Overlay (menu, popover, dialog) | A further clear step above its parent + stronger border + shadow; never the resting-card surface |
| Nested surface | Each nesting level lighter; never alternate dark/light/dark for decoration |

Reserve the lightest step for transient or highest-priority
surfaces; if every card uses it, hierarchy collapses. A
uniformly mid-dark page whose regions differ by ~1.1:1 has no
first-impression structure — that is the failure the tiers
exist to prevent.

**Accent has three roles on dark, with three values.** Small
solid fills may stay saturated (primary action, selected
indicator, focus, small data highlights). Accent as text or
icon is lighter and less saturated than the light-theme solid:
target ≥ 4.5:1, preferably 5:1–7.5:1 for links and small
labels — Carbon's solid blue measures 3.62:1 as text on its
dark ground where its dark link blue measures 7.68:1; copying
the light solid into dark text is the standard failure.
Accent as a region (a tinted sidebar, a selected panel) uses
a dark container tone (Radix steps 3–5 territory) with light
accent text, never the saturated solid as a full background
unless the product deliberately wants a brand-coloured shell.
Saturated solid area stays within 1–3% of the viewport, 5%
hard ceiling, charts/status/photography excepted: accent on
the button, every link, every icon, every badge and the
sidebar at full saturation stops functioning as hierarchy.

**Text targets on dark.** Primary text ≈13:1–16.5:1 on the
base surface (never pure white on pure black, 21:1 — halation
and no room for a darker inset). Readable secondary text
≈6:1–9:1; 4.5:1 is the floor, not the target. Disabled-level
contrast (≈38% white) is for genuinely disabled content only,
never placeholders, captions, table metadata or helper text.
Check every text colour against the **lightest** surface it
can sit on, not only the page background. Photographic images
much brighter than the surrounding UI may take
`filter: brightness(0.8) contrast(1.1)` on dark; product
screenshots, charts and diagrams are never blanket-dimmed —
their colours carry information.

### 4.4 Assertions

- [ ] The token file names the colour system (a) or (b) in one line.
- [ ] `grep -rnE 'bg-#[0-9a-fA-F]{3,8}|bg-\[rgb|text-#[0-9a-fA-F]{3,8}' src/` returns 0 matches.
- [ ] `grep -rnE 'bg-(blue|purple|red|green|gray|slate|zinc|amber|emerald)-[0-9]{3}' src/` returns 0 matches (system b) or every match cites a step role in a comment (system a).
- [ ] No file other than the token file defines a colour value.
- [ ] Dark values differ from light values for every inverted token, and
  dark-mode contrast is computed separately.

### 4.5 Building a ramp from one brand colour

A ramp is built, not picked by eye. Every number below is in
OKLCH: L is perceived lightness (0–1), C is chroma, H is hue in
degrees. Build with a colour library, never by eye.

**Step spacing (OKLCH L).** Light-end steps (Tailwind 50–200 /
Radix 1–4) sit about 0.04–0.05 apart in L; mid-ramp steps sit
about 0.07–0.10 apart. The light end steps more finely because
the eye distinguishes small lightness differences more easily
there. Two adjacent steps less than 0.03 apart in L are not
distinguishable — delete one step.

**Hold the hue across the ramp.** H is constant from the lightest
step to the darkest. Chroma peaks mid-ramp and falls toward both
ends, where the steps are near-neutral. Neither end touches pure
black or pure white.

**Pin the brand colour, snap the rest.** The brand colour used for
buttons and links lands on the solid-fill step (Tailwind 600 /
Radix 9). A contract-fixed brand colour is pinned: the ramp is
built around it, and the pinned step keeps the contract value.
Every other colour snaps onto the ramp: pick the nearest ramp
step, do not keep a second near-duplicate value.

**The fill step is not the text step.** White text on #3b82f6
computes to 3.68:1, so #3b82f6 sits at 500 — it is a text-on-light
step, not a fill. The solid fill is 600. Measure the pair before
assigning the step; a step whose white text fails 4.5:1 is never
the fill step.

**Role mapping (Tailwind 50–950 ↔ Radix 1–12).**

| Role | Tailwind | Radix |
|---|---|---|
| Page background | 50 | 1 |
| Component hover | 200 | 4 |
| Fine border | 200 | 6 |
| Border / focus ring | 300 | 7 |
| Solid fill | 600 | 9 |
| Fill hover | 700 | 10 |
| Low-contrast text | 700 | 11 |
| High-contrast text | 900 | 12 |

**Status hues stay away from the brand hue.** A status colour's
OKLCH hue is at least 15° away from the brand hue. Closer than
15° reads as the same colour, and the status stops meaning
anything at a glance.

**Tinted neutrals.** A neutral ramp carries a tint chroma of
0.005–0.02 (measured at L 0.45). Above 0.02 the neutral stops
reading as neutral; below 0.005 the tint is invisible and the
ramp may as well be achromatic.

**Palette audit.** Two colours within OKLab ΔE 0.02 are the same
colour drifting — keep the most-used one, delete the other, and
never take the average of the two (the average is a third colour
nobody chose). Audit before adding a step, not after shipping.

**Dark is not light inverted.** A dark ramp lowers chroma,
widens the dark-end spacing, and re-measures every pair. Never
reverse the light ramp's step order and call it dark. See §4.3
for the per-token derivation.

**One switching mechanism.** A project uses either
`prefers-color-scheme` or the `.dark` class, never both. See §4.3.

#### 4.5.1 Assertions

- [ ] Adjacent ramp steps are ≥ 0.03 apart in OKLCH L (light end
  0.04–0.05, mid-ramp 0.07–0.10).
- [ ] Hue is constant across each ramp; chroma peaks mid-ramp.
- [ ] The brand fill step's white text computes to ≥ 4.5:1.
- [ ] Every status hue is ≥ 15° from the brand hue in OKLCH.
- [ ] No two colours in the palette sit within OKLab ΔE 0.02.
- [ ] Exactly one dark-mode switching mechanism is in use.

---

## 5. Contrast

### 5.1 Table (WCAG 2.2)

| Level | Normal text | Large text | Non-text (UI components, meaningful graphics) |
|---|---|---|---|
| AA (1.4.3 / 1.4.11) — required | **≥ 4.5:1** | **≥ 3:1** | **≥ 3:1** |
| AAA (1.4.6) — target where feasible | **≥ 7:1** | **≥ 4.5:1** | — (no AAA non-text criterion) |

- **Large text** means ≥ 24px regular (18pt), or ≥ 18.66px bold
  (14pt bold, weight ≥ 700). 18px at weight 400 is normal text (4.5:1).
  18px at weight 700 is large text (3:1). 24px at any weight is large
  text (3:1).
- **Non-text** (1.4.11, 3:1): input borders, checkbox ticks, focus
  indicators, standalone icons, chart lines — measured against adjacent
  colours.
- **Placeholder text is not exempt.** It is text people need to read;
  it must meet 4.5:1.
- **Exempt:** logos, disabled controls, purely decorative text.
- **Rounding:** values must not be rounded — 4.49:1 fails 4.5:1.
  2.99:1 fails 3:1.

### 5.2 How to compute the ratio

Contrast ratio = `(L1 + 0.05) / (L2 + 0.05)`, where L1 is the relative
luminance of the lighter colour and L2 is the relative luminance of the
darker colour.

Relative luminance `L = 0.2126R + 0.7152G + 0.0722B`, where R, G, B are
the **linearised** sRGB channel values (0–1), computed from the 8-bit
channel value `c` (0–255) as:

```
c_srgb = c / 255
c_linear = c_srgb / 12.92              if c_srgb <= 0.04045
c_linear = ((c_srgb + 0.055) / 1.055) ^ 2.4   if c_srgb > 0.04045
```

Worked check (do not skip the linearisation step — using raw sRGB values
gives a wrong ratio):

```js
// contrast.mjs — copy into scripts/ or run with node
function linear(c) {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}
function luminance(r, g, b) {
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}
function ratio(rgb1, rgb2) {
  const l1 = luminance(...rgb1);
  const l2 = luminance(...rgb2);
  const [hi, lo] = l1 >= l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}
// Example: #737373 (115,115,115) on #ffffff (255,255,255)
console.log(ratio([115, 115, 115], [255, 255, 255]).toFixed(2)); // 4.74 — passes AA normal text
// Example: #a1a1aa (161,161,170) on #ffffff
console.log(ratio([161, 161, 170], [255, 255, 255]).toFixed(2)); // 2.75 — fails AA
```

For OKLCH tokens, convert the token to sRGB first (use the browser's
`color()` / `oklch()` computed value, or a converter such as the
`culori` package), then apply the formula above. Never assert a ratio
from the OKLCH lightness value alone.

### 5.3 Assertions

- [ ] Every text/background pair on the page has a computed ratio on
  file (in the review note or the `scripts/qa.mjs` report). An asserted
  ratio with no computation fails.
- [ ] Normal text ≥ 4.5:1. Large text ≥ 3:1. Non-text ≥ 3:1.
- [ ] Placeholder text ≥ 4.5:1.
- [ ] Ratios are computed separately for light and dark mode.
- [ ] No ratio is rounded up to pass (4.49:1 is a failure).

---

## 6. Radius, elevation, breakpoints

### 6.1 Radius — one family per project

- **One `--radius` token** (default `0.625rem` / 10px in the starter in
  §8; allowed values: `0.375rem` (6px), `0.5rem` (8px), `0.625rem`
  (10px)). The whole scale derives from it:
  - `--radius-sm: calc(var(--radius) - 4px)` (6px at default)
  - `--radius-md: calc(var(--radius) - 2px)` (8px at default)
  - `--radius-lg: var(--radius)` (10px at default)
  - `--radius-xl: calc(var(--radius) + 4px)` (14px at default)
- **Assignment by role** (values derive from the formula above; at the
  10px default they are 6 / 8 / 10 / 14px — write the class, never the
  pixel value): badges, tags, inline code `rounded-sm`; buttons,
  inputs, cards `rounded-md`; modals and larger panels `rounded-lg`;
  `rounded-xl` only where a modal or hero surface needs the extra step;
  `rounded-full` (9999px) for labels only, avatars, and
  icon-only circular buttons — never for buttons (see S05).
- **Maximum 3 radius values per page** from the derived scale
  (excluding `rounded-full` for labels/avatars). The assignment roles
  are the budget: `rounded-sm` + `rounded-md` + `rounded-lg` passes;
  adding `rounded-xl` on top of all three, or reaching for
  `rounded-2xl`, fails.
- Never write a radius in pixels outside the token (`rounded-[7px]` is
  rejected; use the token).

### 6.2 Elevation — 3 levels maximum per page

| Level | Tailwind class | Exact shadow value | Use |
|---|---|---|---|
| Resting | (no class) | `none` | Cards, panels, sections |
| Small | `shadow-sm` | `0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px 0px oklch(0 0 0 / 0.04)` | Raised on hover, small floating elements |
| Medium | `shadow-md` | `0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)` | Cards on hover (links only) |
| Large | `shadow-lg` | `0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)` | Overlays only: popover, dialog, menu, toast |

Rules:

- Resting cards have no shadow class (see S12; the frosted glass card
  is the one exception, S24). A shadow on a resting card fails.
- One hover signal per card: a link card either raises its shadow
  (`hover:shadow-md`) or changes background (`hover:bg-muted`), never
  both, never with scale (S13).
- `shadow-xl` and `shadow-2xl` are not used. If an overlay needs more
  depth than `shadow-lg`, the overlay is too large — split it.
- Borders, not shadows, are the skeleton on dense product UI: a card is
  `border border-border bg-card`, not a shadow.
- Maximum 3 elevation levels per page, counting `none` as one level.
  That is at most 2 non-none shadow classes per page: `none` + `sm` +
  `lg` passes; `none` + `sm` + `md` + `lg` fails.

### 6.3 Breakpoints (fixed numbers, not choices)

| Name | Min-width | Tailwind prefix | Use |
|---|---|---|---|
| `sm` | 640px | `sm:` | 2-column grids start |
| `md` | 768px | `md:` | Sidebar, 2-column hero |
| `lg` | 1024px | `lg:` | 3-column grids, page padding 64px |
| `xl` | 1280px | `xl:` | Max-width containers |
| `2xl` | 1536px | `2xl:` | Wide display only |

- Do not redefine breakpoints. Do not add a custom breakpoint without a
  recorded reason and a token in the token file.
- `scripts/qa.mjs` screenshots at 1440 / 1024 / 768 / 390 px (D9). A layout
  that breaks at any of those widths fails, even if it passes at 1440 px.
- At 390 px, no horizontal scroll is allowed. `overflow-x: hidden` on
  `<body>` to hide a broken layout is a failure — fix the layout.

### 6.4 Assertions

- [ ] `tokens.css` defines exactly one `--radius` and derives the rest.
- [ ] At most 3 radius values per page (excluding `rounded-full` for
  labels/avatars).
- [ ] At most 2 non-none shadow classes per page; no `shadow-xl` /
  `shadow-2xl`; no shadow on a resting card.
- [ ] No custom breakpoint without a recorded reason.
- [ ] No horizontal scroll at 390 px.

---

## 7. Motion tokens

Motion is the only motion library in examples: `motion/react`
(`npm install motion`). Named spring presets are tokens, not inline
objects. Import from `motion/react`, never from `framer-motion` in new
code.

### 7.1 Named spring presets (exact values — DECISIONS.md D5)

| Preset | `stiffness` | `damping` | `mass` (default 1, do not change) | Use |
|---|---|---|---|---|
| `snappy` | 400 | 30 | 1 | Buttons, toggles |
| `bouncy` | 300 | 12 | 1 | Notifications |
| `smooth` | 200 | 20 | 1 | Dialogs, drawers |
| `gentle` | 120 | 14 | 1 | Backgrounds, subtle shifts |

Define them once, import them everywhere:

```ts
// lib/motion.ts
import type { Transition } from "motion/react";

export const springs = {
  snappy: { type: "spring", stiffness: 400, damping: 30 } as const satisfies Transition,
  bouncy: { type: "spring", stiffness: 300, damping: 12 } as const satisfies Transition,
  smooth: { type: "spring", stiffness: 200, damping: 20 } as const satisfies Transition,
  gentle: { type: "spring", stiffness: 120, damping: 14 } as const satisfies Transition,
} as const;

export type SpringPreset = keyof typeof springs;
```

- A `transition` object with inline `stiffness`/`damping` numbers in a
  component is a failure. Use the named preset.
- Springs are for movement (`x`, `y`, `scale`, layout). Tweens are for
  visual properties (`opacity`, colour, filter) and whenever duration
  must be exact: `transition={{ type: "tween", duration: 0.2, ease: "easeOut" }}`.
- Per-property transitions are allowed when one duration would be wrong
  for both axes: `transition={{ x: springs.snappy, opacity: { duration: 0.2 } }}`.

### 7.2 Budgets (hard numbers — checked at the gate, self-check Check 6)

- **At most 1 orchestrated entrance per viewport.** One parent owns the
  entrance; children inherit it through variants. A second entrance on
  the same viewport fails.
- **Stagger:** `0.06s` between children (`staggerChildren: 0.06` in
  legacy types; current API: `stagger(0.06, { startDelay: 0.1 })`).
  First-child delay 0.1–0.15s. **Total stagger ≤ 0.5s** — the whole
  sequence must land within 0.5s of its start. A list of 12 items at
  0.06s stagger takes 0.66s and fails; cap the list at 8 animated items
  or reduce the stagger.
- **Durations:** micro-interactions **0.2–0.5s**. No duration above 0.5s
  for feedback motion. Entrances are `opacity 0 → 1, y 8–24 → 0` over
  0.2–0.5s. Exits are faster than entrances: 0.15–0.2s.
- **Properties:** transform and opacity only. Never animate `width`,
  `height`, `top`, `left`, `margin`, or `padding` — those force layout.
- **Effect budget:** at most 1 hero effect per page; 0 on data-dense
  screens (D6). A canvas/WebGL hero has a still twin (a static image or
  solid surface shown when motion is reduced or the canvas fails).
- **Reduced motion (mandatory):** `<MotionConfig reducedMotion="user">`
  at the root. Every looping or canvas effect has a reduced-motion branch
  that settles to its final state. Per-component:
  `const shouldReduceMotion = useReducedMotion(); const y =
  shouldReduceMotion ? 0 : 24;` — keep opacity fades, zero out
  translation and scale, disable loops and parallax. Plain-CSS floor:
  `@media (prefers-reduced-motion: reduce) { * { animation-duration:
  0.01ms !important; transition-duration: 0.01ms !important; } }`.
  No auto-playing animation runs longer than 5s without a pause control
  (WCAG 2.2 criteria 2.2.2 and 2.3.3).
- **Scroll reveals:** `viewport={{ once: true, margin: "-10%" }}` so a
  reveal fires once and never replays on scroll-up.

```tsx
// lib/motion.ts — orchestration (parent owns timing)
import { stagger } from "motion/react";
import type { Variants } from "motion/react";

export const listVariants: Variants = {
  hidden: {},
  show: { transition: { delayChildren: stagger(0.06, { startDelay: 0.1 }) } },
};

export const itemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 200, damping: 20 } },
};
```

```tsx
// App root — reduced motion, mandatory
import { MotionConfig } from "motion/react";

export function App({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
```

### 7.3 Assertions

- [ ] `MotionConfig reducedMotion="user"` exists at the root.
- [ ] Every `transition` uses a named preset from `lib/motion.ts` or a
  tween with an explicit `duration` in 0.2–0.5s. No inline
  `stiffness`/`damping` in components.
- [ ] Total stagger per viewport ≤ 0.5s. No duration > 0.5s for feedback
  motion. No exit slower than its entrance.
- [ ] No animation on `width`, `height`, `top`, `left`, `margin`, or
  `padding`.
- [ ] Every looping/canvas effect has a reduced-motion branch settling to
  its final state. No auto-playing animation over 5s without a pause
  control.
- [ ] At most 1 orchestrated entrance per viewport; at most 1 hero
  effect per page; 0 on data-dense screens.

---

## 8. Complete `tokens.css` starter (Tailwind v4, copy-pasteable)

This file implements the whole spec for a Tailwind v4 project using
colour system (b) — shadcn semantic pairs. For system (a), replace §4.2's
token block with the Radix 12-step variables and keep every other section
unchanged. For Tailwind v3, use the §1.2 branch instead — do not mix the
two.

Save as `app/globals.css` (Next.js) or `src/index.css` (Vite). It compiles
as-is in a Tailwind v4 project.

```css
/* Tailwind v4 — OKLCH + @theme inline. Detected from package.json tailwindcss@4.x. */
/* Colour system: (b) shadcn semantic pairs. */
/* Type ramp: 12/14/16/18/22/28/36/48/64px. Spacing base: --spacing 0.25rem. Radius: --radius 0.625rem. */
@import "tailwindcss";

@custom-variant dark (&:is(.dark *));

@theme {
  --spacing: 0.25rem;
}

:root {
  --radius: 0.625rem;

  /* Type — 2 families + 1 mono, each with a role */
  --font-display: "Fraunces", Georgia, serif; /* headings >= 28px */
  --font-sans: "Inter", system-ui, sans-serif; /* body 12-18px */
  --font-mono: "IBM Plex Mono", ui-monospace, monospace; /* code / data */

  /* Colour — semantic pairs, light */
  --background: oklch(1 0 0);
  --foreground: oklch(0.145 0 0);
  --card: oklch(1 0 0);
  --card-foreground: oklch(0.145 0 0);
  --popover: oklch(1 0 0);
  --popover-foreground: oklch(0.145 0 0);
  --primary: oklch(0.205 0 0);
  --primary-foreground: oklch(0.985 0 0);
  --secondary: oklch(0.967 0.001 286.375);
  --secondary-foreground: oklch(0.205 0 0);
  --muted: oklch(0.967 0.001 286.375);
  --muted-foreground: oklch(0.556 0 0);
  --accent: oklch(0.967 0.001 286.375);
  --accent-foreground: oklch(0.205 0 0);
  --destructive: oklch(0.577 0.245 27.325);
  --destructive-foreground: oklch(0.985 0 0);
  --border: oklch(0.922 0 0);
  --input: oklch(0.922 0 0);
  --ring: oklch(0.708 0 0);
  --chart-1: oklch(0.646 0.222 41.116);
  --chart-2: oklch(0.6 0.118 184.704);
  --chart-3: oklch(0.398 0.07 227.392);
  --chart-4: oklch(0.828 0.189 84.429);
  --chart-5: oklch(0.769 0.188 70.08);
}

.dark {
  --background: oklch(0.145 0 0);
  --foreground: oklch(0.985 0 0);
  --card: oklch(0.205 0 0);
  --card-foreground: oklch(0.985 0 0);
  --popover: oklch(0.205 0 0);
  --popover-foreground: oklch(0.985 0 0);
  --primary: oklch(0.922 0 0);
  --primary-foreground: oklch(0.205 0 0);
  --secondary: oklch(0.269 0 0);
  --secondary-foreground: oklch(0.985 0 0);
  --muted: oklch(0.269 0 0);
  --muted-foreground: oklch(0.708 0 0);
  --accent: oklch(0.269 0 0);
  --accent-foreground: oklch(0.985 0 0);
  --destructive: oklch(0.704 0.191 22.216);
  --destructive-foreground: oklch(0.985 0 0);
  --border: oklch(1 0 0 / 10%);
  --input: oklch(1 0 0 / 15%);
  --ring: oklch(0.556 0 0);
  --chart-1: oklch(0.488 0.243 264.376);
  --chart-2: oklch(0.696 0.17 162.48);
  --chart-3: oklch(0.769 0.188 70.08);
  --chart-4: oklch(0.627 0.265 303.9);
  --chart-5: oklch(0.645 0.246 16.439);
}

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-destructive-foreground: var(--destructive-foreground);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --color-chart-1: var(--chart-1);
  --color-chart-2: var(--chart-2);
  --color-chart-3: var(--chart-3);
  --color-chart-4: var(--chart-4);
  --color-chart-5: var(--chart-5);

  --font-display: var(--font-display);
  --font-sans: var(--font-sans);
  --font-mono: var(--font-mono);

  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) + 4px);

  --shadow-sm: 0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px 0px oklch(0 0 0 / 0.04);
  --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
  --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);
}

@layer base {
  * {
    border-color: var(--border);
  }
  body {
    background-color: var(--background);
    color: var(--foreground);
    font-family: var(--font-sans);
    font-size: 1rem;
    line-height: 1.5rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

### 8.1 How to verify the starter

```bash
# 1. Version: the file's first line names v4 and the detection source.
head -1 app/globals.css
# 2. No HSL wrapper in a v4 project:
grep -rn 'hsl(var(' app/ src/ | wc -l  # must be 0
# 3. Every token used in components exists in this file:
grep -rhoE '(bg|text|border|ring)-[a-z-]+' src/components/ | sort -u
# 4. Build:
npm run build
# 5. Contrast: compute every text/background pair with the §5.2 script, light and dark.
```

---

## 9. Chart aesthetics & number formatting

Normative. This section is the canonical spec for charts and rendered
numbers; `skills/saas-dashboard/SKILL.md` ("Charts & numbers") applies
it to consoles and `rules/anti-slop.md` S21 covers the bar-axis case.
Do not restate this section in full anywhere else — other files cite
it as "design-tokens §9". Pick a visual preset first
(`rules/aesthetic-presets.md`): the preset fixes which `--chart-*`
colour is the main series and which surfaces the chart sits on.

### 9.1 Chart type follows the data shape

- **A time series shown as the page's main chart is a line chart or
  an area chart by default.** Line: stroke 1.5–2 px (`strokeWidth`
  1.5–2), one series colour, points only where a value is labelled.
  Area: the same line plus a fill of the same hue at ≤ 12% opacity.
  Gridlines are 1 px `--border`; axis labels are 12 px
  `--muted-foreground`; every series is labelled in the chart or in
  its caption — a legend with no labels is not a label.
- **A thick, saturated bar chart is not the main chart for trend
  data.** Bars whose width is more than half their slot, in a
  saturated series colour, read as a form, not as a trend — that is
  the Podmetrics failure (a row of thick blue bars over 14 days).
  A bar/column chart as the main chart fails this section when the
  data is a time series.
- **Bars are for categorical or discrete comparisons.** At most ~8
  categories per bar chart; one series colour; bar width ≤ 50% of
  its slot; value axis starts at 0 (S21); every bar carries its
  exact value as text. The allowed auxiliary form is the
  proportional bar list: a definition list (`<dl>`) whose rows carry
  a thin proportional bar plus the value in text — a distribution,
  not a main chart.
- **Multi-chart combinations are allowed and expected on dense
  screens:** one main chart (line/area) plus one auxiliary
  distribution (proportional bar list or a small categorical bar
  chart) plus computed prose. The auxiliary element must show a
  different cut of the data (distribution, share, ranking) — a
  second chart repeating the main chart's series is decoration.
- **At most 3 series per chart.** Each series has a distinct
  `--chart-*` colour and a text label. A 4th series means the chart
  is two charts — split it.

### 9.2 Chart palette — series colours are data encoding, not a second accent

- Series colours come only from `--chart-1`…`--chart-5` (§4.2,
  §8). They are data encoding; they do not count as the page's one
  brand accent (`--primary`), and they never replace it on buttons
  or links.
- **A series colour used as a line or marker must compute to ≥ 3:1
  against the chart background** (§5 non-text). Computed with the
  §5.2 method:

  | Token | Light (on white) | Dark (on `oklch(0.145 0 0)`) |
  |---|---|---|
  | `--chart-1` | 3.59:1 — passes as a line | 2.90:1 — **fails as a line** |
  | `--chart-2` | 3.66:1 — passes as a line | 8.03:1 — passes as a line |
  | `--chart-3` | 9.12:1 — passes as a line | 9.23:1 — passes as a line |
  | `--chart-4` | 1.72:1 — **fails as a line** | 4.81:1 — passes as a line |
  | `--chart-5` | 2.15:1 — **fails as a line** | 5.27:1 — passes as a line |

- A colour that fails as a line is **fill-only**: it may fill an
  area under a passing line, or fill a bar whose value is printed
  in text next to it — it may never be a 1–2 px line, a marker, or
  the only encoding of a series. If the main series colour fails,
  pick a passing one; do not darken it by hand — pick another
  `--chart-*` token.
- No saturated multi-colour "rainbow" chart. No gradient fill on a
  chart series (S01 applies to chart fills too — a gradient area
  fill is a gradient wash at chart scale). Area fills are a flat
  colour at ≤ 12% opacity.

### 9.3 Every KPI carries trend context

A KPI is a value **plus** one of the following — a bare number with
a label is a failure:

- a delta against a named period: `+12.4% vs prior 14 days`,
  `−$214.00 vs November` — sign, value, and period, all three; a
  bare `+12.4%` with no baseline is not a delta; or
- a sparkline: a miniature line chart of the same series (same
  `--chart-*` colour, no axes, no labels), 32–64 px wide, next to
  the value; or
- one sentence of context in `text-sm text-muted-foreground`
  ("The five episodes above account for 87% of all plays").

Deltas are text + direction, never colour alone: an increase is
`↑ +12.4%` in words, not a green number with no sign. A delta whose
baseline is not on the page names its baseline in the same line.

### 9.4 Number formatting — one formatter, no hand-built strings

- **Integers:** `new Intl.NumberFormat("en-US").format(n)` —
  `224070` renders as `224,070`, never `224070`.
- **Currency:** `new Intl.NumberFormat("en-US", { style: "currency",
  currency: "USD" }).format(amount)` — `1907` renders as
  `$1,907.00`, never `$1907.00`. Define it once in the data module
  (as `formatUsd` in `examples/saas-console/src/data.ts`) and use
  it everywhere; do not repeat the constructor at each call site.
- **Banned:** hand-concatenated money — `` `$${(cents / 100).toFixed(2)}` ``
  drops the thousands separator (`$1907.00`); `toFixed(2)` on its
  own is not a currency format. Grep:

```bash
grep -rnE '\$\$\{|toFixed\(2\)' src/ --include='*.tsx' --include='*.ts'
# Every match must be inside the single shared formatter. A match at a call site is a failure.
grep -rnE 'Intl\.NumberFormat' src/ --include='*.ts' --include='*.tsx'
# Must be >= 1: the shared formatter exists. Zero matches is a failure on any page that renders a number.
```

- **Percentages:** one decimal at most (`12.4%`, not `12.38%`),
  with the baseline named in the same line (§9.3). **Ratios and
  counts:** tabular figures (`tabular-nums`) in tables, right
  aligned. **Dates:** one fixed format per table.
- A number rendered in the UI is formatted at the render site from
  the raw value — never stored pre-formatted in the data model. A
  formatted string in the data file is a failure: formatting is a
  rendering decision, and the same value is rendered in a table, a
  chart label, and an `aria-label` in three different forms.

### 9.5 Honesty rules for dumbbell and slopegraph charts

Normative. These two comparison charts lie most easily, so their
geometry is specified exactly. Full spec and worked examples:
`patterns/diagrams.md` §7–§8.

- **Dumbbell (before/after on one shared scale).** Both dots share
  one scale, one unit, one origin (domain 0–6 days in the example).
  Dots r=6; the connector is ink at 0.55 opacity (≥ 3:1 against the
  chart background). The smallest inter-dot gap is ≥ 16px — and the
  gap is never widened by moving a data point. A row missing an
  endpoint is dropped, never imputed. Value ranges are enumerated:
  all-zero takes floor 0, ceil 1 (never divide by zero); a single
  non-zero value, a zero-to-non-zero range, and a normal range each
  have their own floor/ceil rule in `patterns/diagrams.md` §7.
  Value labels sit outside the dots (before-value left of the
  before dot, after-value right of the after dot) in foreground /
  muted — never in a series colour that fails 4.5:1 as text.
- **Slopegraph (change between exactly two states).** Both axes
  share one domain, one unit, and one origin; a slopegraph's
  parent include-zero rule does not bind here, because moving the
  origin leaves every slope unchanged when both axes move together.
  4–10 series; rows ordered by the first state's value. Focus is
  carried by stroke weight — focal 2.4px against 1.2px for the rest
  — never by colour alone; the non-focal series use an ink opacity
  ramp ordered by the first value (floor 0.53, ≥ 3:1). Labels stay
  ink (names) and muted (values) on every series including the
  focal one. The straight line is a connector, not a trajectory:
  the figure description states it says nothing about the path
  between the two states.
- **Waterfall (a start total bridged to an end total).** Totals
  anchor to the domain floor; bridges float and span exactly the
  running total before and after; carry lines transport the running
  total across each gap at its own level, in the dumbbell's
  connector weight. Sign is encoded by fill weight, not hue:
  increases take the default tint, decreases are hollow, totals
  are the heaviest marks; one focal bridge at most. Deltas print
  with an explicit sign; totals print unsigned. The walk reconciles
  exactly and the equation is printed under the figure. A zero
  bridge is dropped and stated in prose, never drawn. Units: the
  scale's unit is stated next to the scale, and every value is
  converted to it before scaling — cents passed to a dollars scale
  put every bar ~100x off the plot (found in `examples/diagrams`
  by reading the screenshot against the DOM attributes).

### 9.6 Assertions

- [ ] The main trend chart is a line/area chart; no thick saturated
  bar chart is the main chart for trend data (§9.1).
- [ ] Bars appear only for categorical/discrete comparisons, ≤ ~8
  categories, bar ≤ 50% of slot, 0-based axis (S21), every bar
  value-labelled (§9.1).
- [ ] Every chart series colour used as a line/marker computes to
  ≥ 3:1 against its background; fill-only colours are never lines
  (§9.2).
- [ ] At most 3 series per chart, each labelled; auxiliary charts
  show a different cut of the data (§9.1).
- [ ] Every KPI has trend context: a named-period delta, a
  sparkline, or one sentence (§9.3).
- [ ] Every rendered number goes through the shared
  `Intl.NumberFormat` formatter; currency renders as `$1,907.00`
  (§9.4); 0 hand-built money strings at call sites.

---

## Checklist (run before handover)

- [ ] §1: version detected, recorded, and the two conventions never mix.
- [ ] §2: type ramp is 12/14/16/18/22/28/36/48/64 with paired line-heights
  and tracking; ≤ 3 sizes per screen; ≤ 2 families + 1 mono; weights
  400/500/600 only (700 for the single hero heading); rendering rules
  (§2.3): unitless line-heights, tracking in em, no `text-wrap: balance`
  on paragraphs, inputs 16px on mobile.
- [ ] §3: spacing is `--spacing: 0.25rem` with allowed steps only;
  arbitrary values ≤ 3 per page, each with a justification comment.
- [ ] §4: one colour system, recorded; no hard-coded hex/RGB/palette
  class in components; dark-mode values differ and are recomputed;
  ramps built per §4.5 (step spacing, pinned brand fill, ΔE audit);
  dark derived per token per §4.3.
- [ ] §5: every text/background pair has a computed ratio; normal ≥ 4.5:1,
  large ≥ 3:1, non-text ≥ 3:1; no rounded-up pass.
- [ ] §6: one `--radius`; ≤ 3 radius values per page; ≤ 2 non-none
  shadow classes per page; no `shadow-xl`/`shadow-2xl`; breakpoints
  640/768/1024/1280/1536 unchanged.
- [ ] §7: 4 named spring presets with exact stiffness/damping; stagger
  0.06s, total ≤ 0.5s; durations 0.2–0.5s; transform/opacity only;
  `MotionConfig reducedMotion="user"` at the root; reduced-motion branch
  on every looping/canvas effect.
- [ ] §8: the starter compiles (`npm run build` green) and every token
  used in components exists in it.
- [ ] §9: main trend chart is line/area; chart line colours compute to
  ≥ 3:1; every KPI has trend context; every number uses the shared
  `Intl.NumberFormat` formatter (currency `$1,907.00`); dumbbell /
  slopegraph / waterfall follow §9.5 (shared scales, focal by weight,
  waterfall reconciles with the equation printed).
