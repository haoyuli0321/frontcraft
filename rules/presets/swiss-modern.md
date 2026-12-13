# Preset — Swiss Modern

One of the seven presets. Choose with `rules/aesthetic-presets.md` (the index: P0, category map, recording rules); read only the preset you pick.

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
