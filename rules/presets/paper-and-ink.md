# Preset — Paper & Ink

One of the seven presets. Choose with `rules/aesthetic-presets.md` (the index: P0, category map, recording rules); read only the preset you pick.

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
