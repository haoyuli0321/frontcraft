# Aesthetic presets — the additive system

Normative for choice, descriptive for values. The bans in
`rules/anti-slop.md` (S01–S22) say what a page must not be; this file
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
