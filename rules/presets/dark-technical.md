# Preset — Dark Technical

One of the seven presets. Choose with `rules/aesthetic-presets.md` (the index: P0, category map, recording rules); read only the preset you pick.

**One-line positioning:** a dark, precise, mono-forward console for
developers — near-black surfaces, 1 px hairlines, code and data in
mono, and exactly one cool, restrained data colour.

**Applies to:** developer tools, CLI / API products, docs, and any
dark-first console or code surface. Skills:
`skills/saas-dashboard/SKILL.md` (console) or
`skills/landing-page/SKILL.md` (dark developer landing page).

### Surface hierarchy (canvas / surface / subtle border)

Dark values from the §8 starter dark column; separation comes from
lightness steps plus 1 px hairlines, never from shadows or glows:

| Step | Token | Value (dark) | Job |
|---|---|---|---|
| Canvas | `--background` | `oklch(0.145 0 0)` | Page background — near-black, not pure black |
| Surface | `--card` | `oklch(0.205 0 0)` | Cards, panels, code blocks — one lightness step above canvas |
| Subtle fill | `--muted` | `oklch(0.269 0 0)` | Hover fills, inset blocks, secondary strips |
| Border | `--border` | `oklch(1 0 0 / 10%)` | 1 px hairline; on dark, a border is a faint light line, not a dark line |

**Ground coverage (background tokens).** This preset is already a
dark page: the main ground is the dark ground (lightness ≤ 0.05,
near-black canvas, `--background`); the alt ground is one step
lighter than the canvas (`--card` / `--muted`, +3% L per level —
see design-tokens §4.3 derivation table); a light ground
(lightness 0.80–0.97) appears in at most one bright closing band
on an otherwise dark page. A brand band (one section in the
brand's own colour, lightness 0.03–0.60, saturation ≥ 0.25) may
appear once, in the second half; every word on it takes the
colour that computes to 7:1, and the primary button is inverted.
Grounds change in big blocks at the section edge: never on a
wrapper, no band inside a section, no inset coloured box standing
in for a ground.

**Hierarchy tiers (the first-impression rule).** One lightness
step (≈1.07–1.14:1, the measured adjacent-step range of
production dark scales) separates a resting card, with its
hairline. A structural region — sidebar, top bar, inspector —
takes a two-step jump or a controlled accent tint
(≈1.15–1.30:1 against the content ground); an overlay takes a
further step plus border and shadow. Full tier table, accent
roles and text targets: `rules/design-tokens.md` §4.3. The
failure this prevents: a uniformly mid-dark console whose
sidebar, cards and content differ by ~1.1:1 each — technically
layered, visually flat, and beaten at first glance by any page
with one dark structural region and one saturated signal. On
this preset the sidebar is the structural region: darker than
the content ground or accent-tinted, with full saturation
reserved for the selected item and the primary action
(saturated solid ≤ 1–3% of the viewport).

### Colour tension

- **Dark neutrals ~90% of the page.** `--foreground`
  `oklch(0.985 0 0)` on `--background` computes to 18.96:1;
  `--muted-foreground` `oklch(0.708 0 0)` on `--background`
  computes to 7.63:1 with the §5.2 method (6.91:1 on `--card`).
  (An earlier draft of S10 stated 5.02:1 for this pair; corrected
  2026-12-04 after recomputation — the pair passes AA under either
  figure.)
- **One accent, inverted.** `--primary` `oklch(0.922 0 0)`
  (near-white) with `--primary-foreground` `oklch(0.205 0 0)`,
  14.22:1. On dark, the primary action is a light button, not a
  bright colour — the page's brightest element is the action, and
  it is neutral.
- **One cool data colour, restrained.** Chart and code emphasis
  use `--chart-2` (dark) `oklch(0.696 0.17 162.48)` — 8.03:1 on
  `--background` as a line. Secondary series, if needed, use
  `--chart-3` (dark) `oklch(0.769 0.188 70.08)` (9.23:1),
  `--chart-4` (dark) `oklch(0.627 0.265 303.9)` (4.81:1), or
  `--chart-5` (dark) `oklch(0.645 0.246 16.439)` (5.27:1).
  **Do not use `--chart-1` (dark) `oklch(0.488 0.243 264.376)` as
  a line or marker: it computes to 2.90:1 on `--background` and
  fails the 3:1 non-text floor** — see
  `rules/design-tokens.md` §9.2.
- **No glow, no gradient, no neon.** S01 and S18 apply in dark
  mode too. A blurred colour blob behind dark text is still a
  blob; a saturated neon accent is still a second accent.

### Type contrast

Sans for structure, mono for content — the mono is the voice:

| Role | Size / weight | Token |
|---|---|---|
| Page title | 20 px / 600 | `text-[20px]` on a console (same off-ramp note as Precision SaaS: count it against the §3 arbitrary-value budget, or use 22 px) or 36–48 px / 600 display on a landing page |
| Section title | 14 px / 600 | `text-sm font-semibold` |
| Body | 14 px / 400 | `text-sm` |
| Code / data / labels | 12–14 px / 400 mono | `--font-mono` — commands, IDs, keys, values, status labels |
| Micro label | 12 px / 500 | `text-xs font-medium` |

`--font-display` is the same system sans as `--font-sans` on a
console (hierarchy from weight, per `skills/saas-dashboard`);
on a developer landing page it may be a distinct display family,
recorded with its role. At most 3 sizes per screen (12 / 14 /
20 px on a console).

### Material detail

- **Hairlines and grids.** 1 px `--border` rules, table row
  separators, and definition-list rows are the structure. Code
  blocks are `--card` surfaces with a 1 px border and a mono
  font — never a glowing frame, never a gradient border.
- **Radius:** `--radius: 0.375rem` (6 px family). Buttons,
  inputs, cards `rounded-md`; pills only for status labels.
- **Elevation:** resting surfaces have no shadow. Overlays only
  (`shadow-lg`).
- **Whitespace:** console density (page `p-4`, section `gap-6`)
  or, on a landing page, the Editorial Warm rhythm with dark surfaces. Dark
  does not mean empty: a dark page with one line of text and a
  large black field is P0 in dark mode.
- **Motion:** 0 hero effects on a console; at most 1 on a landing
  page, with a reduced-motion branch.

### Minimum landing checklist

- [ ] `tokens.css` carries the table above, with the preset named
  in a header comment
  (`/* Preset: Dark Technical — rules/presets/dark-technical.md. */`)
  and light-mode values defined too if the project ships a light
  theme (`rules/design-tokens.md` §4.3 — dark values must differ
  from light values, and dark contrast is computed separately).
- [ ] Every text/background pair recomputed for dark mode; muted
  text ≥ 4.5:1, chart lines ≥ 3:1 (dark `--chart-1` excluded as a
  line — see above).
- [ ] Mono used for code, data, and labels; no decorative colour
  that means neither action nor status nor data.
- [ ] No gradient wash, glow orb, or blurred blob (S01, S18) in
  either theme.

### Anti-pattern (what this preset must not become)

A dark page that is only dark: near-black background, grey text,
one neon-blue button, and nothing else. Darkness is not a design
system — without the mono-forward type, the hairline structure,
and the restrained data colour, it is P0 with the lights off.
