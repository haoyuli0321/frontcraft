# frontcraft — Container Queries

> A component's correct layout depends on the slot it occupies,
> not the window it happens to be in. Media queries lay out the
> page; container queries lay out the component. This file is
> the component-responsiveness contract: which query owns which
> decision, the containment rules that silently break generated
> code, and how a component is verified in more than one slot.
>
> Sources (read 2026-12-13): MDN container-query documentation
> (mdn/content — facts extracted, prose not copied), browser
> support from mdn/browser-compat-data (CC0) and
> web-platform-dx/web-features (Apache-2.0). Size container
> queries and container units: Chrome/Edge 105–106, Safari 16,
> Firefox 110 — Baseline widely available since 2025-08-14, safe
> as a default. Style queries on custom properties are newer
> (Chrome/Edge 111, Safari 18, Firefox 151; Baseline newly
> available 2026-05-19) and stay progressive enhancement.
> Scroll-state queries are Chromium-only and are not used.

## 1. Which query owns the decision

1. **Media queries — page skeleton and user conditions.**
   Whether a sidebar exists, navigation collapse, page margins,
   and every user/device condition: `prefers-reduced-motion`,
   `prefers-color-scheme`, `hover`, `pointer`, orientation,
   print. The breakpoints in design-tokens §6 (640/768/1024/
   1280/1536) are page breakpoints; they do not move.
2. **Container queries — reusable components.** Cards, data
   panels, toolbars, media objects, pricing blocks, dashboard
   widgets: anything whose shape depends on its slot.
3. **Intrinsic layout first.** Grid `minmax()`, flex wrapping,
   `clamp()`, `min()`, `max()` when only size changes. Add a
   container query when the component must change **shape**:
   stacked → side-by-side, metadata hidden → shown, actions
   collapsed → inline.
4. **The two-slot rule.** A component used in two or more
   materially different slots — main column, sidebar, drawer,
   modal, table cell — must not use viewport breakpoints for
   its internal layout. A card that is wide in the main column
   and narrow in the sidebar at the same viewport width is the
   canonical case viewport queries cannot express.

## 2. Containment — the silent failures

Generated container-query code fails silently: no error, just
a layout that never changes or a box that collapses. These
rules name each failure.

- **Declare the container on the wrapper, not the component.**
  `@container` styles descendants of the container; it can
  never restyle the container itself. `container-type` on
  `.card` plus `@container { .card { … } }` matches nothing.
  The slot is the container; the card inside it responds.
- **Default to `container-type: inline-size`.** Reserve
  `container-type: size` for elements whose block size is
  independently definite — a fixed-height panel, an
  aspect-ratio box, a grid area with an explicit track.
  Size containment stops content determining height; without
  a definite height the container collapses to 0. Bare
  `container-type: size` with no height rule is a FAIL.
- **Shrink-to-fit contexts collapse.** An `inline-size`
  container that is a flex item, float, inline-block,
  absolutely positioned box, or `auto` grid item can no
  longer size from content and may shrink toward zero width.
  Give it an external size: `flex: 1`, `width: 100%`, a `1fr`
  track, or a deliberate `min-inline-size`.
- **Never query height against an `inline-size` container.**
  It silently never matches. Redesign around inline size, or
  use a definite-size `size` container deliberately.
- **Name containers when nesting is possible.** An unnamed
  query resolves against the nearest ancestor container —
  correct until a dashboard nests a card inside a panel
  inside a drawer. Named form:
  `container: card / inline-size;` with
  `@container card (inline-size >= 32rem)`.
- **The unit fallback is silent too.** With no eligible
  container ancestor, `cq*` units fall back to small-viewport
  units instead of failing. A component that "works" in the
  page may be sizing against the viewport because its wrapper
  never declared a container. Verification (§5) catches this;
  eyeballing one slot does not.

## 3. Breakpoints and units

- **Component breakpoints in `rem`, derived from content
  failure, not device widths.** Resize the component until it
  looks wrong; record that width. A `rem` threshold responds
  to the reader's font-size setting; a px threshold keeps the
  wide layout after text has grown enough to break it. There
  is no universal card breakpoint — 32rem in this file is an
  example, not a scale step.
- **Range syntax, mobile-first order:**
  `@container card (inline-size >= 32rem)`, narrow layout as
  the base. Paired `min-width`/`max-width` container rules
  are the media-query habit carried over; range syntax says
  the same thing once.
- **`cqi` is the default container unit** (1% of container
  inline size, writing-mode aware). `cqw` only when the
  physical width axis is specifically meant. `cqb`/`cqh`
  require a `size` container; never pair them casually with
  `inline-size`.
- **Always clamp container-relative type and spacing:**
  `font-size: clamp(1rem, 0.9rem + 1.5cqi, 1.5rem)`. The
  `rem` term keeps text respecting the reader's font setting;
  raw `font-size: 5cqi` with no floor or ceiling fails at
  both slot extremes. Type still comes from the ramp
  (design-tokens §2): container-relative sizing moves between
  ramp steps, it does not invent sizes.
- **Tailwind v4 has container queries built in**
  (`@container` variants, `@sm:`/`@md:` container breakpoints).
  The v3 plugin (`tailwindlabs/tailwindcss-container-queries`)
  is a naming reference for v3 projects, not a dependency to
  add. Container breakpoint names are a different scale from
  viewport breakpoints; never reuse `md:` thinking for a slot.

## 4. Style queries — variant state, enhancement only

`@container style(--density: compact)` lets a parent set a
documented custom property that descendants respond to. It is
for variant state a design system already models (density,
tone), not a replacement for classes everywhere. Support is
new (Firefox 151, Baseline newly available 2026-05-19), so
the unqueried base layout must be complete without it: style
queries refine, they never carry the only correct layout.

## 5. Verification — the multi-slot test

Render-width checks (self-check Check 9) prove the page at
1440/1024/768/390. Container components need one more proof:
**the same component in several slots at one viewport.**

- Render the component in slots of roughly 18rem, 28rem and
  42rem at a single desktop viewport (test fixtures, not
  prescribed breakpoints). Each slot shows the shape its
  width demands; identical shapes in all three slots mean the
  query never matched — check the wrapper declaration first.
- Repeat the narrow slot at 320px viewport width and 200%
  zoom (Check 12): no horizontal scroll, no clipped actions.
- A component with no container query needs no slot test; a
  component with one and no slot test is unverified.

## 6. Detect

```bash
# container-type: size with no definite height nearby — review each
grep -rn 'container-type:\s*size' <src>/ --include='*.css' --include='*.tsx'
# Raw container-relative font-size with no clamp — must be 0
grep -rn 'font-size:[^;]*cq[wi]' <src>/ --include='*.css' | grep -v clamp
# Viewport breakpoints inside a reusable component's internals — review:
# the two-slot rule (§1.4) decides whether each is a FAIL
grep -rn 'md:\|lg:' <src>/components/ --include='*.tsx' | head -20
```

## 7. Bad vs Good

```css
/* BAD — container declared on the card itself, so the query can
   never restyle it; px breakpoint copied from a device width;
   unclamped cqi type. The card looks identical in every slot. */
.card { container-type: inline-size; }
@container (min-width: 768px) {
  .card { display: flex; }
  .card h3 { font-size: 5cqi; }
}
```

```css
/* GOOD — the slot is the named container; the card inside
   responds at the width where its content actually breaks;
   type clamps between ramp steps. */
.card-slot { container: card / inline-size; }
.card { display: grid; gap: 12px; }
@container card (inline-size >= 32rem) {
  .card { grid-template-columns: 160px 1fr; }
  .card h3 { font-size: clamp(1.125rem, 1rem + 1.5cqi, 1.375rem); }
}
```

## 8. Relation to other rules

Page breakpoints stay in design-tokens §6; this file owns
component shape. Layout recipes (`patterns/layouts.md`)
compose slots; components fill them. A layout that needs a
viewport breakpoint to fix a card's internals has the
decision in the wrong layer — move it into the component's
container query and the layout gets simpler.
