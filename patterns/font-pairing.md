# Font pairing — choosing and loading the three faces

A page ships exactly three typefaces (S09): one display, one body,
one mono. This pattern is how the three are chosen, how they are
loaded, and how the choice is recorded so the licence can be
audited (S30). The pairing table in §3 is verified against the
Fontshare API (`https://api.fontshare.com/v2/fonts`, 2026-12-07,
`license_type` field) — every licence below is a value the API
returned, not a claim from a search result.

## 1. The decision and the recording are two different jobs

- **S09 is the decision.** Two families + one mono, each with a
  role, display tracking set, body line length 45–75ch. A page that
  ships the framework default with no token fails S09 even when the
  family itself is fine.
- **S30 is the recording.** Every `--font-*` token carries a
  comment naming its source and licence
  (`rules/design-tokens.md` §2.4). A page that picks good faces and
  records nothing fails S30: the next builder cannot re-fetch the
  source, and nobody checked the licence.
- The two are checked separately. A specimen page passes both only
  when the faces are chosen (§2–§4), loaded (§5), and recorded
  (§6).

## 2. The three roles

| Token | Role | Size | Weight | Tracking |
|---|---|---|---|---|
| `--font-display` | Headings ≥ 28px, the wordmark | 28–64px | 600 (700 only for the single hero heading) | −0.02em at 28–40px, −0.03em at 48–64px |
| `--font-sans` | Body 12–18px, labels, buttons | 12–18px | 400 (500 for labels/buttons) | 0 |
| `--font-mono` | Code, data, figures, labels that are values | 12–16px | 400 (500 for emphasis) | 0 |

The assigned trio for the Type Specimen preset
(`rules/presets/type-specimen.md`) is:

| Role | Family | Source | Licence |
|---|---|---|---|
| Display | **Gambetta** (serif, wght 300–700, upright + italic) | Fontshare CSS API | ITF Free Font Licence (`itf_ffl`) |
| Body | **General Sans** (sans, wght 200–700, upright + italic) | Fontshare CSS API | ITF Free Font Licence (`itf_ffl`) |
| Mono | **JetBrains Mono** (mono, wght 100–800, upright + italic) | Fontshare CSS API | SIL Open Font Licence (`sil_ofl`) |

Why this trio: the display face is a serif with a real italic and
a 300–700 axis, so the specimen can show weight and italic
contrast without a second display family; the body face is a
neutral grotesk with the same 200–700 range, so body 400 and label
500 come from one family; the mono is OFL, so it may be
self-hosted where a project needs it. The three are demonstrated
loaded in `examples/type-specimen/`.

## 3. Verified free-commercial families (Fontshare, 2026-12-07)

Every family below is free for personal and commercial use under
the licence shown, served through the Fontshare CSS API. The API
returns 100 families; this table lists the sixteen checked for
this pattern. The `wght` column is the variable-axis range the API
reports for the family — the CSS API serves discrete weights from
inside that range (§5).

| Family | Category | Licence | wght axis |
|---|---|---|---|
| Gambetta | Serif | `itf_ffl` | 300–700 (upright + italic) |
| General Sans | Sans | `itf_ffl` | 200–700 (upright + italic) |
| Satoshi | Sans | `itf_ffl` | 300–900 |
| Switzer | Sans | `itf_ffl` | 100–900 |
| Clash Display | Sans | `itf_ffl` | 200–700 |
| Cabinet Grotesk | Sans | `itf_ffl` | 100–900 |
| Boska | Serif, Display | `itf_ffl` | 200–900 |
| Sentient | Serif | `itf_ffl` | 200–700 (upright + italic) |
| Zodiak | Serif | `itf_ffl` | 100–900 |
| Rowan | Serif | `itf_ffl` | 300–700 |
| Erode | Serif | `itf_ffl` | 300–700 |
| Bespoke Sans | Sans | `itf_ffl` | 300–800 |
| Author | Sans | `itf_ffl` | 200–700 |
| Chillax | Sans | `itf_ffl` | 200–700 |
| JetBrains Mono | Mono | `sil_ofl` | 100–800 |
| Azeret Mono | Mono | `sil_ofl` | 100–900 |

Notes on the table:

- `itf_ffl` is the ITF Free Font Licence: free for personal and
  commercial use, including logos, served through the Fontshare
  CSS API. The raw font files are not re-distributed from this
  repo — the API serves them, and no ITF-FFL file is copied into a
  project.
- `sil_ofl` is the SIL Open Font Licence: free for personal and
  commercial use, and the files may be redistributed and
  self-hosted. JetBrains Mono and Azeret Mono are the two mono
  families in the table for that reason.
- The API lists both mono families under category Sans; their role
  here is mono (code / data / figures), not body.
- A family not in this table is not banned — it is unverified. To
  use one, check its licence at the source and record it the same
  way; "free" in a search result is not a licence.

## 4. Pairing rules

1. **One serif at most.** The display face may be a serif or a
   grotesk; the body face is always a neutral sans. Two serifs
   fight; a serif body at 12–18px reads as a book, not a product.
2. **Display and body differ in at least two of:** category
   (serif vs sans), weight at the same size, tracking. Gambetta
   600 at −0.03em against General Sans 400 at 0 is three
   differences; two grotesks at the same weight and tracking is
   zero, and the page has no display decision.
3. **Mono is for data, never for prose.** Code, figures, table
   values, labels that are values (a price, a date, a version).
   A paragraph set in mono fails S09's role rule.
4. **Weights come from the axis, not from the browser.** Load the
   weights the page uses (400/500/600/700 as needed); never rely
   on synthetic bold or synthetic oblique — a browser-faked 600
   is not a weight decision, and a faked italic is not an italic.
   If the family has no italic axis, the page has no italic.
5. **One display weight for headings, one for the hero.** Headings
   600; the single hero heading may be 700. A page with 600, 700,
   and 800 headings has three display voices.
6. **The fallback stack renders the same roles.** Display falls
   back to Georgia, serif; body to system-ui, sans-serif; mono to
   ui-monospace, monospace. A fallback that changes the role
   (display falling back to a sans) is not a fallback, it is a
   different page under a slow connection.

## 5. Loading recipe (Fontshare CSS API)

The CSS API serves discrete weights with `font-display: swap`.
Request exactly the weights the page uses — no more. The URL
below is the specimen page's real request, verified 2026-12-07
(the API returned a `@font-face` block per weight, each with
`font-display: swap`):

```html
<link
  rel="stylesheet"
  href="https://api.fontshare.com/v2/css?f[]=gambetta@400,600,700,400i,600i&f[]=general-sans@400,500,600,400i&f[]=jet-brains-mono@400,500&display=swap"
/>
```

- **Weights.** `f[]=gambetta@400,600,700,400i,600i` loads five
  faces of Gambetta; `f[]=general-sans@400,500,600,400i` four of
  General Sans; `f[]=jet-brains-mono@400,500` two of JetBrains
  Mono. Eleven `@font-face` blocks, three families — inside the
  check-13 budget (2–4 families). Verified 2026-12-07: the API
  returned one block per requested face.
- **Slug, not name.** The CSS API takes the family *slug*:
  `jet-brains-mono`, not `jetbrains-mono` — the wrong slug returns
  nothing for that family, silently. The token takes the family
  *name* (`"JetBrains Mono"`). When a requested family comes back
  empty, check the slug in the list API first.
- **Italics.** Append `i` to a weight: `gambetta@400i,600i`,
  `general-sans@400i`. Verified 2026-12-07: the API returned
  italic faces for both. Load an italic only when the page sets
  italic text; an unloaded italic the CSS asks for falls back to a
  synthetic oblique.
- **Variable axes.** The API reports variable ranges (§3) but the
  CSS API serves discrete weights. Do not request a variable axis
  the CSS endpoint does not serve; load the discrete weights the
  page needs.
- **Fallback.** The token carries the fallback stack, so a failed
  CDN still renders the roles:

  ```css
  --font-display: "Gambetta", Georgia, serif;
  /* display >= 28px · Fontshare CSS API · ITF Free Font Licence (itf_ffl) */
  --font-sans: "General Sans", system-ui, sans-serif;
  /* body 12-18px · Fontshare CSS API · ITF Free Font Licence (itf_ffl) */
  --font-mono: "JetBrains Mono", ui-monospace, monospace;
  /* code / data · Fontshare CSS API · SIL Open Font Licence (sil_ofl) */
  ```

- **Self-hosting.** Only an OFL family may be self-hosted from
  this repo (JetBrains Mono, Azeret Mono). An ITF-FFL family is
  served through the Fontshare CSS API and its raw files are never
  copied into a project. A commercial family is self-hosted only
  with the licence recorded in the token comment.

## 6. Verification

The specimen page (`examples/type-specimen/`) proves the load
instead of asserting it: each family row shows its load status
from the Font Loading API — `document.fonts.check("600 48px
Gambetta")` and the same for the other weights — rendered on the
page, so a screenshot shows which weights really arrived. The
page's check record (`CHECKS.md`) names the three families, their
licences, and the status of each requested weight.

```js
// Load status, per family and weight — rendered on the specimen page.
document.fonts.check("600 48px Gambetta"); // display 600
document.fonts.check("400 16px 'General Sans'"); // body 400
document.fonts.check("400 14px 'JetBrains Mono'"); // mono 400
```

A weight whose check returns `false` after load is a FAIL: either
the CSS request did not include it, or the CDN did not serve it.
Fix the request, do not widen the fallback and move on.

## 7. Bad vs Good

```css
/* Bad — S09 + S30: no decision, no source, no licence */
--font-sans: Inter, system-ui, sans-serif;
--font-display: Inter, system-ui, sans-serif;
```

```css
/* Good — S09 + S30: three roles, three recorded sources and licences */
--font-display: "Gambetta", Georgia, serif;
/* display >= 28px · Fontshare CSS API · ITF Free Font Licence (itf_ffl) */
--font-sans: "General Sans", system-ui, sans-serif;
/* body 12-18px · Fontshare CSS API · ITF Free Font Licence (itf_ffl) */
--font-mono: "JetBrains Mono", ui-monospace, monospace;
/* code / data · Fontshare CSS API · SIL Open Font Licence (sil_ofl) */
```

```html
<!-- Bad — S30: a font loaded from a URL nobody recorded -->
<link rel="stylesheet" href="https://example-cdn.com/fonts/some-font.css" />

<!-- Good — S30: the source is the one named in tokens.css -->
<link
  rel="stylesheet"
  href="https://api.fontshare.com/v2/css?f[]=gambetta@400,600,700,400i,600i&f[]=general-sans@400,500,600,400i&f[]=jet-brains-mono@400,500&display=swap"
/>
```

## 8. Boundaries

- This pattern is not a font catalogue. The sixteen families in
  §3 are the verified set for this pattern; the other eighty-four
  Fontshare families are not listed, not because they are bad, but
  because a list is not a decision — pick from the table, or verify
  a new family the same way and record it.
- S09 decides the faces; S30 records them; this pattern holds the
  table and the recipe. A page that copies the trio without the
  token comments still fails S30.
- The pattern does not cover icon fonts, emoji fonts, or variable
  colour fonts. An icon is an inline SVG (S02), not a font.
- Google Fonts families follow the same rules with a different
  source line in the token comment (source: Google Fonts; licence
  per family, usually SIL OFL or Apache 2.0). The loading recipe
  differs (Google serves variable axes through its css2 endpoint);
  this pattern's recipe is the Fontshare one.
