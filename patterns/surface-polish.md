# frontcraft — Surface polish

> Exact values for nested-surface radius, shadows, image outlines,
> icon strokes, and optical alignment. Every value below is exact,
> not a range to approximate: a `1.5px` stroke is not `2px`, and a
> ring at `oklch(0 0 0 / 0.06)` is not one at `0.10`. The optical
> nudges and the concentric-padding cutoff are the exceptions — they
> are starting points, judged by eye.
>
> This file fixes *values*. It does not change *where* a treatment
> is allowed: shadows stay overlays-only and hover-only per
> `rules/design-tokens.md` §6.2 and S12 in `rules/anti-slop.md`
> (resting cards have no shadow; at most 2 non-none shadow classes
> per page), radius stays on the one `--radius` family per
> `rules/design-tokens.md` §6.1, and contrast for every text pair
> is still computed per `rules/design-tokens.md` §5. A surface that
> is polished and wrong about its role is still wrong.
>
> **The rules every recipe obeys:**
>
> - One detail done two ways on one page is a failure; a deliberate
>   project-wide convention (for example a style with no shadows at
>   all) is a preference, not a failure.
> - A shadow ring is never the only edge: every shadow recipe below
>   is paired with `border: 1px solid transparent`, so the edge
>   survives in forced-colors mode, where every `box-shadow` is
>   removed.
> - Dark mode is not light mode inverted: drop shadows are removed
>   and only the ring stays (see §2). A dark surface that keeps a
>   light-mode drop shadow reads as glow.

---

## §1 — Concentric radius: outer = inner + padding + border

Where nested surfaces share a visible, even inset, the outer radius
is the inner radius plus the padding plus any border width:

```css
/* outerRadius = innerRadius + padding + borderWidth */
--radius-outer: calc(var(--radius-inner) + var(--surface-padding) + var(--surface-border-width));
```

| Quantity | Value |
|---|---|
| Formula | `outer = inner + padding + borderWidth` |
| Cutoff | Padding above `24px`, or deliberately asymmetric padding |
| Past the cutoff | Treat the layers as two separate surfaces; each keeps its own radius token |

**Why:** two nested surfaces with the same radius do not look
concentric — the outer corner reads tighter than the inner one,
because the padding between them is not accounted for. Adding the
padding (and the border width) back makes the two corners run
parallel, so the inset looks even all the way round. Past `24px`
of padding the formula produces a corner so large it stops reading
as the same surface; at that point the layers are separate surfaces
and each keeps its own token.

**Snap to the token scale.** The formula gives a computed value;
the radius actually used is the nearest step of the project's
`--radius` family (`rules/design-tokens.md` §6.1: `--radius-sm`,
`--radius-md`, `--radius-lg`, `--radius-xl`, all derived from one
`--radius`). A computed value that is not on the scale is never
written as an arbitrary `rounded-[Npx]` — snap to the nearest step
and record the snap in a comment.

**Bad vs Good:**

```tsx
// Bad — §1: parent and child share rounded-lg; the inset is uneven
<div className="rounded-lg border border-border bg-card p-6">
  <div className="rounded-lg bg-muted p-4">Inner block</div>
</div>
```

```tsx
// Good — §1: outer radius = inner radius + padding + border
// Inner block: rounded-md (6px). Padding p-6 (24px), border 1px.
// Outer = 6 + 24 + 1 = 31px, snapped to the nearest scale step;
// the snap is recorded here, not written as rounded-[31px].
<div className="rounded-xl border border-border bg-card p-6">{/* outer: inner 6px + padding 24px + border 1px, snapped to --radius-xl */}
  <div className="rounded-md bg-muted p-4">Inner block</div>
</div>
```

**Detect:**

```bash
# A padded parent and child with the same rounded-* class: the outer radius was not computed.
grep -rnE 'rounded-(sm|md|lg|xl)' src/components/ src/app/ | head -40
# Manual: for each nested pair, check outer == inner + padding + borderWidth (snapped to the token scale).
# A nested pair whose padding is above 24px or asymmetric and still shares one radius family is a failure.
```

---

## §2 — Shadow recipes: one ring, two soft layers (light); ring only (dark)

Shadows are for elevation, borders are for structure. Where a
border exists only to create depth, the layered shadow below
replaces it. Keep real borders on dividers, separators, table
cells, selected states, and form inputs — an input's boundary needs
3:1 non-text contrast, and a shadow ring is not a substitute for it.

### Light mode — three layers, in this order

| Layer | Value | Job |
|---|---|---|
| Ring | `0 0 0 1px oklch(0 0 0 / 0.06)` | The edge: a 1 px hairline that defines the surface |
| Soft 1 | `0 1px 2px -1px oklch(0 0 0 / 0.06)` | The contact shadow, tight and light |
| Soft 2 | `0 2px 4px 0px oklch(0 0 0 / 0.04)` | The lift, wider and fainter |

```css
/* Light-mode polish shadow — the full three-layer value, in order. */
--shadow-polish: 0 0 0 1px oklch(0 0 0 / 0.06),
  0 1px 2px -1px oklch(0 0 0 / 0.06),
  0 2px 4px 0px oklch(0 0 0 / 0.04);
```

This is the polish form of the small elevation in
`rules/design-tokens.md` §6.2 (`shadow-sm`): the polish recipe
defines the small elevation's exact layers. It is used only where
§6.2 already permits a shadow — a floating element at the small
elevation, or a link card raised on hover, which takes §6.2's
`shadow-md` value (the medium and large elevations keep their own
§6.2 values; the polish recipe does not redefine them). It never
adds a shadow to a resting card (S12).

### Dark mode — ring only

| State | Value | Job |
|---|---|---|
| Rest / default | `0 0 0 1px oklch(1 0 0 / 0.08)` | One white ring, no drop shadow |
| Hover | `0 0 0 1px oklch(1 0 0 / 0.13)` | The same ring, stronger — the alpha is the only change |

```css
/* Dark-mode polish shadow: the ring is the whole shadow. */
--shadow-polish-dark: 0 0 0 1px oklch(1 0 0 / 0.08);
--shadow-polish-dark-hover: 0 0 0 1px oklch(1 0 0 / 0.13);
```

A drop shadow on a dark surface reads as glow, not depth. Dark
elevation is lightness (a card one step lighter than its canvas)
or an inset hairline — never a blurred black shadow. The hover
change is the ring alpha `0.08 → 0.13`; no blur, no spread, no
second layer is added on hover.

### The transparent border under every ring

Forced-colors mode removes every `box-shadow`. A surface whose only
edge is a shadow ring loses its edge entirely there. Every surface
that uses the ring recipe also carries:

```css
/* Under the shadow ring, always: the edge forced-colors mode draws. */
border: 1px solid transparent;
```

The transparent border costs nothing in normal rendering (the ring
draws the visible edge) and is the only edge forced-colors mode
keeps. A ring with no border beside it is a failure.

**Bad vs Good:**

```tsx
// Bad — §2: a bare ring with no transparent border; a dark drop shadow that reads as glow
<div className="rounded-lg bg-card p-6 shadow-[0_0_0_1px_oklch(0_0_0/0.06),0_1px_2px_-1px_oklch(0_0_0/0.06),0_2px_4px_0px_oklch(0_0_0/0.04)]">
  Card
</div>
<div className="dark rounded-lg bg-card p-6 shadow-lg">Card on dark</div>
```

```tsx
// Good — §2: ring recipe + transparent border, on a floating overlay (never a resting card — S12)
// tokens.css: --shadow-polish holds the three-layer light value;
// .dark --shadow-polish holds 0 0 0 1px oklch(1 0 0 / 0.08).
<Popover.Content className="rounded-lg border border-transparent bg-popover p-4 shadow-[var(--shadow-polish)]">
  Floating panel
</Popover.Content>
```

**Detect:**

```bash
# A shadow ring with no border beside it:
grep -rnE 'box-shadow: 0 0 0 1px|shadow-\[0_0_0_1px' src/ --include='*.tsx' --include='*.css'
# For each match, the same element must also carry border: 1px solid transparent (or border-transparent).
# A dark-mode drop shadow (any blur/spread layer under .dark) is a failure:
grep -rnE 'shadow-(sm|md|lg|xl|2xl)' src/ --include='*.tsx' | grep -i dark
# Manual: in dark mode, every elevated surface shows the ring only (0.08, hover 0.13).
```

---

## §3 — Image outlines: 1 px, inset 1 px, pure black or white

Content images get a `1px` outline inset by `1px`. The outline
colour is pure black in light mode and pure white in dark mode —
never a palette near-black, never a tinted neutral, never the
accent colour, because the tint shows as a coloured fringe on the
image edge.

| Mode | Value |
|---|---|
| Light | `1px` outline, inset `1px`, `oklch(0 0 0 / 0.1)` |
| Dark | `1px` outline, inset `1px`, `oklch(1 0 0 / 0.1)` |

```css
/* Content image outline — same rule in both modes, colour flipped. */
.img-outline {
  outline: 1px solid oklch(0 0 0 / 0.1);
  outline-offset: -1px;
}
.dark .img-outline {
  outline-color: oklch(1 0 0 / 0.1);
}
```

Skip transparent artwork such as logos and illustrations — an
outline around a transparent shape draws a box the artwork does
not have. The outline is for photographs and raster content images
with real edges.

**Bad vs Good:**

```tsx
// Bad — §3: a tinted neutral outline fringes the photo edge
<img src="/roast.jpg" alt="Roast 04 beans" className="rounded-md outline outline-1 outline-zinc-300" />
```

```tsx
// Good — §3: pure black at 0.10, inset 1px; dark mode flips to pure white at 0.10
<img src="/roast.jpg" alt="Roast 04 beans" className="img-outline rounded-md" />
```

**Detect:**

```bash
# Any outline colour that is not pure black/white at 0.10:
grep -rnE 'outline-(slate|zinc|gray|neutral|stone|amber|blue)-|outline-\[#' src/ --include='*.tsx' --include='*.css'
# 0 matches required. The only allowed image-outline values are oklch(0 0 0 / 0.1) and oklch(1 0 0 / 0.1).
grep -rnE 'outline.*oklch\(0 0 0 / 0\.1\)|outline.*oklch\(1 0 0 / 0\.1\)' src/ --include='*.css'
```

---

## §4 — Icon stroke tracks text weight

An icon's rendered stroke tracks the weight of the text beside it.
One icon library per surface; every icon uses `currentColor` and
takes hover, selected, and disabled states from CSS colour and
opacity, never from separate assets.

| Text weight | Rendered stroke |
|---|---|
| 400 | `1.5px` |
| 500–600 | `2px` |
| 700 | `2.5px` |

The table is in **rendered** pixels — the stroke as it appears on
screen, not the number written in the SVG. A 24 px-grid icon drawn
at `strokeWidth={2}` and rendered at 16 px shrinks its stroke to
about `1.33px` (`2 × 16 / 24`), which reads thinner than the 400
row of the table. Two fixes, pick one per project:

- `absoluteStrokeWidth` (Lucide): the stroke stays `2px` whatever
  the rendered size; or
- `vector-effect="non-scaling-stroke"` on the SVG path: the stroke
  is not scaled with the icon.

```tsx
// Stroke stays 2px at any rendered size — pick one of the two lines.
<Icon size={16} strokeWidth={2} absoluteStrokeWidth />
<svg viewBox="0 0 24 24" width="16" height="16"><path vectorEffect="non-scaling-stroke" strokeWidth={2} d="…" /></svg>
```

### Inline icon size

An icon that sits inside a line of text is `1em`–`1.25em` of the
neighbouring text — it scales with the text it accompanies, never a
fixed pixel size that drifts from its line.

### Outline is the default, fill marks the active state

Icons are outline by default. The filled variant marks the active
or selected state (a filled bookmark, a filled star) — fill is a
state, not a second icon style. A surface that mixes outline and
filled icons for the same state is a failure.

### RTL: mirror only direction icons

Under `dir="rtl"`, mirror only the icons whose meaning follows
reading direction: back/forward arrows, send, reply, undo. Do not
mirror logos, checkmarks, clocks, or play buttons — a play triangle
points the same way in both directions, and a mirrored logo is a
different logo.

**Bad vs Good:**

```tsx
// Bad — §4: 700-weight heading beside a 1.5px icon; a 24px-grid icon shrunk to 16px with a 1.33px stroke
<h2 className="text-2xl font-bold"><BackIcon className="h-4 w-4" strokeWidth={1.5} /> Back</h2>
```

```tsx
// Good — §4: stroke 2.5px beside 700-weight text; absoluteStrokeWidth keeps 2px at 16px
<h2 className="flex items-center gap-2 text-2xl font-bold">
  <BackIcon className="h-4 w-4" strokeWidth={2.5} absoluteStrokeWidth aria-hidden="true" /> Back
</h2>
```

**Detect:**

```bash
# Icons beside 700-weight text with a stroke below 2.5px, and 24px-grid icons rendered at 16px without absoluteStrokeWidth:
grep -rnE 'strokeWidth=\{?[12](\.5)?\}?' src/ --include='*.tsx' | head -40
# Manual: for each match, check the neighbouring text weight against the §4 table,
# and check that a 16px render of a 24px-grid icon carries absoluteStrokeWidth or vector-effect="non-scaling-stroke".
# Fill colour literals inside an icon SVG are a failure (icons use currentColor):
grep -rnE 'fill="#[0-9a-fA-F]{3,8}"|stroke="#[0-9a-fA-F]{3,8}"' src/ --include='*.tsx'
```

---

## §5 — Optical alignment: nudge by eye, by 2 px

Geometric centering looks off in two places. Both nudges are
starting points, judged by eye against the rendered result — the
numbers below are where to start, not values to defend.

| Case | Nudge |
|---|---|
| Button with an icon | `2px` less padding on the icon side than on the text side |
| Play triangle | Shift `2px` toward its tip (the triangle's visual centre sits behind its geometric centre) |

```tsx
// Good — §5: the icon side gives back 2px, so the label (not the box) reads centred
<button className="inline-flex h-10 items-center gap-2 rounded-md bg-primary pl-3 pr-4 text-sm font-medium text-primary-foreground">
  <PlayIcon className="h-4 w-4 translate-x-[2px]" aria-hidden="true" /> Play episode
</button>
```

**Detect:** visual, at 1440 px and at 390 px. A button whose icon
side and text side carry equal padding and whose label reads
off-centre, or a play triangle that reads shifted away from its
tip, is a failure. Fix asymmetric glyphs in the SVG itself — do
not compensate with a margin on every use site.

---

## §6 — Hover only on hover-capable pointers

Hover-only styling sits behind `@media (hover: hover)`. On touch,
`:hover` latches after a tap and reads as a stuck selected state.

```css
/* Plain CSS :hover always sits behind the media query. */
@media (hover: hover) {
  .row:hover { background-color: var(--muted); }
}
```

Tailwind v4's `hover:` variant already compiles under that query;
Tailwind v3's does not — in a v3 project, wrap the hover rule in
the query by hand. Where a control draws its own pressed state,
set `-webkit-tap-highlight-color: transparent` so the default grey
flash does not double it. Hover feedback itself stays inside S13:
background-colour or opacity only, over 0.2 s, no scale, no shadow
change.

**Bad vs Good:**

```tsx
// Bad — §6: plain-CSS :hover outside the media query (Tailwind v3 project); the hover latches on touch
.row:hover { background-color: var(--muted); }
```

```tsx
// Good — §6: the hover rule is gated, so touch never sees a stuck state
@media (hover: hover) {
  .row:hover { background-color: var(--muted); }
}
```

**Detect:**

```bash
# Plain-CSS :hover outside @media (hover: hover), and Tailwind v3 hover: utilities:
grep -rnE ':hover' src/ --include='*.css' | grep -v 'hover: hover'
# In a Tailwind v3 project, every remaining :hover match must sit inside a @media (hover: hover) block.
```

---

## §7 — Contain scroll inside overlays

Scrollable dialogs, drawers, menus, and side panels get
`overscroll-behavior: contain`, so scrolling past their end never
scrolls the page behind them.

```tsx
// Good — §7: the dialog's scroll is contained; the page behind it never moves
<Dialog.Content className="max-h-[80vh] overflow-y-auto overscroll-contain rounded-lg border border-border bg-card p-6">
  …
</Dialog.Content>
```

**Detect:**

```bash
# Every scrollable overlay must carry overscroll-behavior: contain:
grep -rnE 'overflow(-y)?-auto' src/ --include='*.tsx' | grep -iE 'dialog|drawer|menu|panel|popover|select'
# For each match, the same element must also carry overscroll-contain. A match without it is a failure.
```

---

## Checklist (run before handover)

- [ ] §1: every nested surface pair satisfies `outer = inner +
  padding + borderWidth`, snapped to the `--radius` scale; padding
  above `24px` or asymmetric padding is treated as two separate
  surfaces.
- [ ] §2: light shadow is the three-layer recipe in order; dark
  mode keeps the ring only (`0.08`, hover `0.13`); every ring is
  paired with `border: 1px solid transparent`; no shadow on a
  resting card (S12 stands).
- [ ] §3: content images carry a `1px` outline inset `1px`,
  `oklch(0 0 0 / 0.1)` light / `oklch(1 0 0 / 0.1)` dark; no
  palette near-black, tinted neutral, or accent outline.
- [ ] §4: icon stroke matches the neighbouring text weight
  (`400 → 1.5px`, `500–600 → 2px`, `700 → 2.5px`, rendered px);
  24 px-grid icons at 16 px use `absoluteStrokeWidth` or
  `vector-effect="non-scaling-stroke"`; inline icons are
  `1em`–`1.25em`; outline is default, fill marks active; RTL
  mirrors direction icons only.
- [ ] §5: icon-side button padding is `2px` less than the text
  side; play triangles shift `2px` toward the tip.
- [ ] §6: hover-only styling sits behind `@media (hover: hover)`;
  Tailwind v3 projects wrap it by hand.
- [ ] §7: every scrollable overlay carries
  `overscroll-behavior: contain`.
