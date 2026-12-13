# Aesthetic presets — the additive system

Normative for choice, descriptive for values. The bans in
`rules/anti-slop.md` (S01–S31) say what a page must not be; this file
says what a page must be. A page that passes every ban and picks no
preset still fails: it degrades to the same bare white page with a blue
button as every other page that only passed the bans. Pick exactly one
preset per page, before writing the token file, and record the choice
in the plan and in the token file header.

How presets relate to the token system (`rules/design-tokens.md` §4):

- A preset does **not** invent new token names. Every value below is an
  assignment to an existing token (`--background`, `--card`,
  `--muted`, `--muted-foreground`, `--primary`,
  `--primary-foreground`, `--border`, `--chart-1`…`--chart-5`,
  `--font-display`, `--font-sans`, `--font-mono`, `--radius`) in
  colour system (b), shadcn semantic pairs. Adopting a preset means
  writing these values into the project's `tokens.css`; the token
  names stay the same, their values change.
- Where a value is marked "proven", it is copied from a shipped
  frontcraft treatment app that passed the self-check with that value
  (podcast dashboard for Precision SaaS, coffee landing for Editorial
  Warm). Other values are the `rules/design-tokens.md` §8 starter
  values. Any value adopted from this file must still be recomputed
  for contrast under `rules/design-tokens.md` §5 — the ratios quoted
  here were computed with the §5.2 method (OKLCH → sRGB, then WCAG
  2.2 relative luminance) and are stated so a reviewer can reproduce
  them, not so a project can skip computing its own.
- A preset never overrides a ban. A dark preset does not license a
  gradient wash (S01), a warm preset does not license a fabricated
  testimonial (S20), and no preset licenses a crude SVG doodle as a
  Hero (S22).

---

## P0 — The total ban: no single "white + blue button" template

**Rule:** no two pages of different categories may ship the same
canvas, the same primary, the same radius, and the same type
treatment. Concretely, a page fails P0 when all four hold at once:

1. `--background` is plain white (`oklch(1 0 0)`) with no second
   surface step in use;
2. `--primary` is a saturated blue used for the only visual accent on
   the page;
3. every section is a flat white field with no border, rule, or
   surface change between sections;
4. headings and body share one family, one weight step, and no
   tracking change at display sizes.

**Why:** P0 is the failure the bans alone produce. Each ban removes
one cheap device; applied without a preset, the removals converge on
the same residue — white background, black text, one blue button —
and two products in unrelated categories become indistinguishable.
The preset is what makes the page a specific product's page.

**Category → preset map (default; a brief may override it with a
recorded reason):**

| Category | Preset | Why this one |
|---|---|---|
| SaaS console, dashboard, settings, admin, data product | §1 Precision SaaS | Density, borders as structure, 14 px product type |
| Brand / consumer landing page, editorial / magazine page, food & drink, lifestyle | §2 Editorial Warm | Display serif, warm surfaces, spec tables, photography |
| Developer tool, CLI / API product, docs, code-first console (dark) | §3 Dark Technical | Dark surfaces, mono-forward type, restrained data colour |

A page whose category is not in the table picks the nearest row and
records why. A page that picks no row fails P0.

---

## §1 — Precision SaaS

**One-line positioning:** a dense, neutral, border-structured console
for a product people use daily — GitHub Primer density, 14 px product
type, colour that means action or status and nothing else.

**Applies to:** SaaS dashboards, consoles, settings pages, admin
screens, data products. Skill: `skills/saas-dashboard/SKILL.md`.

### Surface hierarchy (canvas / surface / subtle border)

Three steps, all near-neutral; separation comes from 1 px borders,
not from fill changes or shadows:

| Step | Token | Value (light) | Job |
|---|---|---|---|
| Canvas | `--background` | `oklch(1 0 0)` | Page background |
| Surface | `--card` | `oklch(1 0 0)` | Cards and panels — same value as canvas; the 1 px `--border` is what makes a card a card |
| Subtle fill | `--muted` | `oklch(0.967 0.001 286.375)` | Secondary strips (stat strip, hover fill, inset blocks); used sparingly, never as a page wash |
| Border | `--border` | `oklch(0.922 0 0)` | The skeleton: every region separated by a 1 px border (S12 — resting cards have no shadow) |

Dark mode (only if the product ships one): `--background`
`oklch(0.145 0 0)`, `--card` `oklch(0.205 0 0)`, `--muted`
`oklch(0.269 0 0)`, `--border` `oklch(1 0 0 / 10%)` — the §8
starter dark values.

**Ground coverage (background tokens).** The page uses three
grounds, in the same order at 390 px: `--background` as the main
ground (lightness 0.80–0.97, or white), covering ≥ 55% of the
page's height (≥ 60% on software and product pages); `--muted`
as the alt ground, the same hue within 20°, 0.06–0.15 darker and
never under 0.70 — panels, tiles, cards, and at most one full
band; a dark ground at lightness ≤ 0.05 (near-black, never
charcoal, never violet) for at most one dark body section, one
screen tall, at the page's middle or later, never right under the
hero — the footer may be dark. A brand band (one section in the
brand's own colour, lightness 0.03–0.60, saturation ≥ 0.25) may
replace the dark band once, in the second half; every word on it
takes the colour that computes to 7:1, and the primary button is
inverted. Grounds change in big blocks at the section edge: never
on a wrapper, no band inside a section, no inset coloured box
standing in for a ground.

### Colour tension

- **Neutral ~90% of the page.** `--foreground` `oklch(0.145 0 0)`
  on `--background` computes to 19.79:1; `--muted-foreground`
  `oklch(0.52 0 0)` (proven: podcast treatment) computes to 5.51:1
  on white and 5.01:1 on `--muted` — both ≥ 4.5:1.
- **One accent, used only where it means action.** `--primary` is
  blue `oklch(0.45 0.15 262)` (proven: podcast treatment, #224fa7),
  7.63:1 on white as link text; `--primary-foreground`
  `oklch(0.985 0 0)` on `--primary` is 7.31:1. Blue appears only on
  links and primary actions, and as the main chart series — never as
  a background wash, never as decoration.
- **Status colours only for status.** Green / red / yellow come from
  the token system and appear only on status badges and status
  columns, always as text + colour, never colour alone. No second
  brand accent: the page has one accent (`--primary`) and status
  colours; anything else is grey.
- **Charts:** main series `--chart-2` `oklch(0.6 0.118 184.704)`
  (3.66:1 on white, passes the 3:1 non-text floor) as a line/area
  chart — see `rules/design-tokens.md` §9. A saturated multi-colour
  chart is a different design system.

### Type contrast

Hierarchy from weight and colour, not size. One family (system
sans) for display and body, plus one mono for code and data:

| Role | Size / weight | Token |
|---|---|---|
| Page title | 20 px / 600 | `text-[20px] leading-[28px]` — the console title size in `skills/saas-dashboard/SKILL.md`. Note: 20 px is off the `rules/design-tokens.md` §2 ramp (step 5 is 22 px); count it against the §3 arbitrary-value budget with a justification comment, or use 22 px. |
| Section title | 14 px / 600 | `text-sm font-semibold` |
| Body / table | 14 px / 400 | `text-sm` |
| Micro label / timestamp | 12 px / 500 | `text-xs font-medium` |
| Data / code | 14 px / 400 mono | `font-mono tabular-nums` |

At most 3 sizes per screen (12 / 14 / 20 px). Weight 700 does not
appear. Display ratio title : body is 20 : 14 (≈ 1.4 : 1) — the
contrast is deliberately small; density is the point.

### Material detail

- **Borders, not shadows.** `border border-border bg-card`, no
  shadow class at rest (S12). Shadows exist only on overlays
  (dialog, menu, toast) at `shadow-lg`.
- **Radius:** `--radius: 0.375rem` (6 px family). Buttons, inputs,
  cards `rounded-md`; pills only for status labels.
- **Dividers:** 1 px `border-b` row separators in tables,
  `divide-y divide-border` in lists, `border-t` between sections.
  No section is separated by whitespace alone.
- **Whitespace:** tight on purpose — page padding 16 px (`p-4`),
  section gaps 24 px (`gap-6`), row padding 8 px (`py-2`). Empty
  space is a missing section, not breathing room: a view that ends
  in a large empty area gets a second visual element (an auxiliary
  distribution list, computed prose, or a summary definition list),
  not more padding.
- **Motion:** 0 hero effects. State change only (hover fill,
  dialog open, toast). See `skills/saas-dashboard/SKILL.md`.

### Minimum landing checklist

- [ ] `tokens.css` carries the table above, with the colour system
  recorded as (b) and the preset named in a header comment
  (`/* Preset: Precision SaaS — rules/aesthetic-presets.md §1. */`).
- [ ] Shell: 48 px topbar + 240 px sidebar + content `p-4`,
  `gap-6`, verified at 1440 / 1024 / 768 / 390 px before content.
- [ ] Every region separated by a 1 px border; shadowed resting
  cards: 0.
- [ ] Main chart is a line/area chart (`rules/design-tokens.md`
  §9); every KPI carries trend context; every number formatted
  with `Intl.NumberFormat` (currency `$1,907.00`, never `$1907.00`).
- [ ] Blue appears only on links, primary actions, and the main
  chart series; green/red/yellow only on status.

### Anti-pattern (what this preset must not become)

The Podmetrics treatment failure: a flat white page, one row of
thick saturated blue bars as the main chart, and 40% empty space
below the fold. White + blue bars + empty space is P0, not
Precision SaaS — the fix is the line/area main chart, the
border-structured shell, and a second visual element per view, not
a different blue.

---

## §2 — Editorial Warm

**One-line positioning:** a warm, editorial brand page — a display
serif carrying the voice, cream surfaces with one visible warm
hairline, and proof shown as real specifications, tables, and
photography.

**Applies to:** brand and consumer landing pages, editorial /
magazine pages, food & drink, lifestyle, craft products. Skill:
`skills/landing-page/SKILL.md`. Hero assets must satisfy S22.

### Surface hierarchy (canvas / surface / subtle border)

Warm neutrals with a hue (≈ 50–80); the three steps are close in
lightness and differ in warmth, so the page reads as one warm
field with structure from hairlines, not from contrast blocks:

| Step | Token | Value (light) | Job |
|---|---|---|---|
| Canvas | `--background` | `oklch(0.98 0.01 80)` (proven: coffee treatment) | Page background — cream, not white |
| Surface | `--card` | `oklch(0.99 0.008 80)` (proven) | Cards and figures — a half-step lighter than canvas, so a card reads as paper on paper |
| Subtle fill | `--muted` | `oklch(0.95 0.01 80)` (proven) | Secondary fills, inset blocks, striped rows |
| Border | `--border` | `oklch(0.65 0.01 80)` (proven) | A visible warm hairline: 3.05:1 against `--background`, so rules and frames are actually seen, not implied |

**Ground coverage (background tokens).** The page uses three
grounds, in the same order at 390 px: `--background` as the main
ground, a warm cream (lightness 0.80–0.97, warm hue), covering
≥ 55% of the page's height; `--muted` as the alt ground, the same
hue within 20°, 0.06–0.15 darker and never under 0.70 — panels,
tiles, cards, and at most one full band; a dark ground at
lightness ≤ 0.05 (near-black, never charcoal, never violet) for
at most one dark body section, one screen tall, at the page's
middle or later, never right under the hero — the footer may be
dark. A brand band (one section in the brand's own colour,
lightness 0.03–0.60, saturation ≥ 0.25) may replace the dark band
once, in the second half; every word on it takes the colour that
computes to 7:1, and the primary button is inverted. Grounds
change in big blocks at the section edge: never on a wrapper, no
band inside a section, no inset coloured box standing in for a
ground.

### Colour tension

- **Warm neutrals ~85% of the page.** `--foreground`
  `oklch(0.25 0.02 60)` (proven) on `--background` computes to
  15.15:1; `--muted-foreground` `oklch(0.45 0.015 60)` (proven)
  computes to 7.05:1 on `--background`.
- **One accent, low-saturation, warm.** `--primary` is espresso
  `oklch(0.35 0.08 50)` (proven), 10.97:1 on `--background` as link
  text; `--primary-foreground` `oklch(0.985 0 0)` on `--primary`
  is 11.13:1. The accent is a dark warm brown, not a saturated
  blue — the page's tension comes from warm-vs-cream and
  serif-vs-sans, not from a bright colour. No second accent colour.
- **Charts and data:** series from `--chart-1`…`--chart-5` in
  their warm assignments (proven coffee values: `--chart-1`
  `oklch(0.35 0.08 50)`, `--chart-2` `oklch(0.55 0.06 50)` —
  4.67:1 on cream as a line, passes 3:1 — `--chart-3`
  `oklch(0.45 0.015 60)`, `--chart-4` `oklch(0.65 0.01 80)`,
  `--chart-5` `oklch(0.25 0.02 60)`). Data is shown as spec
  tables and definition lists first; a chart is the exception,
  not the default visual.
- **Photography / illustration:** real photography or a
  high-fidelity product figure with a caption (S22). Colour in
  photography is the page's second colour source and is allowed
  to be saturated — the photograph is content, not a UI accent.

### Type contrast

Two families with distinct jobs, plus one mono — the contrast
between them is the hierarchy:

| Role | Size / weight | Token |
|---|---|---|
| Display heading | 48–64 px / 600, tracking −0.03em | `--font-display: "Fraunces", Georgia, serif` (proven) |
| Section heading | 28 px / 600, tracking −0.02em | `font-display` |
| Lead paragraph | 18 px / 400 | `text-lg leading-7` |
| Body | 16 px / 400, max 65ch | `text-base leading-6` |
| Caption / spec data | 12–14 px / 400–500, mono for data | `--font-mono: "IBM Plex Mono", ui-monospace, monospace` |

Display : body ratio is ≈ 3 : 1 (48–64 px vs 16 px). The display
serif is the page's voice; body stays a quiet sans so the serif is
not competing with itself. Weight 700 only on the single hero
heading.

### Material detail

- **Hairlines and rules.** Sections separated by a 1 px
  `--border` rule or a `--muted` surface change — never by
  whitespace alone, never by a shadow. Cards: `border
  border-border bg-card`, no shadow at rest.
- **Radius:** `--radius: 0.5rem` (8 px family, proven). Buttons
  `rounded-md`; pills only for labels.
- **Captions are part of the material.** Every figure, table, and
  photograph carries a 12 px `--muted-foreground` caption naming
  what it is and its date (`"Roast 04, roasted 2026-12-01"`).
  An uncaptioned figure is an unfinished figure.
- **Photography (when the product has a real photo).** A photograph
  is content, not decoration. Source only photos you have the right
  to use — your own shoot, or licensed stock with the licence
  recorded in the caption or a credits note (S23: never pass
  another party's assets off as your own). Grade warm so the photo
  sits on the cream canvas — no cold blue-white cast, no heavy
  filter that falsifies the product. Crop 4:3 or 3:2 for a hero
  figure; frame it with a 1 px `--border` hairline and the same
  `rounded-md` radius as the cards. The photo shows the product;
  it is not the proof — the proof stays on the page, as the data
  spec card beside the photo or a spec table in the next section.
  Bad: a generic stock latte-art photo, uncaptioned, full-bleed
  behind the headline with the text overlaid — it shows no product
  and proves nothing. Good: the roastery's own photo of the actual
  roast (bag and beans, dated), 4:3, hairline-framed, captioned
  `"Roast 04, Yirgacheffe — roasted 2026-12-01, Portland roastery"`,
  with the data spec card kept beside it.
- **Whitespace:** generous but structured — hero `py-16 md:py-24`,
  standard section `py-12 md:py-16`, page padding 64 px on
  desktop. Generosity comes from the section rhythm and the
  type scale, not from empty fields: a sparse section is rebuilt
  as a two-column split or a definition list, not stretched with
  padding (see S11).
- **Motion:** at most 1 hero effect per page, with a still twin
  and a reduced-motion branch.

### Minimum landing checklist

- [ ] `tokens.css` carries the table above, with the preset named
  in a header comment
  (`/* Preset: Editorial Warm — rules/aesthetic-presets.md §2. */`).
- [ ] Display serif + body sans + mono recorded with roles;
  display heading 48–64 px with `tracking-[-0.03em]`.
- [ ] Hero visual satisfies S22 (no geometric SVG doodle; product
  pages use a high-fidelity miniature UI / structural figure,
  brand pages use strong typographic composition, data spec cards,
  or real photography — each with a caption).
- [ ] Any photograph is the real product (own shoot or licensed,
  licence recorded), warm-graded, 4:3 or 3:2, hairline-framed,
  captioned with subject and date — and the proof stays on the
  page (spec card beside the photo, or a spec table next section).
- [ ] Proof section shows the product itself (screenshot, spec
  table, dated numbers) — no fabricated logos, stats, or quotes
  (S07, S16, S20).
- [ ] No two sections share a layout signature; at most one
  centred section (the hero).

### Anti-pattern (what this preset must not become)

The Northwind Coffee treatment failure: a geometric SVG doodle of
a coffee bag — circles and rectangles standing in for the product
— used as the Hero's main visual, making the page read as an
unfinished wireframe. A drawn bag is not a product figure. The fix
is S22: a real product figure, a spec table, or real photography,
with a caption naming what it is.

---

## §3 — Dark Technical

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
| Page title | 20 px / 600 | `text-[20px]` on a console (same off-ramp note as §1: count it against the §3 arbitrary-value budget, or use 22 px) or 36–48 px / 600 display on a landing page |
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
  or, on a landing page, the §2 rhythm with dark surfaces. Dark
  does not mean empty: a dark page with one line of text and a
  large black field is P0 in dark mode.
- **Motion:** 0 hero effects on a console; at most 1 on a landing
  page, with a reduced-motion branch.

### Minimum landing checklist

- [ ] `tokens.css` carries the table above, with the preset named
  in a header comment
  (`/* Preset: Dark Technical — rules/aesthetic-presets.md §3. */`)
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

---

## §4 — Swiss Modern

**One-line positioning:** a clean, precise, Bauhaus-inspired page
— pure white, pure black, one red signal, a visible grid, and
asymmetric layouts. Nothing decorative; the grid is the ornament.

**Applies to:** developer tools, design portfolios, documentation,
editorial pages that want precision over warmth. Skill:
`skills/landing-page/SKILL.md`.

### Surface hierarchy (canvas / surface / subtle border)

| Step | Token | Value (light) | Job |
|---|---|---|---|
| Canvas | `--background` | `oklch(1 0 0)` | Page background — pure white |
| Surface | `--card` | `oklch(1 0 0)` | Cards — same value as canvas; the 1 px `--border` is what makes a card a card |
| Subtle fill | `--muted` | `oklch(0.967 0.001 286.375)` | Secondary strips, hover fill, inset blocks |
| Border | `--border` | `oklch(0.65 0 0)` | A visible grid line: 3.23:1 against `--background`, so the grid is actually seen, not implied |

**Ground coverage (background tokens).** The page uses three
grounds, in the same order at 390 px: `--background` as the main
ground (pure white, lightness 1.00), covering ≥ 55% of the page's
height; `--muted` as the alt ground, the same hue within 20°,
0.06–0.15 darker and never under 0.70 — panels, tiles, cards,
and at most one full band; a dark ground at lightness ≤ 0.05
(near-black, never charcoal, never violet) for at most one dark
body section, one screen tall, at the page's middle or later,
never right under the hero — the footer may be dark. A brand band
(one section in the brand's own colour, lightness 0.03–0.60,
saturation ≥ 0.25) may replace the dark band once, in the second
half; every word on it takes the colour that computes to 7:1,
and the primary button is inverted. Grounds change in big blocks
at the section edge: never on a wrapper, no band inside a
section, no inset coloured box standing in for a ground.

### Colour tension

- **Black and white ~95% of the page.** `--foreground`
  `oklch(0.145 0 0)` on `--background` computes to 19.80:1;
  `--muted-foreground` `oklch(0.556 0 0)` computes to 4.74:1.
- **One red signal, large and structural only.** The red
  `#ff3300` (`oklch(0.6463 0.2409 32.62)`) computes to 3.67:1 on
  white and 3.49:1 on cream, so it never carries body or small
  text: it marks large display words (≥ 24 px), large numerals,
  and 4 px rules. `--primary` stays near-black
  `oklch(0.205 0 0)` (17.18:1 with `--primary-foreground`) and
  owns every button and link. No second accent colour.
- **Charts and data:** series from `--chart-1`…`--chart-5` in
  their §8 starter assignments. A chart on this preset is a black
  line on white with one red series at most — never a rainbow.

### Type contrast

| Role | Size / weight | Token |
|---|---|---|
| Display heading | 48–64 px / 600–700, tracking −0.03em | `--font-display: "Archivo", "Arial Narrow", sans-serif` |
| Section heading | 28 px / 600, tracking −0.02em | `font-display` |
| Lead paragraph | 18 px / 400 | `text-lg leading-7` |
| Body | 16 px / 400, max 65ch | `text-base leading-6` |
| Caption / spec data | 12–14 px / 400–500, mono for data | `--font-mono: "IBM Plex Mono", ui-monospace, monospace` |

Display : body ratio is ≈ 3 : 1 (48–64 px vs 16 px). The source's
Archivo 800 is capped at 700 (page rule: 800 is not used); the
weight cap is compensated with a size step, not a second family.
Nunito is the source's body family; a page may use it or the
system sans — record the choice in the token file either way.
Weight 700 only on the single hero heading.

### Material detail

- **The grid is visible.** Sections and figures are separated by
  1 px `--border` rules on a visible grid, not by whitespace
  alone and never by a shadow. Cards: `border border-border
  bg-card`, no shadow at rest.
- **Asymmetric layouts.** Content sits on the grid off-centre
  (L1 asymmetric grid, or a 7/5 split); a centred section is the
  exception, not the default, and at most one per page (S11).
- **Geometric shapes are layout devices, never the hero visual.**
  A red square, a black rule, or a grid block may structure a
  section; a geometric SVG doodle as the hero's main visual is
  still S22 and fails.
- **Radius:** `--radius: 0.5rem` (8 px family). Buttons
  `rounded-md`; pills only for labels.
- **Whitespace:** hero `py-16 md:py-24`, standard section `py-12
  md:py-16`. Generosity comes from the section rhythm and the type
  scale, not from empty fields.
- **Motion:** at most 1 hero effect per page, with a still twin
  and a reduced-motion branch.

### Minimum landing checklist

- [ ] `tokens.css` carries the table above, with the preset named
  in a header comment.
- [ ] Archivo display + body sans + mono recorded with roles;
  display heading 48–64 px with `tracking-[-0.03em]`; weight 800
  capped at 700.
- [ ] The red signal appears only on large display words (≥ 24 px),
  large numerals, and rules — 0 occurrences as body or small text.
- [ ] The grid is visible: every section boundary is a 1 px
  `--border` rule or a `--muted` surface change.
- [ ] Hero visual satisfies S22 (no geometric SVG doodle; product
  pages use a high-fidelity miniature UI / structural figure,
  brand pages use strong typographic composition, a data spec card,
  or real photography — each with a caption).
- [ ] No two sections share a layout signature; at most one
  centred section (the hero).

### Anti-pattern (what this preset must not become)

A page that is white, black, and red in the wrong proportions:
red buttons with white text (3.67:1, fails 4.5:1), red body copy,
or a red gradient wash. The red is a signal, not a theme — if
removing the red leaves a page with no hierarchy, the hierarchy
was never built; the fix is size, weight, and the grid, not more
red.

---

## §5 — Paper & Ink

**One-line positioning:** an editorial, literary page — warm cream
paper, charcoal ink, one crimson accent, drop caps, pull quotes,
and elegant horizontal rules. The page reads like a printed essay.

**Applies to:** editorial / magazine pages, long-form writing,
research and policy briefs, literary brands. Skill:
`skills/landing-page/SKILL.md`. Hero assets must satisfy S22.

### Surface hierarchy (canvas / surface / subtle border)

| Step | Token | Value (light) | Job |
|---|---|---|---|
| Canvas | `--background` | `oklch(0.9823 0.0029 84.56)` (warm cream `#faf9f7`) | Page background — cream, not white |
| Surface | `--card` | `oklch(0.99 0.008 80)` | Cards and figures — a half-step lighter than canvas, so a card reads as paper on paper |
| Subtle fill | `--muted` | `oklch(0.95 0.01 80)` | Secondary fills, inset blocks, striped rows |
| Border | `--border` | `oklch(0.65 0.01 80)` | A visible warm hairline: 3.05:1 against `--background`, so rules and frames are actually seen, not implied |

**Ground coverage (background tokens).** The page uses three
grounds, in the same order at 390 px: `--background` as the main
ground, a warm cream (lightness 0.80–0.97, warm hue), covering
≥ 55% of the page's height; `--muted` as the alt ground, the same
hue within 20°, 0.06–0.15 darker and never under 0.70 — panels,
tiles, cards, and at most one full band; a dark ground at
lightness ≤ 0.05 (near-black, never charcoal, never violet) for
at most one dark body section, one screen tall, at the page's
middle or later, never right under the hero — the footer may be
dark. A brand band (one section in the brand's own colour,
lightness 0.03–0.60, saturation ≥ 0.25) may replace the dark band
once, in the second half; every word on it takes the colour that
computes to 7:1, and the primary button is inverted. Grounds
change in big blocks at the section edge: never on a wrapper, no
band inside a section, no inset coloured box standing in for a
ground.

### Colour tension

- **Warm neutrals ~85% of the page.** `--foreground` charcoal
  `oklch(0.2178 0 89.88)` (`#1a1a1a`) on `--background` computes
  to 16.54:1; `--muted-foreground` `oklch(0.4495 0 89.88)`
  (`#555555`) computes to 7.09:1 on `--background`.
- **One accent, crimson, and it can carry text.** `--primary` is
  crimson `oklch(0.5308 0.1969 19.54)` (`#c41e3a`), 5.55:1 on
  `--background` as link text and 5.84:1 on white;
  `--primary-foreground` `oklch(0.985 0 0)` on `--primary` is
  4.63:1. The accent is a deep literary red, not a bright signal —
  the page's tension comes from cream-vs-charcoal and
  serif-vs-serif, not from a bright colour. No second accent colour.
- **Charts and data:** series from `--chart-1`…`--chart-5` in
  warm assignments; data is shown as spec tables and definition
  lists first; a chart is the exception, not the default visual.
- **Photography / illustration:** real photography or a
  high-fidelity product figure with a caption (S22). Colour in
  photography is the page's second colour source and is allowed to
  be saturated — the photograph is content, not a UI accent.

### Type contrast

| Role | Size / weight | Token |
|---|---|---|
| Display heading | 48–64 px / 600, tracking −0.03em | `--font-display: "Cormorant Garamond", Georgia, serif` |
| Section heading | 28 px / 600, tracking −0.02em | `font-display` |
| Lead paragraph | 18 px / 400 | `text-lg leading-7` |
| Body | 16 px / 400, max 65ch | `text-base leading-6`, `--font-sans: "Source Serif 4", Georgia, serif` |
| Caption / spec data | 12–14 px / 400–500 | `--font-mono: "IBM Plex Mono", ui-monospace, monospace` |

Display : body ratio is ≈ 3 : 1 (48–64 px vs 16 px). Both families
are serifs with distinct jobs — Cormorant Garamond carries display
and drop caps, Source Serif 4 carries body — so the contrast
between them is weight and size, not family. Weight 700 only on
the single hero heading.

### Material detail

- **Rules, not shadows.** Sections separated by a 1 px
  `--border` rule or a `--muted` surface change — never by
  whitespace alone, never by a shadow. Cards: `border
  border-border bg-card`, no shadow at rest.
- **Drop caps and pull quotes are the ornament.** One drop cap per
  article (first paragraph, display family, crimson or charcoal);
  one pull quote per page at most, set in display serif at 28 px
  with a 1 px rule above and below. A second pull quote means the
  page is two articles — split it.
- **Captions are part of the material.** Every figure, table, and
  photograph carries a 12 px `--muted-foreground` caption naming
  what it is and its date. An uncaptioned figure is an unfinished
  figure.
- **Radius:** `--radius: 0.5rem` (8 px family). Buttons
  `rounded-md`; pills only for labels.
- **Whitespace:** generous but structured — hero `py-16 md:py-24`,
  standard section `py-12 md:py-16`, page padding 64 px on
  desktop. Generosity comes from the section rhythm and the type
  scale, not from empty fields.
- **Motion:** at most 1 hero effect per page, with a still twin
  and a reduced-motion branch.

### Minimum landing checklist

- [ ] `tokens.css` carries the table above, with the preset named
  in a header comment.
- [ ] Cormorant Garamond display + Source Serif 4 body + mono
  recorded with roles; display heading 48–64 px with
  `tracking-[-0.03em]`.
- [ ] At most 1 drop cap per article and at most 1 pull quote per
  page, each with rules above and below.
- [ ] Hero visual satisfies S22 (no geometric SVG doodle; product
  pages use a high-fidelity miniature UI / structural figure,
  brand pages use strong typographic composition, a data spec card,
  or real photography — each with a caption).
- [ ] Proof section shows the product itself (screenshot, spec
  table, dated numbers) — no fabricated logos, stats, or quotes
  (S07, S16, S20).
- [ ] No two sections share a layout signature; at most one
  centred section (the hero).

### Anti-pattern (what this preset must not become)

A cream page with crimson everywhere: crimson buttons, crimson
headings, crimson rules on every section. The crimson is one
accent — if it appears in more than one role per viewport (button
plus heading plus rule), it stops being an accent and becomes a
second theme. The fix is charcoal for headings and rules, and
crimson for one action or one emphasis per viewport.

---

## §6 — Paper Desk (pilot)

Pilot preset: contents only, following the Hallmark theme-file
structure (frontmatter plus Tokens / Type / Surfaces / Range /
Motion). Token values are assigned at first use from the ramp
method (`rules/design-tokens.md` §4.5) and recomputed for
contrast under §5 — no value is invented here.

**One-line positioning:** a stationery / paperwork voice — warm
grey paper, one warm signal colour, a grotesk sans throughout
with a mono outlier for figures, restrained posture.

**Applies to:** paperwork products — records, letters,
statements, forms, invoicing. Skill: `skills/landing-page/SKILL.md`.

**Tokens.** Paper in three steps (page, second surface, third
surface), ink, muted, a hairline rule in two steps, one accent
with its ink, a focus ring in the accent, a cotton card surface,
a desk surface. Card radius 8 px, input radius 6 px, one soft
card shadow.

**Type.** Display grotesk sans 600 with tight tracking, body the
same face 400/500, labels one step smaller in sentence case,
figures in mono (tabular figures).

**Surfaces.** Each paper object takes a lit edge top and left, a
shade edge bottom and right, and a cast falling right; the hero
ground is a desk; the product's task is told in its own documents
(a sheet, an envelope, a reply card) built in the hero and reused
below; the settled state (paid, signed, booked) is pressed into
the stock in the accent.

**Range.** The job played as paperwork; records, letters, and
statements as the page's material; photographs rare and muted.

**Motion.** One reveal at most, none where the page keeps still;
transform and opacity only.

**Minimum landing checklist**

- [ ] `tokens.css` carries the token list above, with the preset
  named in a header comment and every value recomputed for
  contrast.
- [ ] The hero ground is a desk and the task is told in the
  product's own documents.
- [ ] The settled state is pressed into the stock in the accent,
  once per page.

---

## §7 — Type Specimen

Contents only, from shape 10 Specimen in
`patterns/page-shapes.md`, following the Hallmark theme-file
structure. First use: 2026-12-07 — the three faces are assigned
below from Fontshare, verified 2026-12-07 against the Fontshare
API (`license_type` field; see `patterns/font-pairing.md` and
DECISIONS.md D25). Token values are assigned from the ramp method
(`rules/design-tokens.md` §4.5) and recomputed for contrast under
§5 — no value is invented here.

**One-line positioning:** a type-led editorial voice — large
serif display, asymmetric spans, hairline rules, generous
whitespace, editorial posture.

**Applies to:** pages about type, publishing, or writing (a
foundry, a journal, a press); the editorial genre alone does not
qualify. Skill: `skills/landing-page/SKILL.md`.

**Tokens.** Paper and ink with one muted step, one hairline rule,
one accent used only for the typographic call to action, card
radius from the project token, no card shadow at rest. The font
tokens are `--font-display: "Gambetta", Georgia, serif`,
`--font-sans: "General Sans", system-ui, sans-serif`,
`--font-mono: "JetBrains Mono", ui-monospace, monospace` — each
with its source + licence comment per
`rules/design-tokens.md` §2.4.

**Type.** Display Gambetta (serif, ITF Free Font Licence) for
headings at 28 px and above with tight tracking, body General Sans
(sans, ITF Free Font Licence) 12–18 px, mono JetBrains Mono (SIL
Open Font Licence) for code and data; the typeface is the proof, so
all three faces are named in `tokens.css` with their roles,
sources, and licences (S30), and the specimen page
(`examples/type-specimen/`) shows the weights actually loaded.

**Surfaces.** Hairline rules as the divider language, asymmetric
spans (2-1-3 ratios), a typographic call to action (a word in a
weight, no box) where the action is the point.

**Range.** Pages about type, publishing, or writing.

**Motion.** Type-unmask once on the hero at most, resting under
reduced motion; nothing else moves by itself.

**Minimum landing checklist**

- [ ] `tokens.css` carries the token list above, with the preset
  named in a header comment and every value recomputed for
  contrast.
- [ ] The three faces are named in `tokens.css` with roles,
  sources, and licences (S30), and the specimen page shows the
  weights actually loaded.
- [ ] The call to action is typographic (a word in a weight, no
  box).

---

## Choosing and recording a preset

1. Pick the row from the P0 table that matches the page's category
   (or record why the nearest row was chosen).
2. Write the preset's token values into `tokens.css` before any
   component, with the preset named in a header comment.
3. Run the preset's minimum landing checklist as part of
   `skills/self-check/SKILL.md` — a page that fails its preset
   checklist fails the self-check, even if no ban fires.
4. If two pages in one project use different presets, each page's
   token file (or theme block) names its own preset. Presets are
   per page, not per repo — a repo may hold a warm landing page
   and a precise console side by side, but one page never mixes
   two presets.
