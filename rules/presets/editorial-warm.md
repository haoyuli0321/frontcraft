# Preset — Editorial Warm

One of the seven presets. Choose with `rules/aesthetic-presets.md` (the index: P0, category map, recording rules); read only the preset you pick.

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
  (`/* Preset: Editorial Warm — rules/presets/editorial-warm.md. */`).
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
