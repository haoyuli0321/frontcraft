# Preset — Precision SaaS

One of the seven presets. Choose with `rules/aesthetic-presets.md` (the index: P0, category map, recording rules); read only the preset you pick.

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
  (`/* Preset: Precision SaaS — rules/presets/precision-saas.md. */`).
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
