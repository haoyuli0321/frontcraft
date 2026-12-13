---
name: micro-interactions
description: Use when adding motion or micro-interactions to a page — button and toggle feedback, dialog and drawer entrances, list stagger, scroll reveals, loading states — with named spring presets, hard duration budgets, and a mandatory reduced-motion branch.
---

# Micro-interactions

Motion is a numbers game, not a vibe. Every animation on the page is
built from the four named spring presets, stays inside the duration and
stagger budgets, animates transform and opacity only, and ships a
reduced-motion branch. If a motion idea cannot be expressed in those
numbers, it does not ship.

## Scenario

A page that already works statically needs feedback: a button that
confirms a press, a dialog that opens, a list that enters, a skeleton
that holds the layout while data loads. Motion explains a state change;
it never decorates a page that has nothing to say. If the brief asks
for a hero effect, a canvas background, or a WebGL scene, that is one
hero effect under the landing-page effect budget (D6) — this skill
covers the micro-interactions around it, not the effect itself.

## Inputs — know these before step 1

1. **The state changes.** List every interaction that needs motion:
   press, toggle, open, close, add-to-list, remove-from-list, load,
   reveal. An interaction not on this list gets no animation.
2. **The motion library.** Motion, imported from `motion/react`
   (`npm install motion`). Never `framer-motion` in new code. Never a
   second animation library on the same page.
3. **Token file.** Core token discipline is in `rules/core.md`;
   motion budgets in full are `rules/design-tokens.md` §7. Read the
   project's token file. Motion presets are tokens, not inline objects — the
   four presets below live in one shared module (e.g.
   `lib/motion.ts`) and are imported, never re-typed per component.
4. **Reduced-motion decision.** The root wraps the app in
   `<MotionConfig reducedMotion="user">`. Every looping or canvas
   effect has a branch that settles to its final state. This is
   decided before any animation is written, not audited afterwards.

## Token requirements — the four named spring presets

Define once, in one module, and import everywhere:

```ts
// lib/motion.ts
export const springs = {
  snappy: { type: "spring", stiffness: 400, damping: 30 },
  bouncy: { type: "spring", stiffness: 300, damping: 12 },
  smooth: { type: "spring", stiffness: 200, damping: 20 },
  gentle: { type: "spring", stiffness: 120, damping: 14 },
} as const;
```

| Preset | stiffness | damping | Use |
|---|---|---|---|
| snappy | 400 | 30 | Buttons, toggles |
| bouncy | 300 | 12 | Notifications, playful UI |
| smooth | 200 | 20 | Dialogs, drawers |
| gentle | 120 | 14 | Backgrounds, subtle shifts |

- **Springs for movement, tweens for visual properties.**
  `x`, `y`, `scale`, `layout` → spring. `opacity`, `color`,
  `filter` → tween with an explicit duration. Tweens whenever the
  duration must be exact.
- **Per-property transitions** when one duration would be wrong for
  both axes: `transition={{ x: { type: "spring", stiffness: 300 },
  opacity: { duration: 0.2 } }}`.
- **Never re-type a preset inline.** A `transition={{ type: "spring",
  stiffness: 400, damping: 30 }}` written in a component instead of
  importing `springs.snappy` is a failed check — grep finds it.

## Budgets (hard — checked at the gate)

| Budget | Number |
|---|---|
| Micro-interaction duration | 0.2–0.5 s |
| Exit duration | 0.15–0.2 s (faster than entrance) |
| Stagger between children | 0.06 s |
| Total stagger per sequence | ≤ 0.5 s |
| Orchestrated entrances per viewport | 1 |
| Entrance translation | `y: 8–24` px only (never 50 px) |
| Entrance opacity | `0 → 1`, always paired with the small translation |
| Animated properties | transform and opacity only — never `width`, `height`, `top`, `left` |
| Auto-playing animation without a pause control | 0 (max 5 s, then a pause control is mandatory) |
| Simultaneous animated elements per screen | 1 sequence at a time; nothing else moves while it runs |

## Build order

### Step 1 — Root and presets

1. Install Motion: `npm install motion`.
2. Create `lib/motion.ts` with the four presets above.
3. Wrap the app root in `<MotionConfig reducedMotion="user">`.
   Verify the wrapper exists with a grep before writing any animation
   (see self-check check 6).
4. Import from `motion/react` only: `motion`, `AnimatePresence`,
   `useReducedMotion`, `MotionConfig`. A `framer-motion` import is a
   failed check.

### Step 2 — Button and toggle feedback

- **Press:** `whileTap={{ scale: 0.97 }}` with the `snappy` spring.
  Scale 0.97, not 0.9 — a press is a confirmation, not a squash.
- **Hover:** change a visual property (background, border, opacity)
  with a 0.2 s tween. Do not scale on hover. A button that grows on
  hover is a failed check.
- **Toggle:** the thumb moves with `layout` or `x` on the `snappy`
  spring; the track colour changes with a 0.2 s tween. The toggle is
  a Switch primitive — the motion decorates the primitive, it never
  replaces it.
- **Disabled:** no motion at all. A disabled button that animates on
  hover is a failed check.

### Step 3 — Dialog and drawer entrances

- **Dialog:** overlay fades in (`opacity 0 → 1`, 0.2 s tween);
  content enters with `opacity 0 → 1, y 8 → 0` on the `smooth` spring.
  Exit is faster: 0.15–0.2 s. The dialog is a Radix `Dialog` (or Base
  UI `Dialog`) primitive — `AnimatePresence` wraps the primitive's
  content, it never replaces the primitive's focus trap, Escape
  handling, or focus return.
- **Drawer:** slides on `y` (bottom drawer) or `x` (side drawer) with
  the `smooth` spring; the overlay fades as above. A drawer that
  animates `top` or `left` is a failed check.
- **Every disappearing element gets `AnimatePresence`.** A conditional
  element (`{open && <Dialog />}`, a toast, a removed list item) with
  no `AnimatePresence` parent is a failed check. Exits use
  `mode="wait"` when the next element must not enter before the
  current one leaves.

### Step 4 — List stagger

- **Parent owns timing.** Variants are named states the parent passes
  down; the parent's `hidden` variant is an empty object — the parent
  does not move, it only orchestrates.
- **Stagger:** `staggerChildren: 0.06` (or the current `stagger(0.06,
  { startDelay: 0.1 })` helper — `staggerChildren` is deprecated in
  current types), `delayChildren: 0.1–0.15`. Total stagger ≤ 0.5 s:
  for a list of N items, `(N - 1) × 0.06 + 0.1 ≤ 0.5`, so a staggered
  list has at most 7 items. A list of 8 or more items does not
  stagger — it enters as one block, or it paginates.
- **Children:** each child animates `opacity 0 → 1, y 8–24 → 0` over
  0.2–0.5 s. A child that sets its own `animate` breaks the chain
  for itself and its subtree — children use `variants` only.
- **Removal:** a removed item animates out through `AnimatePresence`
  (`exit={{ opacity: 0, y: -8 }}`, 0.15–0.2 s) and the remaining items
  reflow with `layout` on the `snappy` spring — never by animating
  `height`.

### Step 5 — Scroll reveals

- **One reveal per viewport, maximum.** A page where every card
  animates on scroll is a failed check.
- **Reveal config:** `whileInView={{ opacity: 1, y: 0 }}`,
  `initial={{ opacity: 0, y: 24 }}`, `viewport={{ once: true,
  margin: "-10%" }}`. `once: true` is mandatory — a reveal that
  replays on scroll-up is a failed check.
- **Never on dense screens.** Dashboards, tables, settings and admin
  pages get 0 scroll reveals. Motion there is state change only.
- **Duration:** 0.2–0.5 s, one item at a time. A scroll reveal with a
  0.8 s duration or a `y: 50` is a failed check.

### Step 6 — Hover states that are not scale-on-everything

- **Allowed hover motion:** a visual property with a 0.2 s tween
  (background fill, border colour, opacity, underline). A row fill on
  hover (`hover:bg-muted`) is the default hover on dense screens.
- **Scale on hover is allowed exactly once per page**, on the single
  element whose job is to invite a click (e.g. the primary card in a
  showcase), capped at `scale: 1.02` with a 0.2 s tween. Every other
  element: no scale.
- **Spotlight / pointer-tracking effects:** one surface per screen,
  driven by CSS variables (`--x`, `--y` set from `onMouseMove`),
  never a `mousemove` listener per card. A spotlight on a grid of
  cards is a failed check.
- **Magnet effects:** translate at most 0.3–0.5× the pointer offset
  from the element's centre and spring back on leave (`snappy`).
  Uncapped tilt that follows the cursor 1:1 is a failed check.

### Step 7 — Loading and skeleton states

- **Skeleton:** grey blocks (`bg-muted`) with `animate-pulse` only.
  No shimmer gradient, no moving highlight. 3–5 skeleton rows for a
  table; one skeleton block per card.
- **Spinner:** reserved for an action in progress (a button's loading
  state). A spinner in place of a whole table is a failed check —
  use skeletons.
- **Counters:** a number counter counts a real value, driven by a
  motion value + `useInView`, formatted per frame. A counter that
  counts a fabricated number is a failed check.
- **Progress:** a progress bar animates `scaleX` (transform) from 0
  to the real fraction, 0.2–0.5 s. Never animate `width`.

### Step 8 — Reduced-motion branch (mandatory)

Every animation ships its branch. Two layers:

```tsx
import { useReducedMotion, MotionConfig } from "motion/react";

// Layer 1 — app-wide, at the root (step 1)
<MotionConfig reducedMotion="user">{children}</MotionConfig>

// Layer 2 — per component: keep opacity fades (they aid comprehension),
// zero out movement and scale, disable loops and parallax
const shouldReduceMotion = useReducedMotion();
const y = shouldReduceMotion ? 0 : 24;
```

- **Looping or canvas effects:** under reduced motion they settle to
  their final state immediately — no particles, no looping gradient,
  no continuous animation. A looping effect with no reduced-motion
  branch is a failed check.
- **CSS floor:** `@media (prefers-reduced-motion: reduce) { *
  { animation-duration: 0.01ms !important;
  transition-duration: 0.01ms !important; } }` as a minimum; the
  Motion branch above is the precise version.
- **WCAG 2.2:** 2.3.3 (motion from interaction must be disableable
  unless essential) and 2.2.2 (auto-playing motion over 5 s must be
  pausable).

### Step 9 — Self-check

Run `skills/self-check/SKILL.md` in full, especially check 6 (motion
budgets). Fix rounds: max 3, then stop and report.

### Step 10 — Glass controls (S24, `patterns/liquid-glass.md`)

Glass is a material, not a motion effect, so it gets its own step
instead of being folded into the press feedback above. The material
spec — three grades, measured tints, the press light, the budgets —
lives in `patterns/liquid-glass.md`; this step is the motion
contract only.

- **Press:** a glass button compresses to scale 0.97 on the
  `snappy` preset, exactly like any other button (step 2). The
  press light — a white radial highlight, strength 0.30 on light /
  0.16 on dark, radius about 0.9× the longer side — appears on
  press only (pointer down, Space, Enter), rise 0.24 s, fade
  0.42 s. It never appears on hover, never on rest, and never
  follows the pointer. In the CSS implementation the light is a
  child span (`.glass-press`) that turns on with `:active`; the
  WebGL version centres it on the press point, the CSS version
  centres it on the control — both are a press light, not a hover
  light.
- **No hover swell.** The source kit's button swells under the
  pointer; frontcraft does not take it. Hover on glass is a
  background/opacity tween only (S13 stands). A glass button that
  grows on hover is a failed check.
- **No pull.** The source kit's button follows a dragged pointer
  like gel; frontcraft has no pull gesture. A button that moves
  after the pointer is a failed check.
- **Label change:** a label that changes inside a glass button
  (Save → Saved) comes in out of a blur, letter by letter for
  plain text, over 0.25 s (`quick`) to 0.40 s — inside the
  0.2–0.5 s feedback budget. A label change with no blur-fade, or
  over 0.5 s, is a failed check.
- **Lens travel:** a segmented control's glass lens slides to the
  newly selected option on the `smooth` preset (source spring
  ω 14, ζ 0.75). The lens is the selection; the options are plain
  text.
- **Reduced motion:** the glass is static — no swell, no press
  scale, no travelling lens, no pull. The frost and the tint stay;
  they are not motion.
- **Budgets (S24):** at most 1 glass card and at most 3 glass
  controls per viewport; 0 glass on data-dense screens; `live`
  glass at most 1 per page and never with a canvas/WebGL hero on
  the same page. One row of glass controls is 40 px or 48 px tall,
  one height per row; separate glass buttons stay ≥ 8 px apart.

### Step 11 — Scroll-narrative camera work (S28, patterns/scroll-narrative.md)

A scroll narrative is the page's single Hero effect (D6 amendment):
at most one per page, 5–7 beats, 0 on data-dense screens. This step is
the camera contract only — the budgets, the parameter table, the seam
method, and the hardening checklist live in
patterns/scroll-narrative.md. The four named spring presets above are
the feedback-motion vocabulary; the camera moves below are the
scroll-narrative vocabulary, and the two sit side by side: a page uses
springs for state changes and camera keyframes for the scrub, never
one in place of the other.

- **Motion handoff contract.** Every leg returns, in its last second,
  to a slow, steady forward glide; the next leg begins with the same
  glide and continues it. Speed and direction must match across the
  seam, or the seam reads as a cut. Inside a leg the camera is free;
  only the handoff is constrained. In the DOM implementation the
  keyframes are the glide states: interpolate linearly between them,
  never with an easing curve on the scroll-to-progress map.
- **The five mid-section moves.** Pick the move that fits the beat's
  subject; do not rotate through all five for variety.
  - Half-orbit — product / luxury: a slow half-circle around the
    subject, then continue past it.
  - Crane-up reveal — scale (atrium, campus, hall): rise to show how
    large the space is.
  - Low lateral track — production line / counter: camera low, moving
    sideways, foreground parallax.
  - Push-in + ease back — craft / detail: push in until the detail
    nearly fills the frame, then ease back out — never a hard stop at
    full frame.
  - Rise-and-swoop — travel / outdoors: climb first, then dive down
    over the subject.
- **Locked-isometric clause.** When a beat is declared
  locked-isometric, the camera keeps exactly the same high isometric
  angle for the whole beat: no rotation, no orbit, no tilt — only a
  straight horizontal travel, with the world sliding past below at the
  same angle. A locked-isometric beat that rotates, even a little,
  breaks its own premise and must be re-declared as a different move.
- **Scrub, not scroll-jacking.** Native scroll only — no Lenis or
  equivalent smooth-scroll library. One passive scroll listener
  records the target; a rAF loop owns every write and interpolates
  displayed progress toward the target at 0.18 per frame. Seeks are
  coalesced (never queue a new seek while one is settling).
- **Reduced motion.** The video is never loaded and the scrub never
  runs: the still frame (or the finished DOM composition) remains,
  with no particles. The still state is the finished composition, not
  an empty stage.

### Step 12 — Carousel and text swap (S31, M17, patterns/carousel.md)

A carousel is a control the reader operates, not a moving
picture. This step is the control contract only — the geometry,
the autoplay rules, the forms, and the Bad vs Good live in
`patterns/carousel.md`; the text-swap recipe lives in
`patterns/motion-recipes.md` M17.

- **One slide in view, 24px peek, 3–8 slides, one fixed height.**
  The track moves one step per advance on the smooth spring
  (200/20), `x` only. A track whose height changes between
  slides is a layout shift on every advance.
- **Controls.** 44px prev/next buttons, dots as buttons with
  `aria-current`, a visible `"n of N"` counter (`aria-live`
  polite), Left / Right / Home / End keys. Off-screen slides
  carry `inert` — a focusable off-screen slide is a FAIL.
- **Autoplay off by default.** Interval ≥ 5s; pause on hover,
  focus-within, drag, and hidden tab; any manual navigation
  stops autoplay until Play is pressed again; a 32px pause disc
  (M15) whenever autoplay is on; never on text-heavy slides
  (> 25 words of body copy); at most 1 autoplaying carousel per
  page.
- **Reduced motion.** The track switches instantly, no autoplay,
  no drag; coverflow forms flatten.
- **Text swap (M17).** One slot, 1–3 words per value, at most 4
  values, slot sized to the widest value (all values stacked in
  one grid cell, inactive ones `visibility: hidden`); each value
  ≥ 2.5s, swap 0.3s opacity + 4px rise, no scale, no blur; one
  pass by default, ending on the final value; looping needs the
  M15 pause control; reduced motion renders the final value
  statically.

## Motion-budget table

| Element | Preset / transition | Duration | Properties | Reduced motion |
|---|---|---|---|---|
| Button press | snappy (400/30) | 0.2–0.5 s | `scale: 0.97` | no movement |
| Button hover | tween `easeOut` | 0.2 s | background / opacity | keep (visual only) |
| Toggle thumb | snappy (400/30) | 0.2–0.5 s | `x` / `layout` | instant state change |
| Notification | bouncy (300/12) | 0.2–0.5 s | `y: 8–24 → 0`, opacity | opacity fade only |
| Dialog / drawer | smooth (200/20) | 0.2–0.5 s in, 0.15–0.2 s out | `y: 8 → 0`, opacity | opacity fade only |
| List entrance | parent-owned, stagger 0.06 | total ≤ 0.5 s | `y: 8–24 → 0`, opacity | opacity fade only |
| List removal | tween | 0.15–0.2 s | `opacity`, `y: -8` | opacity fade only |
| Scroll reveal | tween or gentle (120/14) | 0.2–0.5 s | `y: 24 → 0`, opacity | no reveal; content visible |
| Background shift | gentle (120/14) | 0.2–0.5 s | transform only | static final state |
| Glass press | snappy (400/30) | 0.2–0.5 s | `scale: 0.97` + press light (rise 0.24 s, fade 0.42 s, press only) | no movement, no light |
| Glass label change | tween `easeOut` | 0.25–0.4 s | `opacity` + `blur` | instant label swap |
| Glass lens travel | smooth (200/20) | 0.2–0.5 s | `x` / `layout` | instant to selected option |
| Skeleton | CSS `animate-pulse` | — | opacity only | static grey blocks |
| Progress bar | tween | 0.2–0.5 s | `scaleX` | instant to final value |
| Scrub narrative | camera keyframes, linear | scrub-driven (no fixed duration) | `transform` / `opacity` only | still finished composition, no video loaded |
| Carousel slide change | smooth (200/20) | 0.2–0.5 s | `x` only, one step per advance | instant switch, no autoplay, no drag |
| Text swap | tween `easeOut` | 0.3 s per swap, value visible ≥ 2.5 s | `opacity` + `y: 4px` | final value rendered statically, no swap |
| View transition (route/panel swap) | CSS pseudo-elements, ease-out | root fade 0.18–0.3 s, morph 0.25–0.4 s, ≤ 0.5 s | `opacity` + `transform` on named elements | instant update, no transition |

### Step 13 — View transitions (M18, patterns/motion-recipes.md)

Route changes, list-to-detail navigation and panel swaps may
cross-fade or morph with the View Transitions API inside the
Step 2 budgets. The contract (unique names assigned
dynamically, slow work before the callback, DOM commit only
inside it, explicit reduced-motion CSS on the pseudo-elements,
cross-document as decoration only) lives in
`patterns/motion-recipes.md` M18. Never wrap keystrokes,
validation, hover, or a library's own layout animation in a
view transition, and never let one push a state change past
0.5 s.

## Checks (run before claiming done)

1. `lib/motion.ts` (or equivalent) defines the four presets with the
   exact stiffness/damping values above; no component re-types a
   preset inline.
2. Every duration in the source is 0.2–0.5 s for feedback motion;
   every exit is 0.15–0.2 s.
3. Stagger: interval 0.06 s, first-child delay 0.1–0.15 s, total
   ≤ 0.5 s; staggered lists have at most 7 items.
4. At most one orchestrated entrance per viewport; at most one scroll
   reveal per viewport; 0 scroll reveals on dense screens.
5. No animation on `width`, `height`, `top` or `left` — grep returns
   0 matches.
6. Every conditional disappearing element has an `AnimatePresence`
   parent.
7. `<MotionConfig reducedMotion="user">` exists at the root; every
   looping/canvas effect has a reduced-motion branch.
8. Imports are from `motion/react`; count of `framer-motion` imports
   is 0.
9. Hover scale appears at most once per page, capped at 1.02.
10. Glass controls (S24, `patterns/liquid-glass.md`): at most 1 glass
    card and at most 3 glass controls per viewport, 0 on data-dense
    screens; the press light appears on press only (never on hover
    or rest, never following the pointer); no hover swell, no pull;
    label changes blur-fade in 0.25–0.4 s; the glass is static under
    reduced motion (frost and tint stay).
11. Scroll narrative (S28, patterns/scroll-narrative.md): at most 1
    per page and it is the page's only Hero effect, 0 on data-dense
    screens; 5–7 beats; no smooth-scroll library; one passive scroll
    listener (the engine's target recorder) and one rAF loop; camera
    keyframes hand off glide to glide; reduced motion shows the
    finished composition with no video loaded.
12. Carousel (S31, patterns/carousel.md) and text swap (M17,
    patterns/motion-recipes.md): one slide in view, ≤ 24px peek,
    3–8 slides, one fixed height; 44px prev/next, dots as buttons
    with `aria-current`, visible `"n of N"` counter, Left / Right /
    Home / End keys; off-screen slides carry `inert`; autoplay off
    by default, interval ≥ 5s, pause on hover / focus-within /
    drag / hidden tab, manual navigation stops autoplay until
    Play, 32px pause disc whenever autoplay is on, never on
    text-heavy slides; reduced motion switches instantly with no
    autoplay and no drag. Text swap: slot sized to the widest
    value, each value ≥ 2.5s, swap 0.3s opacity + 4px rise, no
    scale, no blur, one pass by default, final value static under
    reduced motion.

## Failure modes

| Symptom | Cause | Fix |
|---|---|---|
| Page feels sluggish | Durations above 0.5 s, stagger total above 0.5 s | Cut every duration to 0.2–0.5 s; cap the list at 7 staggered items |
| Everything animates on scroll | A reveal on every card | Keep one reveal per viewport; delete the rest |
| Dialog pops with no exit | No `AnimatePresence` | Wrap the primitive's content in `AnimatePresence`; exit 0.15–0.2 s |
| List children animate out of sync | Children set their own `animate` | Move timing to the parent variants; children use `variants` only |
| Layout jumps when an item is removed | `height` animated by hand | Use `layout` on the `snappy` spring for reflow; animate `opacity` for the exit |
| Motion ignores the OS setting | No `MotionConfig` or no per-component branch | Add the root wrapper and the `useReducedMotion()` branch to every moving component |
| Hover makes the page feel cheap | Scale on every card | Remove all hover scale except at most one element at 1.02; use fill/opacity instead |
| Glass lights up on hover | Press light wired to `:hover` instead of `:active` | Move the light to `:active` only; hover is a background/opacity tween (S24) |
| Glass button follows the pointer | Pull gesture copied from the source kit | Delete the pull; frontcraft has no pull gesture (D16) |
| Glass text unreadable over a dark band | Tint checked against one backdrop only | Compute the text ratio against the lightest and the darkest backdrop; raise the tint or switch grades (§3 of `patterns/liquid-glass.md`) |
| Scrub seams visible as cuts | Legs do not share a glide at the handoff, or seam frames are not actually rendered frames | Match speed and direction across the seam (Step 11 contract); frame-match the endpoints per patterns/scroll-narrative.md §4 |
| Carousel advances on its own and cannot be stopped | Autoplay on by default, or an interval with no pause control | Autoplay off by default; a 32px pause disc whenever it is on; manual navigation stops it until Play (S31) |
| Focus disappears into a slide that is not on screen | Off-screen slides stay focusable | Every non-active slide carries `inert` (S31) |
| Headline words jump the line sideways on every swap | The swap slot sizes to each value in turn | Stack all values in one grid cell so the slot is the widest value; inactive values `visibility: hidden` (M17) |

## Bad vs Good

### Button press

Bad:

```tsx
<motion.button
  whileHover={{ scale: 1.1 }}
  whileTap={{ scale: 0.85 }}
  transition={{ duration: 0.6 }}
>
  Save
</motion.button>
```

Why it fails: hover scale 1.1 (too large, and scale-on-hover is the
default only once per page); tap scale 0.85 (a squash, not a press);
duration 0.6 s exceeds the 0.5 s budget; no named preset.

Good:

```tsx
import { motion } from "motion/react";
import { springs } from "@/lib/motion";

<motion.button
  whileTap={{ scale: 0.97 }}
  transition={springs.snappy}
  className="h-10 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-200 hover:bg-primary/90"
>
  Save
</motion.button>
```

Why it passes: press scale 0.97 on the `snappy` preset (400/30);
hover is a 0.2 s background tween, not a scale; duration inside the
0.2–0.5 s budget.

### List entrance

Bad:

```tsx
{items.map((item, i) => (
  <motion.li
    key={item.id}
    initial={{ opacity: 0, y: 50 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: i * 0.15, duration: 0.8 }}
  >
    {item.name}
  </motion.li>
))}
```

Why it fails: `y: 50` exceeds the 8–24 px range; duration 0.8 s
exceeds the budget; 12 items × 0.15 s = 1.65 s total stagger;
each child owns its own timing instead of the parent.

Good:

```tsx
import { motion, stagger } from "motion/react";

const list = {
  hidden: {},
  show: { transition: { delayChildren: stagger(0.06, { startDelay: 0.1 }) } },
};
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

<motion.ul variants={list} initial="hidden" animate="show">
  {items.slice(0, 7).map((item) => (
    <motion.li key={item.id} variants={item}>{item.name}</motion.li>
  ))}
</motion.ul>
```

Why it passes: parent owns timing; stagger 0.06 s, start delay 0.1 s,
7 items → total 0.46 s ≤ 0.5 s; `y: 16` inside 8–24 px; duration
0.3 s; children use `variants` only.

### Modal entrance

Bad:

```tsx
const [open, setOpen] = useState(false);
{open && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
    <div className="w-[480px] rounded-lg bg-white p-6">
      <h2>Confirm</h2>
      <button onClick={() => setOpen(false)}>Close</button>
    </div>
  </div>
)}
```

Why it fails: hand-rolled dialog — no focus trap, no focus return,
no Escape handling, no inert background (a failed check in
self-check); no entrance or exit animation at all; no
`AnimatePresence`.

Good:

```tsx
import * as Dialog from "radix-ui/dialog";
import { motion, AnimatePresence } from "motion/react";
import { springs } from "@/lib/motion";

<Dialog.Root open={open} onOpenChange={setOpen}>
  <AnimatePresence>
    {open && (
      <Dialog.Portal forceMount>
        <Dialog.Overlay asChild>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/50"
          />
        </Dialog.Overlay>
        <div className="pointer-events-none fixed inset-0 flex items-center justify-center">
          <Dialog.Content asChild>
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ ...springs.smooth, opacity: { duration: 0.2 } }}
              className="pointer-events-auto w-[480px] max-w-[calc(100vw-32px)] rounded-lg border bg-card p-6"
            >
            <Dialog.Title>Confirm</Dialog.Title>
            <Dialog.Description>This action cannot be undone.</Dialog.Description>
            <Dialog.Close asChild>
              <button className="h-9 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">Close</button>
            </Dialog.Close>
            </motion.div>
          </Dialog.Content>
        </div>
      </Dialog.Portal>
    )}
  </AnimatePresence>
</Dialog.Root>
```

Why it passes: Radix `Dialog` owns the focus trap, focus return,
Escape and inert background; `AnimatePresence` gives the exit;
overlay fades 0.2 s; content enters `y: 8 → 0` on the `smooth`
preset (200/20) with a 0.2 s opacity tween; exit is faster than
entrance.
