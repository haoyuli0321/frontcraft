# Deck stage — the fixed 1920x1080 stage

Normative for decks. This pattern is the single implementation of
the stage contract in `skills/presentation-deck/SKILL.md` §2. It
applies inside a deck only — never to a landing page, a dashboard,
or any scrolling page. The boundary with the responsive layouts
(L1–L8 in `patterns/layouts.md`) is in §6 below; a deck that leaks
stage CSS into a page stylesheet fails this pattern.

Source: the stage rules, the viewport base stylesheet, and the
stage component contract of the Frontend Slides skill and its bold
template pack (MIT, studied 2026-12-06 in a separate research
directory, never merged into this repo), rewritten in frontcraft's
own system. The component below is a React implementation of that
contract — the same behaviour, not the source's code.

## 1. The stage

One viewport wrapper fills the browser window. One stage inside it
is authored at exactly 1920x1080. Slides stack inside the stage.

```css
/* 1. Lock the browser viewport */
html, body { width: 100%; height: 100%; margin: 0;
  overflow: hidden; background: var(--stage-bg, #000); }

/* 2. Full-window deck viewport */
.deck-viewport { position: fixed; inset: 0; overflow: hidden;
  background: var(--stage-bg, #000); }

/* 3. Fixed 16:9 design canvas. JavaScript sets the transform. */
.deck-stage { position: absolute; left: 0; top: 0;
  width: 1920px; height: 1080px; overflow: hidden;
  transform-origin: 0 0; background: var(--slide-bg, #fff); }

/* 4. Slides stack inside the fixed stage. */
.slide { position: absolute; inset: 0; width: 1920px;
  height: 1080px; overflow: hidden; display: block;
  visibility: hidden; opacity: 0; pointer-events: none;
  background: var(--slide-bg, #fff); }

.slide.active, .slide.visible { visibility: visible; opacity: 1;
  pointer-events: auto; z-index: 1; }

/* 5. Keep media inside authored slide bounds */
.slide img, .slide video, .slide canvas, .slide svg {
  max-width: 100%; max-height: 100%; }

/* 6. Presentation chrome stays outside the slide design system */
.deck-controls { position: fixed; left: 50%; bottom: 22px;
  transform: translateX(-50%); z-index: 1000; }
```

Rules:

- The stage is 1920x1080, always. No other design size. A deck
  authored at any other size is not a frontcraft deck.
- `transform-origin: 0 0` on the stage (the scale is applied with
  an explicit translate; see §2). Do not centre with
  `transform-origin: center center` — the translate math in §2
  assumes origin `0 0`.
- Slides are `position: absolute; inset: 0` inside the stage, so
  every slide is exactly the stage size. A slide with its own width
  or height is a bug.
- Media inside a slide never exceeds the slide bounds (§1 rule 5).
  A full-bleed image is a background on the slide, not an `<img>`
  wider than the stage.

## 2. Scaling — one formula

The scale factor is computed on mount and on every resize. One
transform, no reflow:

```js
// factor: uniform scale so the whole 1920x1080 stage fits.
const factor = Math.min(window.innerWidth / 1920,
                        window.innerHeight / 1080);
const x = (window.innerWidth - 1920 * factor) / 2;
const y = (window.innerHeight - 1080 * factor) / 2;
stage.style.transform = `translate(${x}px, ${y}px) scale(${factor})`;
```

- The stage may letterbox (black bars top and bottom) or
  pillarbox (bars left and right). Letterboxing is correct
  behaviour, not a defect to fix by reflowing content.
- Never use a responsive breakpoint to rearrange slide content for
  phones. The phone renders the same 1920x1080 stage at a small
  factor; that is the contract, and it is recorded in the deck plan.
- `clamp()` is allowed only for UI outside the stage (the controls
  overlay, a preview card). Never for slide content.
- **Negating CSS functions:** never write `-clamp(...)`,
  `-min(...)`, or `-max(...)` — the browser silently discards the
  whole declaration, with no console error, and the element lands
  in the wrong position. Always wrap:
  `right: calc(-1 * clamp(28px, 3.5vw, 44px));`
  `margin-left: calc(-1 * min(10vw, 100px));`
- `noscale`: a deck rendered for capture (print, PDF export, DOM
  measurement) sets a `noscale` flag on the stage. With `noscale`,
  the transform is `none` and the stage renders at authored size
  (1:1), so the capture sees unscaled geometry. `noscale` is a
  capture mode, never a viewing mode.

## 3. Switching — visibility, opacity, pointer-events

Slide switching is class-based, on `.active` / `.visible`:

```css
.slide { visibility: hidden; opacity: 0; pointer-events: none; }
.slide.active, .slide.visible { visibility: visible; opacity: 1;
  pointer-events: auto; z-index: 1; }
```

```js
// showSlide(i): exactly one slide carries .active + .visible.
slides.forEach((slide, n) => {
  slide.classList.toggle("active", n === index);
  slide.classList.toggle("visible", n === index);
});
```

- Never use `display: none` / `display: block` for switching. A
  later layout class such as `.slide-content { display: flex; }`
  can override `display: none` and make every slide visible at
  once. `visibility` + `opacity` + `pointer-events` has no such
  override path.
- Non-active slides stay in the DOM (hidden, not unmounted). Their
  state — video position, iframe, form input, React tree — is
  preserved across navigation. Unmounting on navigation is a bug.
- The active slide is the only one with `pointer-events: auto`.
  A hidden slide that still receives clicks is a bug.
- Opacity transitions on switch are at most 0.4 s (the switch
  itself is chrome, not a slide entrance — see §4). The slide's own
  entrance (`.reveal`, §4) runs after the switch.

## 4. Entrances — `.reveal` and stagger

Entrances are triggered by `.visible` on the active slide. They are
deck motion (`skills/presentation-deck/SKILL.md` §10), not page
feedback motion, and the §10 budget applies — not the page budget
in `rules/design-tokens.md` §7.

```css
/* Fade + slide up (most versatile) */
.reveal { opacity: 0; transform: translateY(30px);
  transition: opacity 0.6s var(--ease-out-expo),
              transform 0.6s var(--ease-out-expo); }
.visible .reveal { opacity: 1; transform: translateY(0); }

/* Scale in: 0.9 -> 1, 0.6s */
/* Slide from left: translateX(-50px) -> 0, 0.6s */
/* Blur in: blur(10px) -> 0, 0.8s */

/* Stagger children for sequential reveal */
.reveal:nth-child(1) { transition-delay: 0.1s; }
.reveal:nth-child(2) { transition-delay: 0.2s; }
.reveal:nth-child(3) { transition-delay: 0.3s; }
.reveal:nth-child(4) { transition-delay: 0.4s; }
```

- `--ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1)`.
- At most 4 revealed children per slide; the sequence lands within
  1.0 s of the slide change.
- The 0.6 s entrance (and the 0.8 s blur variant) is a deliberate
  deck exception to the page's 0.5 s feedback cap, recorded in the
  deck's CHECKS.md. It is never cited as a precedent for a landing
  page or dashboard.
- 3D tilt (optional, one element per deck at most):
  `perspective: 1000px`, `rotateY(x * 10deg)` /
  `rotateX(-y * 10deg)` from the pointer position, returning to 0
  on leave. Never on text the reader must read while it moves.

## 5. Print and reduced motion

### Print — one slide per page

```css
@media print {
  html, body { width: 1920px; height: auto; overflow: visible;
    background: #fff; }
  .deck-viewport { position: static; overflow: visible;
    background: #fff; }
  .deck-stage { position: static; width: auto; height: auto;
    transform: none !important; background: none; }
  .slide { position: relative; display: block !important;
    visibility: visible !important; opacity: 1 !important;
    pointer-events: auto !important;
    width: 1920px; height: 1080px;
    break-after: page; page-break-after: always; }
  .slide:last-child { break-after: auto;
    page-break-after: auto; }
  .deck-controls { display: none !important; }
  /* Entrance states settle too: a .reveal child starts at opacity 0
     until its slide turns .visible, so without this reset a printed
     deck shows only the slide that was active on screen. */
  .reveal, .reveal-scale { opacity: 1 !important;
    transform: none !important; transition: none !important; }
}
```

- Print-to-PDF yields one slide per page at the design size, with
  no controls chrome. If the print sheet does not match the design
  size, set `@page { size: 1920px 1080px; margin: 0; }`.
- Print shows every slide, including non-active ones — the print
  rules override the §3 hiding. A printout that shows only the
  active slide means the print block is missing.

### Reduced motion

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.2s !important;
  }
}
```

Under reduced motion every entrance settles to its final state;
the tilt and the stagger do nothing; the switch itself stays
instant. The reduced-motion floor is the same one as the page rule
(`rules/design-tokens.md` §7.2) except for the transition value:
the deck floor is 0.2 s (the source's print/stage value), not
0.01 ms — the switch fade stays a 0.2 s fade, never a jump cut
that would hide which slide is active.

## 6. The controller contract

A deck-stage controller (the example implements it in React as
`DeckStage`) provides exactly this behaviour. A controller that
lacks any row is incomplete.

| Behaviour | Contract |
|---|---|
| Keyboard navigation | ArrowRight / ArrowLeft, PageDown / PageUp, Space (forward), Home / End (first / last), digits 1–9 jump to that slide (0 jumps to slide 10), `R` resets to slide 0. Keys are ignored while the user is typing in an input, textarea, select, or editable element, and ignored with Meta / Ctrl / Alt held. |
| Controls overlay | Bottom-centred, outside the stage: previous / next buttons, a `current / total` count, a Reset button (with the `R` hint). The overlay fades out after 1800 ms idle and returns on pointer movement or navigation. |
| Speaker notes | Notes live in a `<script type="application/json" id="speaker-notes">` array, one entry per slide. On every navigation the controller posts `{ slideIndexChanged: N }` to the parent window, so a notes renderer can follow the deck. |
| `slidechange` event | The controller dispatches a `slidechange` CustomEvent (bubbles, composed) on every active-slide change, including the initial mount. Detail: `index` (new 0-based index), `previousIndex` (or -1 on init), `total`, `slide` (new active slide element), `previousSlide` (or null on init), `reason` (`init` / `keyboard` / `click` / `tap` / `api`). |
| `noscale` | With the `noscale` flag the stage renders at authored size (1:1), transform `none` (§2). Capture tooling sets it; viewers never do. |
| Print | §5: one slide per page at the design size, no chrome. |
| State preservation | Non-active slides stay mounted (§3). |
| `?slide=` persistence | The current slide persists in the URL as `?slide=N` (1-indexed). Loading with `?slide=N` opens that slide; loading without it opens slide 1. The controller updates the parameter on navigation without reloading. |

Tap zones (touch devices only): the left third of the viewport
goes back, the right third goes forward, the middle third does
nothing. Tap zones are transparent, carry no visible UI, and are
disabled on fine pointers (`hover: hover and pointer: fine`).

## 7. Boundary with the responsive layouts (L1–L8)

The stage rules in this file and the responsive layouts in
`patterns/layouts.md` (L1 editorial hero, L2 dashboard shell, L3
data-table page, L4 settings, L5 pricing, L6 docs, L7 empty/error/
loading, L8 footer) are disjoint. Neither applies where the other
does:

- **Inside the stage**, only this file and
  `skills/presentation-deck/SKILL.md` §8 apply. L1–L8 do not
  apply; the page breakpoints (§6.3 in
  `rules/design-tokens.md`) do not apply; the page type ramp and
  the page motion budgets do not apply (their deck replacements
  are in the skill, §2.1 and §10).
- **Outside the stage** — the controls overlay, any page around
  the deck, a landing page that embeds or links a deck — the page
  rules apply in full: breakpoints, type ramp, motion budgets,
  L1–L8.
- **A deck is not a page section.** Do not embed a 1920x1080 stage
  inside a scrolling landing page as a "slide section": the stage
  is fixed-position and viewport-filling by definition. A page that
  links a deck links out to it; a page that previews a deck shows
  a static image of one slide.
- **A page is not a deck.** Do not take a landing page, add
  `.slide` classes, and call it a deck: the content was authored
  for scrolling and breakpoints, and the fixed stage will clip it.
  Rebuild the content as slides (skill Phase 1–3) instead.

## 8. Checklist (before handover)

- [ ] Stage is exactly 1920x1080; scale factor is
  `min(innerWidth/1920, innerHeight/1080)` with centred translate
  + scale; letterbox/pillarbox present, reflow absent.
- [ ] No responsive breakpoint rearranges slide content; `clamp()`
  appears only outside the stage.
- [ ] No `-clamp()` / `-min()` / `-max()` anywhere; every negation
  is `calc(-1 * ...)`.
- [ ] Switching uses `.active` / `.visible` with visibility +
  opacity + pointer-events; no `display: none` / `display: block`
  switch; non-active slides stay mounted.
- [ ] Keyboard: arrows, Space, PageUp/PageDown, Home/End, digits,
  `R` to slide 0; keys ignored while typing.
- [ ] Overlay: bottom-centred, count + prev/next + Reset, fades
  after 1800 ms idle.
- [ ] Notes JSON present; `postMessage({ slideIndexChanged: N })`
  fires on navigation; `slidechange` CustomEvent carries index,
  previousIndex, total, slide, previousSlide, reason.
- [ ] `?slide=` persists across reload; `noscale` renders 1:1.
- [ ] Print: one slide per page at 1920x1080, no chrome.
- [ ] Reduced motion: entrances settle instantly, 0.01 ms
  animations / 0.2 s transitions.
- [ ] Screenshots at 1280x720 plus one phone viewport: stage
  stays 16:9, no overflow, no overlap, no text below the §2.1
  floor at stage size.
- [ ] No stage class leaks into a page stylesheet; no L1–L8 layout
  is used inside a slide.
