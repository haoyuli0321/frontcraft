# Section grounds

A section ground is a background treatment that changes at the section
edge: one section carries a wash, a light, a rule grid, a dot field, or
rising rings, and the next section is flat again. Grounds are how a
technical page gets a sense of place without a photograph, an
illustration, or a gradient wash — they are drawn from the page's own
tokens, in the page's own accent hue, and they never touch the copy.

This pattern covers the five soft grounds only: **mist, halo, ruled,
dots, arcs**. They are the only grounds frontcraft takes. The hard
grounds (grain, dusk, band, field, photo, horizon, deep) and the moving
ground (liquid) are not taken: they duplicate `patterns/texture.md`
and D16 glass, or they break the motion budget. The ground tokens are
taken; the sixteen-ground catalogue is not. See D21.

## 1. Scope: tech pages only

A ground is dealt only to a page whose subject is technical — a
developer tool, a data product, a survey system, a console. A product,
service, or place page that is not technical gets flat token colours
only: no wash, no light, no grid, no dots, no rings, no glass on the
section background.

A product page with a technical subject counts as tech. Fieldnotes is
the worked example: a trail-survey notebook system whose companion app
exports GeoJSON, SVG, and PDF — the page is dealt as tech, and its two
grounds are mist and arcs. The reasoning is recorded in that example's
`CHECKS.md`; a ground on a non-tech page is a rule violation, not a
judgement call.

## 2. The ground tokens

Every ground is drawn from the project's own tokens. Never a hex or an
OKLCH literal copied from another project; the hue always comes from
the project's accent.

| Token | Light theme | Dark theme |
|---|---|---|
| `--ground-hue` | a light tint of the accent hue: L 0.80–0.90, C ≤ 0.075 | a deep tone of the accent hue: L 0.20–0.30, C ≤ 0.075 |
| `--ground-hue-2` | same lightness, hue +30° | same lightness, hue +30° |
| `--ground-hue-3` | same hue as `--ground-hue`, L −0.07 | same hue as `--ground-hue`, L −0.07 |
| `--ground-k` | wash strength, default 1, never above 1 | same |
| `--ground-k-lines` | line strength (rules, dots, rings), default 1, never above 1 | same |
| `--halo-x`, `--halo-y` | halo centre, default 50% / 38% | same |

The tint direction is the load-bearing detail. On light, the wash hue
is a **light** tint: at 48% strength it darkens a muted section by
about 0.1 L, and body text keeps 12:1. On dark, the wash hue is a
**deep** tone: at 48% strength it lifts a dark section by about 0.05 L,
and muted text keeps 6.8:1. A light tint on a dark ground is forbidden
— at 48% strength it leaves muted text at 1.15:1 and body text at
2.85:1 (§6). If the accent is near-white on dark, the wash hue is a
deep tone of the data colour, never the near-white accent itself.

## 3. The five recipes

All five grounds are static: no motion, no animation, no
reduced-motion branch. A ground is a `::before` layer (ruled adds a
`::after` for the grid), positioned behind the content, never a utility
in markup, never on a card. The shared base:

```css
.ground {
  position: relative;
  isolation: isolate;
  overflow: clip;
}
.ground::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  /* Soft 120px fade top and bottom: the ground never hard-stops. */
  mask-image: linear-gradient(
    to bottom, transparent, #000 120px,
    #000 calc(100% - 120px), transparent
  );
}
```

### 3.1 mist — a colour wash

Role: hero or body. Use on a section head, a feature list, or any
section that needs a little colour without a picture.

```css
.ground-mist::before {
  background:
    radial-gradient(54% 70% at 4% 6%,
      color-mix(in oklch, var(--ground-hue) calc(42% * var(--ground-k)), transparent), transparent),
    radial-gradient(46% 62% at 98% 16%,
      color-mix(in oklch, var(--ground-hue-2) calc(48% * var(--ground-k)), transparent), transparent),
    radial-gradient(64% 64% at 66% 116%,
      color-mix(in oklch, var(--ground-hue) calc(24% * var(--ground-k)), transparent), transparent),
    radial-gradient(34% 46% at 22% 104%,
      color-mix(in oklch, var(--ground-hue-3) calc(18% * var(--ground-k)), transparent), transparent);
}
```

Four radial washes in two neighbouring hues, strongest 48%, weakest
18%. The two lower washes sit below the fold (116% / 104%), so the
wash reads as light falling from the top corners, not a frame. The
wash is behind the text at every point; the worst case — body text over
the strongest radial — is computed in §6.

### 3.2 halo — a light behind the heading

Role: hero, body, or close. Use for a centred statement: a heading, a
few lines, one button. Move the light to the heading with `--halo-x`
and `--halo-y` (default 50% / 38%).

```css
.ground-halo::before {
  background:
    radial-gradient(34% 40% at var(--halo-x) var(--halo-y),
      color-mix(in oklch, var(--ground-hue) calc(30% * var(--ground-k)), transparent), transparent),
    radial-gradient(70% 76% at var(--halo-x) var(--halo-y),
      color-mix(in oklch, var(--ground-hue) calc(15% * var(--ground-k)), transparent), transparent),
    radial-gradient(30% 34% at calc(var(--halo-x) + 18%) calc(var(--halo-y) + 16%),
      color-mix(in oklch, var(--ground-hue-2) calc(32% * var(--ground-k)), transparent), transparent);
}
```

Three radials, strongest 32%. The light is a tint, not a spotlight:
it never brightens the background past the point where muted text
still holds 4.5:1 (§6).

### 3.3 ruled — a fine grid at the container edges

Role: hero or body. Use for a centred hero or a statement section
carrying one large visual. Never over a table, pricing, a list, or any
section that already has its own row rules — the grid is the page's
frame, never a second system across it.

```css
.ground-ruled::before {
  background: radial-gradient(50% 44% at 50% 0%,
    color-mix(in oklch, var(--ground-hue) calc(20% * var(--ground-k)), transparent), transparent);
}
.ground-ruled::after {
  content: "";
  position: absolute;
  z-index: -1;
  top: 0; bottom: 0;
  pointer-events: none;
  box-sizing: border-box;
  --rule: color-mix(in oklch, var(--foreground) calc(8% * var(--ground-k-lines)), transparent);
  --cell: 72px; /* 48px at 767px and below */
  left: max(var(--pad), calc((100% - var(--container)) / 2));
  right: max(var(--pad), calc((100% - var(--container)) / 2));
  border-right: 1px solid var(--rule);
  background:
    linear-gradient(90deg, var(--rule) 1px, transparent 1px) 0 0 / var(--cell) var(--cell) space repeat,
    linear-gradient(var(--rule) 1px, transparent 1px) 0 0 / var(--cell) var(--cell) repeat;
  mask-image:
    linear-gradient(to bottom, transparent, #000 120px, #000 calc(100% - 120px), transparent),
    radial-gradient(ellipse 120% 90% at 50% 40%, #000 30%, transparent 92%),
    radial-gradient(ellipse 46% 34% at 50% 38%, transparent 40%, #000 100%);
  mask-composite: intersect;
}
```

The grid is 1px rules in ink at 8%, cells 72px (48px on small
screens), first rule on the container's left edge, last rule on its
right edge. `--pad` and `--container` are the project's own container
tokens (the page's side padding and max content width); a project
without them uses the section's horizontal padding and max-width
values instead. The mask leaves a hole behind the heading (the 46%×34%
ellipse is transparent at its centre), so no rule ever crosses a line
of copy, and the grid fades toward the top and bottom.

### 3.4 dots — a dot field in the margins

Role: body, proof, or hero. Use for a centred section with a row of
numbers, a logo row, or an integrations section: the dots live in the
margins and the corners, the words sit in the clear centre.

```css
.ground-dots::before {
  background:
    radial-gradient(34% 46% at 6% 34%,
      color-mix(in oklch, var(--ground-hue) calc(16% * var(--ground-k)), transparent), transparent),
    radial-gradient(30% 40% at 96% 70%,
      color-mix(in oklch, var(--ground-hue-2) calc(24% * var(--ground-k)), transparent), transparent),
    radial-gradient(circle at 11px 11px,
      color-mix(in oklch, var(--foreground) calc(26% * var(--ground-k-lines)), transparent) 1.15px,
      transparent 1.9px) 0 0 / 22px 22px;
  mask-image:
    linear-gradient(to bottom, transparent, #000 120px, #000 calc(100% - 120px), transparent),
    radial-gradient(ellipse 58% 70% at 50% 40%, transparent 24%, #000 78%);
  mask-composite: intersect;
}
```

Two light pools (16% / 24%) plus a dot lattice: 1.15px dots in ink at
26%, on a 22px tile. The mask is a hole in the middle — transparent
over the central 24% of the ellipse, visible toward the edges — so no
line of body copy ever sits on the dots.

### 3.5 arcs — rings rising from below

Role: close or footer only. Use for the closing CTA, or the section
above the footer: heading and button over rings that rise from the
bottom edge.

```css
.ground-arcs {
  /* The rings need room under the words: a minimum height, not more
     padding, so the section's gaps stay the page's. */
  min-height: clamp(420px, 36vw, 540px);
  display: grid;
  align-content: center;
}
.ground-arcs::before {
  background:
    radial-gradient(56% 56% at 50% 100%,
      color-mix(in oklch, var(--ground-hue) calc(22% * var(--ground-k)), transparent), transparent),
    radial-gradient(30% 40% at 78% 100%,
      color-mix(in oklch, var(--ground-hue-2) calc(24% * var(--ground-k)), transparent), transparent),
    repeating-radial-gradient(circle at 50% 140%,
      transparent 0 79px,
      color-mix(in oklch, var(--foreground) calc(22% * var(--ground-k-lines)), transparent) 79px 80px);
  mask-image:
    linear-gradient(to bottom, transparent, #000 120px, #000 calc(100% - 120px), transparent),
    radial-gradient(ellipse 84% 94% at 50% 100%, #000 30%, transparent 82%);
  mask-composite: intersect;
}
```

Two light pools (22% / 24%) plus 1px rings in ink at 22%, one ring
every 80px, centred 40% below the section so the rings rise. The mask
fades the rings toward the top: at the section's vertical middle the
rings are at 10.5% of their strength, so the heading and the paragraph
sit in the clear zone (§6). The words are centred — arcs is the
page's one centred section (S11).

## 4. Deal discipline

A page is dealt grounds the way a hand is dealt cards: few, and never
twice.

| # | Rule |
|---|---|
| 1 | At most **2 dealt grounds per page**, beyond the ground tokens themselves. |
| 2 | Each ground is used **once**. The same ground on two sections is a repeat, not a motif. |
| 3 | Never on a **card**. A ground goes on a section, never on a card element. |
| 4 | Never two **strong** neighbours. (All five soft grounds are weight 1, calm, so two soft grounds may neighbour; the rule bites when a future ground is heavier.) |
| 5 | At most **one loud** ground per page. (All five are calm, so a page of two soft grounds has no loud ground.) |
| 6 | Never two **mutual avoids** adjacent. See the table in §5. |
| 7 | A soft ground fades **120px** into the page at the top and bottom (§3 base). No hard edge, no border-top or rule added to mark the change. |

"Adjacent" means neighbouring sections. Two grounds that are not
neighbours are unconstrained by rule 6, but rules 1–2 still cap the
page at two grounds, each once.

## 5. Pairs and avoids among the five

| Ground | Pairs with | Avoids |
|---|---|---|
| mist | ruled, dots, arcs | halo |
| halo | ruled, dots | mist, arcs |
| ruled | mist, halo | dots, arcs |
| dots | mist, halo | ruled, arcs |
| arcs | mist | halo, ruled, dots |

Allowed adjacent pairs: mist+ruled, mist+dots, mist+arcs,
halo+ruled, halo+dots. Forbidden adjacent pairs: mist+halo,
halo+arcs, ruled+dots, ruled+arcs, dots+arcs. The pattern is not
symmetric by accident: mist and arcs are the two grounds that can
close a page, and they are the only pair that may neighbour a closing
ground — arcs pairs with mist and with nothing else.

## 6. Contrast contract

Body text holds **7:1** on every ground; secondary text holds
**4.5:1**. The ratio is measured on the ground result — the text colour
over the washed, ringed, or dotted background at its worst point —
never on the flat token underneath. Compute it the §5.2 way
(OKLCH → linear sRGB → WCAG 2.2) and record the table in the
example's `CHECKS.md`. A ground whose worst point fails is not
shipped, however good it looks.

### Light — Fieldnotes demo (measured)

| Ground | Pair | Ratio | Floor |
|---|---|---|---|
| mist on `#features` (muted base), strongest radial 48% | body | 12.27:1 | 7:1 |
| mist, strongest radial 48% | secondary | 5.79:1 | 4.5:1 |
| mist, 48%+42% overlap (upper bound, both radials at full strength) | body / secondary | 11.57:1 / 5.46:1 | 7:1 / 4.5:1 |
| arcs on `#order` (background base), ring line | body / secondary | 14.36:1 / 6.78:1 | 7:1 / 4.5:1 |
| arcs, light pools | body / secondary | 14.27:1 / 6.74:1 | 7:1 / 4.5:1 |
| arcs, ring with the mask removed (bound) | secondary | 5.74:1 | 4.5:1 |

The flat baselines for reference: body on muted 13.80:1, secondary
on muted 6.51:1. The mist wash costs secondary text 6.51:1 → 5.79:1
and still clears the floor. On light, even the unmasked ring clears
it — the mask is not load-bearing for contrast on light.

### Dark — worked example (Dark Technical tokens, §3)

| Ground | Pair | Ratio | Floor |
|---|---|---|---|
| mist, deep-tone hues L 0.25 at 48% | body / secondary | 16.86:1 / 6.79:1 | 7:1 / 4.5:1 |
| arcs ring, full strength (bottom of the section) | secondary | 3.49:1 | 4.5:1 — **fails** |
| arcs ring at the section's vertical middle (mask 10.5%) | secondary | 5.39:1 | 4.5:1 |
| arcs ring at y = 66% (mask 16.8%) | secondary | 4.59:1 | 4.5:1 — the boundary |
| arcs ring, mask removed | secondary | 1.54:1 | 4.5:1 — **fails** |

Two dark rules follow from the numbers. First, the wash hue on dark
is a deep tone (L 0.20–0.30): a light tint at 48% over a dark ground
leaves secondary text at 1.15:1 and body text at 2.85:1 — both fail,
and no strength fixes it, because the tint lifts the background
itself. Second, on dark, arcs is a **button-only bottom third**: muted
text sits at or above y = 66% of the section, where the mask has cut
the rings to a ratio of 4.59:1 or better; the bottom third holds only
solid buttons, whose own fill is unaffected by the rings behind them.
On dark the mask is load-bearing — without it, a ring line under
secondary text is 1.54:1.

## 7. Boundaries

- **S01 (gradient wash).** A ground is not a gradient wash. The ban
  is on a two-stop linear gradient used as decoration; a ground is
  four to six radial washes in two neighbouring hues with a 120px
  fade, and the linear gradient appears only as the edge fade. A
  `linear-gradient` with two colour stops as a section background is
  still S01, ground or not.
- **patterns/texture.md §6 (one material story).** Grounds are section
  backgrounds, not textures and not glass. A page picks one material
  story; a grounded section is not also a paper or glass section, and
  the section's cards keep flat opaque fills — no glass card on a
  grounded section, because the wash would show through the glass and
  change the card's backdrop.
- **S24 (glass).** Glass is a card surface; grounds are section
  backgrounds. The two never share an element, and a ground never uses
  `backdrop-filter` or `backdrop-blur` — the wash is painted on
  `::before`, behind the content, not filtered over it.
- **S11 (rhythm).** A ground never changes a section's height or
  padding. Arcs is the one exception, and it is the ground's own spec:
  the `clamp(420px, 36vw, 540px)` minimum height is part of the arcs
  recipe, not added padding. The source system gives every soft ground
  a screen-high minimum; frontcraft does not adopt that — a ground
  takes the section's own height, because the page's rhythm is the
  layout authority and the ground is a background treatment.
- **S09 (motion).** All five grounds are static. There is no
  reduced-motion branch to write, because there is nothing moving.
  (The moving ground, liquid, is not taken, for exactly this reason.)
- **S27 (openings).** A ground is not an opening. The first screen
  earns attention with the hero; a ground on the hero must not carry
  the opening by itself.

## 8. Detect

```bash
# distinct grounds on the page: at most 2, each used once
grep -rhoE 'ground-(mist|halo|ruled|dots|arcs)' src/ --include='*.tsx' | sort | uniq -c
# a ground on a card: 0
grep -rn 'ground-' src/ --include='*.tsx' | grep -i 'card'
# a ground built with backdrop-filter: 0 (S24 — grounds are painted, not filtered)
grep -rn 'backdrop-blur\|backdrop-filter' src/ --include='*.tsx' --include='*.css'
# a two-stop linear gradient as a section background: 0 (S01) — the only
# linear-gradients are the 120px edge-fade masks, which always contain 120px
grep -rn 'linear-gradient(' src/index.css | grep -v '120px'
```

The pairs table (§5) and the per-page cap (§4) are checked by
reading the two grounded sections in order; the contrast table is
checked in `CHECKS.md`. Visual check at 1440px and 390px: the wash
reads as light, not as a panel; the ground changes at the section
edge with no added rule.

## 9. Worked example: Fieldnotes

`examples/editorial-landing` (the Fieldnotes product page) carries
the demo: **mist on `#features`, arcs on `#order`**. Two grounds,
each once, an allowed adjacent pair (mist+arcs, §5) — and they are
not neighbours anyway: `#compare` sits between them. The section's
cards keep their flat `bg-card` fill; no glass on a grounded section.
The contrast table is in that example's `CHECKS.md` (§6 values above),
measured the §5.2 way.

Why those two: mist is the wash a feature list wants — the section
already has a muted base, and the wash gives it a little colour
without a picture. Arcs is the closing ground — `#order` is the
page's one centred section (S11), heading and one button over rings
that rise from the bottom, and the `clamp(420px, 36vw, 540px)`
minimum height is the only height the ground adds. The tech-scope
reasoning (§1) is recorded in the example's `CHECKS.md`.

Halo, ruled, and dots are documented here with full recipes but are
not demoed visually in any example yet — that is a known gap, not a
decision. A second demo (a centred statement for halo, a hero for
ruled, a proof row for dots) is the obvious next step if a page needs
one; it is not built here because no existing example needs it.
