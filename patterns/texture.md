# frontcraft — Texture and print artifacts

> A budgeted vocabulary of print artifacts: grain, halftone,
> misregistration, scanline, and deckle. Texture is a treatment
> with a budget, never ambience. One artifact family per page,
> tokened opacity, never animated, never under body text at more
> than a whisper.
>
> Texture is opt-in. A page earns texture only when its lineage is
> print (risograph, letterpress, ticket stock, line printer) or its
> preset names one. Grain on a modern-minimal page is not craft —
> it is decoration applied because the page felt flat, and the fix
> for a flat page is a preset, a second visual element, or a real
> figure, not a texture overlay.
>
> **The rules every recipe obeys:**
>
> - One artifact family per page: grain, halftone,
>   misregistration, scanline, or deckle — never two. A risograph
>   print is one family: its grain and its misregistration come
>   from the same drum.
> - Tokened opacity, declared in the token block (see §0). A
>   texture whose opacity is a literal in the component is a
>   failure.
> - Never animated. No drifting grain, no pulsing dots.
> - `pointer-events: none` and `aria-hidden="true"` on every
>   overlay. Texture never intercepts input.
> - Pure CSS or a data-URI SVG filter. No image requests for
>   texture.
> - Contrast is measured on the textured result, not on the flat
>   token. Texture never lowers text contrast below the
>   `rules/design-tokens.md` §5 thresholds.

---

## §0 — The budget

| Scope | `--texture-opacity` cap |
|---|---|
| Page-wide | `≤ 0.08` |
| Scoped to one card or plate | `≤ 0.15` |
| Under running body text | `≤ 0.05`, or nothing |
| Low-frequency wash (base frequency `≤ 0.02`: a fibre, a paper tone) | `≤ 0.12` page-wide, with contrast measured on the result |

```css
/* tokens.css — the texture budget, declared once, in the token block. */
:root {
  --texture-opacity: 0.08; /* page-wide cap; 0.15 scoped, 0.05 under body text */
}
```

The budget binds every artifact, whatever the recipe says. A
halftone that is a photograph's own treatment belongs to the image,
not to the page, and does not count against the page budget.

**Bad vs Good:**

```tsx
// Bad — §0: two artifact families on one page, grain at an undeclared opacity under body text
<main className="grained halftone">
  <p className="text-base">Body copy over grain at full strength.</p>
</main>
```

```tsx
// Good — §0: one family, tokened opacity, grain kept off the body copy
<main>
  <section className="grained" aria-hidden="true" style={{ pointerEvents: "none" }}>
    {/* grain plate only; body copy sits outside it, or under it at --texture-opacity 0.05 or less */}
  </section>
  <p className="max-w-prose text-base leading-6">Body copy on the flat token.</p>
</main>
```

**Detect:**

```bash
# More than one artifact family on one page:
grep -rnE 'grained|halftone|misreg|scanline|deckled' src/ --include='*.tsx' --include='*.css' | grep -oE 'grained|halftone|misreg|scanline|deckled' | sort -u
# More than one distinct family is a failure. A texture opacity literal outside tokens.css is a failure:
grep -rnE 'texture-opacity:\s*0\.[0-9]+' src/ --include='*.css' | grep -v 'tokens.css\|index.css'
# An animated texture (any animation/transition on a texture class) is a failure:
grep -rnE 'animation|transition' src/ --include='*.css' | grep -iE 'grain|halftone|scanline|deckle|texture'
```

---

## §1 — Grain (paper)

A speck grain, tokenised. The colour matrix turns the noise into
discrete specks (alpha is the noise times nine, minus four), so the
grain reads at 1× inside the budget; untreated `feTurbulence` at
these opacities is a haze nobody sees.

```css
.grained { position: relative; isolation: isolate; }
.grained::after {
  content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 1;
  background-size: 200px 200px; opacity: var(--texture-opacity);
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 9 -4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E");
}
```

| Value | Number |
|---|---|
| Tile | `200px × 200px` |
| `baseFrequency` | `0.85` |
| `numOctaves` | `2` |
| Alpha matrix | `× 9 − 4` (last row `0 0 0 0 9 -4`) |
| Page-wide opacity | `≤ 0.08` |

On a dark ground the specks must be light: change the matrix's
first three rows to `0 0 0 0 1` so each speck is white, and keep the
opacity. One plate, one accent card, or the page at `0.08` or less
when the theme names grain.

**Bad vs Good:**

```css
/* Bad — §1: untreated turbulence at 0.08 is a haze; dark ground with dark specks is invisible */
.grained::after { background-image: url("data:image/svg+xml,…feTurbulence baseFrequency='0.85'…"); opacity: 0.08; }

/* Good — §1: the ×9−4 matrix makes discrete specks; dark ground flips the specks to white */
.grained::after { /* feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 9 -4' — light mode */ }
.dark .grained::after { /* first three rows '0 0 0 0 1' — white specks on the dark ground */ }
```

---

## §2 — Halftone (dot field)

A dot screen with a size token. Plate fills and section bands.
Never under or overlapping type. Dot in ink or one spot colour,
never the accent at full field strength.

```css
:root { --halftone-size: 12px; --halftone-dot: 1.5px; }
.halftone {
  background-image: radial-gradient(var(--color-ink) var(--halftone-dot), transparent var(--halftone-dot));
  background-size: var(--halftone-size) var(--halftone-size);
}
```

| Value | Number |
|---|---|
| Grid | `12px` (`--halftone-size`) |
| Dot | `1.5px` (`--halftone-dot`) |

**Bad vs Good:**

```tsx
// Bad — §2: a halftone field behind a paragraph; the dots compete with the letterforms
<section className="halftone"><p className="text-base">Body copy over a dot field.</p></section>

// Good — §2: halftone as a plate fill, type kept off it
<section><div className="halftone h-48 rounded-md" aria-hidden="true" /><p className="mt-4 text-base">Body copy below the plate.</p></section>
```

---

## §3 — Misregistration (chromatic echo)

Riso's signature, portable to any print-lineage page. Two copies of
one word, offset behind the ink, in the theme's declared spot inks.

```css
.misreg { position: relative; display: inline-block; isolation: isolate; }
.misreg::before, .misreg::after {
  content: attr(data-text); position: absolute; inset: 0; z-index: -1;
  white-space: nowrap; pointer-events: none;
}
.misreg::before { color: var(--color-accent); transform: translate(-2px, -2px); }
.misreg::after  { color: var(--color-accent-2, var(--color-focus)); transform: translate(2px, 2px); }
```

| Value | Number |
|---|---|
| Offset | `±2px` (range `1–3px`; more reads broken, not printed) |
| Words per page | One focal word, in the hero, never every heading |
| Motion | May settle once on load (≤ 0.5s), static under reduced motion; never loops |

The span is an inline block so the copies sit on the glyphs
whatever the heading's line-height, and they print behind the ink
so the word keeps its colour — only the fringes carry the echoes.
The echo colours are the theme's declared spot inks
(`--color-accent` and `--color-accent-2` here, or the theme's own
echo tokens).

**Bad vs Good:**

```tsx
// Bad — §3: every heading misregistered; the effect stops meaning anything
<h2><span className="misreg" data-text="Features">Features</span></h2>
<h2><span className="misreg" data-text="Pricing">Pricing</span></h2>

// Good — §3: one focal word in the hero, everything else flat
<h1>Printed <span className="misreg" data-text="weekly">weekly</span>, read daily.</h1>
```

---

## §4 — Scanline (CRT)

Arcade's recipe. The retro signal is atmosphere, never a drawn
monitor bezel.

```css
:root { --scanline: oklch(from var(--color-ink) l c h / 0.06); }
body::after {
  content: ""; position: fixed; inset: 0; z-index: var(--z-raised);
  pointer-events: none;
  background: repeating-linear-gradient(transparent 0 2px, var(--scanline) 2px 3px);
}
```

| Value | Number |
|---|---|
| Line pattern | Transparent `0–2px`, line `2–3px` (1 px line every 3 px) |
| Line alpha | `0.06` of ink |
| Scope | Arcade and arcade-adjacent pages only |

**Bad vs Good:**

```tsx
// Bad — §4: scanlines over a console page that has no arcade lineage, at an alpha that stripes the text
// Good — §4: scanlines on an arcade page only, 0.06 alpha, pointer-events none, text contrast re-measured on the result
```

---

## §5 — Deckle (paper edge)

For plates, tickets, and stubs on print-lineage pages. One edge,
one element class per page (a ticket edge, a stamp perforation).
Never on cards generally — it is an artifact, not a border style.

```css
.deckled {
  box-shadow: inset 0 0 0 1px var(--color-rule);
  mask-image: radial-gradient(6px at 0 50%, transparent 97%, black);
  mask-size: 12px 24px; mask-repeat: repeat-y; mask-position: left;
}
```

| Value | Number |
|---|---|
| Edge scallop | `6px` radial, `97%` transparent cutoff |
| Tile | `12px × 24px`, repeated vertically, left edge |
| Scope | One edge, one element per page |

**Bad vs Good:**

```tsx
// Bad — §5: every card deckled; the artifact becomes the border style
<div className="deckled rounded-lg border bg-card p-6">Card</div>
<div className="deckled rounded-lg border bg-card p-6">Card</div>

// Good — §5: one ticket stub carries the deckled edge; cards keep their 1px border
<article className="deckled rounded-md bg-card p-6">Ticket stub — one edge, one element.</article>
<div className="rounded-lg border border-border bg-card p-6">Card</div>
```

---

## §6 — Boundaries: texture is not glow, and not glass

Texture, glow, and glass are three different materials with three
different budgets. A surface carries at most one of them.

### Texture vs S18 (blurred glow / light blobs)

| | Texture (this file) | Glow (S18, banned) |
|---|---|---|
| What it is | A static print artifact: specks, dots, lines, a torn edge | A saturated colour field, blurred, behind content |
| Colour | Ink or one spot colour, at tokened opacity `≤ 0.08` page-wide | A saturated hue at `30%` opacity, large and soft-edged |
| Motion | Never animated | Often the page's only "effect" |
| Relation to text | Never above `0.05` under body text; halftone never overlaps type | Sits behind text and lowers its contrast |

A blurred colour blob is not "texture with a bigger blur" — it
adds a colour field, it has no print lineage, and it fails S18
whatever its opacity. If the page needs separation, the answer is
a `border-t border-border` rule, a `bg-muted` surface, or a 1 px
frame around a figure — not a blob, and not grain turned up until
it reads as a wash.

### Texture vs S24 (glass)

| | Texture (this file) | Glass (S24, `patterns/liquid-glass.md`) |
|---|---|---|
| What it is | A flat overlay on a surface | A material with frost, tint, and a press light |
| Blur | None — grain, dots, and lines are drawn sharp | Frost `3px` on a card, blur `12px` on a tinted control |
| Refraction | None | Clear glass bends a line, text, or flat colour shape behind it |
| Response | None — static under every state | A press light answers a press only, never hover or rest |
| Budget | One artifact family per page | At most 1 glass card and 3 glass controls per viewport, 0 on data-dense screens |

Grain over frost is two materials on one surface: never put a
texture overlay on a glass card or a glass control. A page picks
one material story — print artifacts or glass — and the other one
does not appear. Texture also never sits on a photograph: grain
over a photo reads as a dirty print, and a halftone over a photo
belongs to the image's own treatment, not to the page.

### Texture vs the page's one effect

A page has one effect budget: one artifact family (this file), or
one hero effect (`rules/design-tokens.md` §7, at most 1 per page),
or one glass hero — never two. A grain page with a canvas hero is
a page with two effects; one of them goes.

**Detect (boundaries):**

```bash
# Texture and glass on the same surface, or texture over a photo:
grep -rnE 'grained|halftone|misreg|scanline|deckled' src/ --include='*.tsx' | grep -iE 'glass|img|photo'
# Any match is a failure. A blurred blob behind text (S18) is a failure whatever its opacity:
grep -rnE 'blur-(2xl|3xl)|bg-(purple|blue|indigo|pink|fuchsia)-[0-9]{3}/[0-9]{2}' src/
```

---

## Checklist (run before handover)

- [ ] §0: exactly one artifact family on the page; opacity is a
  token (`--texture-opacity`), `≤ 0.08` page-wide, `≤ 0.15`
  scoped, `≤ 0.05` under body text, low-frequency wash `≤ 0.12`.
- [ ] §0: no animation on any texture; `pointer-events: none`
  and `aria-hidden="true"` on every overlay; no image requests
  for texture.
- [ ] §1–§5: the recipe's numbers are exact (grain `0.85` /
  `200px` / `×9−4`; halftone `12px` / `1.5px`; misregistration
  `±2px`, `1–3px`, one word in the hero; scanline `0–2px` /
  `2–3px` at `0.06`; deckle `6px` / `12×24px`, one edge, one
  element).
- [ ] §6: no texture on a glass surface, no texture over a
  photograph, no blurred blob passed off as texture, and no
  second effect on a textured page.
- [ ] Contrast re-measured on the textured result for every
  text/background pair (`rules/design-tokens.md` §5); the page
  earns texture by print lineage or by a preset that names one.
