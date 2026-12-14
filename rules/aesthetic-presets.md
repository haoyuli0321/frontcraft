# Aesthetic presets — the additive system

Normative for choice, descriptive for values. The bans in
`rules/anti-slop.md` (S01–S32) say what a page must not be; a preset
says what a page must be. A page that passes every ban and picks no
preset still fails: it degrades to the same bare white page with a blue
button as every other page that only passed the bans. Pick exactly one
preset per page, before writing the token file, and record the choice
in the plan and in the token file header.

This file is the chooser. Each preset's full spec — surface hierarchy,
colour tension, type contrast, material detail, minimum landing
checklist, anti-pattern — lives in its own file under `rules/presets/`.
Read only the preset you pick.

How presets relate to the token system (`rules/design-tokens.md` §4):

- A preset does **not** invent new token names. Every value in a preset
  file is an assignment to an existing token (`--background`, `--card`,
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
  values. Any value adopted from a preset file must still be
  recomputed for contrast under `rules/design-tokens.md` §5 — the
  ratios quoted there were computed with the §5.2 method (OKLCH →
  sRGB, then WCAG 2.2 relative luminance) and are stated so a
  reviewer can reproduce them, not so a project can skip computing
  its own.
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
| SaaS console, dashboard, settings, admin, data product | [Precision SaaS](presets/precision-saas.md) | Density, borders as structure, 14 px product type |
| Brand / consumer landing page, editorial / magazine page, food & drink, lifestyle | [Editorial Warm](presets/editorial-warm.md) | Display serif, warm surfaces, spec tables, photography |
| Developer tool, CLI / API product, docs, code-first console (dark) | [Dark Technical](presets/dark-technical.md) | Dark surfaces, mono-forward type, restrained data colour |
| Clean, grid-led product or institutional page; precision brand page | [Swiss Modern](presets/swiss-modern.md) | Pure white, pure black, one red signal, visible grid |
| Literary / long-form editorial, publishing, essay, cultural page | [Paper & Ink](presets/paper-and-ink.md) | Warm cream paper, charcoal ink, one crimson accent, drop caps |
| Stationery, paperwork, document- or form-led product | [Paper Desk](presets/paper-desk.md) (pilot) | Warm grey paper, one warm signal colour, grotesk sans |
| Type-led brand or editorial page where typography is the visual | [Type Specimen](presets/type-specimen.md) | Large serif display, asymmetric spans, hairline rules |

A page whose category is not in the table picks the nearest row and
records why. A page that picks no row fails P0.

---

## The seven presets

| Preset | Voice |
|---|---|
| [Precision SaaS](presets/precision-saas.md) | Dense, neutral, border-structured console; 14 px product type; colour means action or status |
| [Editorial Warm](presets/editorial-warm.md) | Warm editorial brand page; display serif, cream surfaces, proof as spec tables and captioned figures |
| [Dark Technical](presets/dark-technical.md) | Dark, precise, mono-forward developer console; near-black surfaces, one cool data colour |
| [Swiss Modern](presets/swiss-modern.md) | Clean Bauhaus precision; pure white, pure black, one red signal, visible grid |
| [Paper & Ink](presets/paper-and-ink.md) | Editorial literary page; warm cream paper, charcoal ink, one crimson accent, drop caps |
| [Paper Desk](presets/paper-desk.md) (pilot) | Stationery / paperwork voice; warm grey paper, one warm signal colour, grotesk sans |
| [Type Specimen](presets/type-specimen.md) | Type-led editorial voice; large serif display, asymmetric spans, hairline rules |

---

## Choosing and recording a preset

1. Pick the row from the P0 table that matches the page's category
   (or record why the nearest row was chosen), then read that preset's
   file in `rules/presets/` — only that one.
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
