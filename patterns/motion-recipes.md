# frontcraft — Motion Recipes

> Reusable motion recipes using Motion (`motion/react` — formerly Framer
> Motion; import from `motion/react`, never `framer-motion` in new code).
> Source: [motiondivision/motion](https://github.com/motiondivision/motion)
> (36,062 stars, MIT) and the production preset conventions distilled in
> research §2.1/§2.5.
>
> **The rules every recipe obeys (DECISIONS D5):**
>
> - Named spring presets are tokens, not inline objects:
>
> ```tsx
> // motion/presets.ts — the only place spring numbers live
> export const springs = {
>   snappy: { type: "spring", stiffness: 400, damping: 30 },  // buttons, toggles
>   bouncy: { type: "spring", stiffness: 300, damping: 12 }, // notifications
>   smooth: { type: "spring", stiffness: 200, damping: 20 }, // dialogs, drawers
>   gentle: { type: "spring", stiffness: 120, damping: 14 }, // backgrounds
> } as const;
> ```
>
> - Springs for movement (x, y, scale, layout); tweens for visual
>   properties (opacity, colour, filter) and whenever duration must be exact.
> - Micro-interaction durations 0.2–0.5s; total stagger ≤ 0.5s; at most one
>   orchestrated entrance per viewport.
> - Animate transform/opacity only — never `width`, `height`, `top`, `left`.
> - Every recipe has a reduced-motion branch, and the app root wraps
>   everything in `<MotionConfig reducedMotion="user">`. Per-component:
>   `useReducedMotion()` zeroes out translation/scale and keeps opacity
>   fades; loops and canvas effects settle to their final state.
>
> ```tsx
> // app root — mandatory, checked at the gate (DECISIONS D9)
> import { MotionConfig } from "motion/react";
> <MotionConfig reducedMotion="user">{children}</MotionConfig>
> ```

Recipe numbers run M1–M18. M9 (glass controls) lives in
`patterns/liquid-glass.md`, where the material spec is; the press
light and swell numbers there are the M9 recipe.

---

## M1 — Button press feedback: snappy spring, scale only

**Source:** [motiondivision/motion](https://github.com/motiondivision/motion)
— snappy preset `stiffness: 400, damping: 30` (research §2.1).

**When to use:** Every pressable control: buttons, toggles, icon buttons.
Press feedback is the cheapest trust signal on a page — a button that does
nothing when pressed feels broken even when it works.

**When NOT to use:** On links (a link navigates; pressing it is not a
state change), on disabled buttons (a disabled button must not respond),
or as a scale on a whole card (a card press is a navigation, not a button).

**Recipe**

| Token | Value |
|---|---|
| Gesture | `whileTap={{ scale: 0.96 }}` — scale only, 4% compression |
| Spring | Snappy: `stiffness: 400, damping: 30` |
| Hover (optional) | `whileHover={{ scale: 1.02 }}` with the same snappy spring — 2% lift, never more |
| Duration | Spring-settled, ≈ 0.2s — no explicit `duration` on a spring |
| Animates | `transform: scale` only |
| Reduced motion | `useReducedMotion()` → no scale at all; the `:hover` background-colour change (a tween on a visual property) remains |

**Bad vs Good**

```tsx
// BAD — a 0.6s tween that scales, moves and fades at once, on a plain div
// with no button semantics and no reduced-motion branch.
<div
  onClick={save}
  style={{ transition: "all 0.6s ease" }}
  onMouseDown={(e) => { e.currentTarget.style.transform = "scale(0.85) translateY(4px)"; e.currentTarget.style.opacity = "0.7"; }}
>
  Save
</div>

// GOOD — Motion gesture props on the real Button; snappy preset; scale only.
import { motion, useReducedMotion } from "motion/react";
import { springs } from "@/motion/presets";
import { Button } from "@/components/ui/button";

function PressableButton({ children, ...props }: React.ComponentProps<typeof Button>) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      whileTap={reduceMotion ? undefined : { scale: 0.96 }}
      whileHover={reduceMotion ? undefined : { scale: 1.02 }}
      transition={springs.snappy}
      className="inline-block"
    >
      <Button {...props}>{children}</Button>
    </motion.div>
  );
}
```

---

## M2 — Dialog / drawer entrance + faster exit

**Source:** [motiondivision/motion](https://github.com/motiondivision/motion)
— smooth preset `stiffness: 200, damping: 20`; exits faster than entrances
(0.15–0.2s) via `<AnimatePresence>` (research §2.1).

**When to use:** Every conditional element that appears and disappears:
Dialog (components.md C3), Drawer, DropdownMenu content, Toast (C8).
Entrance and exit are one recipe — a component with an entrance and no exit
pops out of existence.

**When NOT to use:** Page-level navigation (a route change is not a dialog),
or an element that is always mounted (there is nothing to enter or exit).

**Recipe**

| Token | Value |
|---|---|
| Entrance | `initial={{ opacity: 0, y: 16, scale: 0.98 }}` → `animate={{ opacity: 1, y: 0, scale: 1 }}` |
| Entrance spring | Smooth: `stiffness: 200, damping: 20`; opacity as a tween: `opacity: { duration: 0.2, ease: "easeOut" }` |
| Exit | `exit={{ opacity: 0, y: 8, scale: 0.98 }}` with `transition={{ duration: 0.15, ease: "easeIn" }}` — exits are tweens, 0.15s, faster than the entrance |
| Parent | `<AnimatePresence>` wraps the conditional render; `mode="wait"` when one dialog replaces another |
| Overlay | Fades only: `initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}` with a 0.2s tween — the overlay never moves |
| Animates | `transform` (y, scale) + `opacity` only |
| Reduced motion | No y, no scale — opacity fade only, 0.2s in, 0.15s out |

**Bad vs Good**

```tsx
// BAD — entrance only, 0.8s, slides 80px with a blur, and the exit is an
// unmount with no AnimatePresence: the dialog vanishes instantly.
{open && (
  <motion.div
    initial={{ opacity: 0, y: 80, filter: "blur(8px)" }}
    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
    transition={{ duration: 0.8 }}
    className="fixed inset-0 z-50 flex items-center justify-center"
  >
    <div className="w-full max-w-lg rounded-lg border bg-background p-6 shadow-lg">
      <h2 className="text-lg font-semibold">Delete workspace?</h2>
    </div>
  </motion.div>
)}

// GOOD — smooth spring in, 0.15s tween out, overlay fades only,
// reduced motion keeps the fade and drops the movement.
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { springs } from "@/motion/presets";

function AnimatedDialog({ open, onClose, children }: { open: boolean; onClose: () => void; children: React.ReactNode }) {
  const reduceMotion = useReducedMotion();
  const enter = reduceMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98 };
  const entered = reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 };
  const exited = reduceMotion
    ? { opacity: 0, transition: { duration: 0.15, ease: "easeIn" } }
    : { opacity: 0, y: 8, scale: 0.98, transition: { duration: 0.15, ease: "easeIn" } };
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          onClick={onClose}
        >
          <motion.div
            role="dialog" aria-modal="true"
            className="w-full max-w-lg rounded-lg border bg-background p-6 shadow-lg"
            initial={enter} animate={entered} exit={exited}
            transition={{
              ...springs.smooth,
              opacity: { duration: 0.2, ease: "easeOut" },
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
// Note: in production, compose this animation onto the Radix Dialog
// primitives (components.md C3) instead of re-implementing the dialog —
// the recipe above shows the motion values; Radix owns focus trap, Escape
// and ARIA. Exit duration is applied on the exit transition, not the enter.
```

---

## M3 — List stagger: parent-owned variants, total ≤ 0.5s

**Source:** [motiondivision/motion](https://github.com/motiondivision/motion)
— parent-owned variants, `stagger(0.06, { startDelay: 0.1 })`, current API
replacing deprecated `staggerChildren` (research §2.1).

**When to use:** One orchestrated entrance per viewport: a list of results,
a set of feature rows, a table body on first load. The parent owns timing;
children own only their own hidden/shown states.

**When NOT to use:** On scroll for every section (see M4 — one reveal per
viewport, and a list that re-staggers every time it scrolls into view is
two entrances, not one), on lists longer than 8 items (cap the stagger:
items after the 8th enter with the 8th), or on data that updates live (a
stagger on every re-render is motion on state change, not an entrance).

**Recipe**

| Token | Value |
|---|---|
| Parent variants | `hidden: {}`, `show: { transition: { delayChildren: stagger(0.06, { startDelay: 0.1 }) } }` — the parent's `hidden` is an empty object on purpose: the parent does not move, it only orchestrates |
| Child variants | `hidden: { opacity: 0, y: 12 }`, `show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" } }` |
| Stagger | 0.06s between children; first-child delay 0.1s |
| Total budget | 0.1s + (n − 1) × 0.06s ≤ 0.5s → at most 7 children staggered (last starts at 0.46s); beyond that, children enter together with the 7th |
| Animates | `opacity` + `y` (12px) only — never scale, never blur |
| Reduced motion | Children fade only (`y: 0`); stagger collapses to 0 — all children appear together with a single 0.2s opacity fade |

**Bad vs Good**

```tsx
// BAD — 12 cards, each animating 0.8s with y:50px + scale + blur, staggered
// 0.12s apart: the last card lands 2.1s after the first, and the page is
// unusable until the sequence finishes. Each card also owns its own animate,
// so the chain is unfixable from the parent.
{items.map((item, i) => (
  <motion.div key={item.id}
    initial={{ opacity: 0, y: 50, scale: 0.9, filter: "blur(6px)" }}
    animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
    transition={{ duration: 0.8, delay: i * 0.12 }}
  >
    <Card {...item} />
  </motion.div>
))}

// GOOD — parent owns timing, 0.06s stagger, 0.3s y:12px + opacity;
// 7 staggered children, last starting at 0.10 + 6 × 0.06 = 0.46s, and
// children 8+ share that slot so the total never exceeds 0.5s.
import { motion, stagger, useReducedMotion } from "motion/react";

const listVariants = {
  hidden: {},
  show: { transition: { delayChildren: stagger(0.06, { startDelay: 0.1 }) } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" } },
};

function StaggeredList({ items }: { items: Item[] }) {
  const reduceMotion = useReducedMotion();
  const item = reduceMotion
    ? { hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.2 } } }
    : itemVariants;
  return (
    <motion.ul variants={listVariants} initial="hidden" animate="show" className="space-y-2">
      {items.slice(0, 7).map((it) => (
        <motion.li key={it.id} variants={item}><Card {...it} /></motion.li>
      ))}
      {items.slice(7).map((it) => (
        <motion.li key={it.id} variants={item} transition={{ delay: 0.46 }}>
          <Card {...it} />
        </motion.li>
      ))}
    </motion.ul>
  );
}
// Stagger span: first child starts at 0.10s, 7th at 0.10 + 6 × 0.06 = 0.46s
// — the stagger span (0.36s) and the last start (0.46s) both sit under the
// 0.5s budget. Items 8+ share the 0.46s delay, so a 20-item list still reads
// as one entrance and the total never grows with list length.
```

---

## M4 — Scroll reveal, once

**Source:** [DavidHDev/react-bits](https://github.com/DavidHDev/react-bits)
(`ScrollReveal`: `whileInView` with `viewport={{ once: true, margin: "-10%" }}`,
research §2.4) and [motiondivision/motion](https://github.com/motiondivision/motion).

**When to use:** One section per page that earns a reveal — usually the
section directly below the hero. A reveal fires once and never replays on
scroll-up.

**When NOT to use:** On every section (that is one entrance per viewport
violated 6 times over), on data-dense screens (L2/L3 — tables do not reveal,
they load), or on content above the fold (above-the-fold content is the
entrance, M3, not a scroll reveal).

**Recipe**

| Token | Value |
|---|---|
| Trigger | `whileInView={{ opacity: 1, y: 0 }}` with `viewport={{ once: true, margin: "-10%" }}` — fires once, 10% before the element is fully in view |
| Initial | `initial={{ opacity: 0, y: 24 }}` — 24px is the maximum reveal distance |
| Transition | Tween, `duration: 0.4, ease: "easeOut"` — reveals are tweens, not springs, because duration must be exact |
| Animates | `opacity` + `y` (24px max) only |
| Reduced motion | No y — opacity fade only, 0.2s; or no animation at all (content is simply present) |

**Bad vs Good**

```tsx
// BAD — every section replays on scroll-up, 0.8s, y:50px + scale, no
// viewport config: scrolling up re-animates content the user has already read.
{sections.map((s) => (
  <motion.section key={s.id}
    initial={{ opacity: 0, y: 50, scale: 0.95 }}
    whileInView={{ opacity: 1, y: 0, scale: 1 }}
    transition={{ duration: 0.8 }}
  >
    <h2 className="text-2xl font-semibold">{s.title}</h2>
    <p className="mt-4 text-base leading-7">{s.body}</p>
  </motion.section>
))}

// GOOD — one reveal, once, 24px, 0.4s tween, reduced motion drops the movement.
import { motion, useReducedMotion } from "motion/react";

function Reveal({ children }: { children: React.ReactNode }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.section
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10%" }}
      transition={{ duration: reduceMotion ? 0.2 : 0.4, ease: "easeOut" }}
    >
      {children}
    </motion.section>
  );
}
```

---

## M5 — Shared-element card → detail: `layoutId`

**Source:** [motiondivision/motion](https://github.com/motiondivision/motion)
— `layout` and `layoutId` FLIP shared-element transitions with
scale-distortion correction (research §2.1).

**When to use:** A card that grows into its detail view: a product card
expanding to a product page, a thumbnail opening a lightbox, a list item
expanding inline. The element the user tapped is the element that moves —
continuity is the whole point.

**When NOT to use:** Navigation between unrelated pages (a shared element
between two pages that share nothing is a gimmick), or two elements with the
same `layoutId` mounted at once (Motion warns and the animation breaks —
one `layoutId` value may exist in exactly one mounted element at a time).

**Recipe**

| Token | Value |
|---|---|
| Shared element | Same `layoutId="invoice-2041"` on the card's visual in the list and on the detail view's visual |
| Transition | Smooth spring: `stiffness: 200, damping: 20` — shared-element moves are smooth, never snappy |
| Duration | Spring-settled, ≈ 0.4s |
| Animates | `transform` only (FLIP: position/size interpolated as transform); opacity fades on the surrounding content, never on the shared element itself |
| Exit of the list | The list item fades out (`opacity 0`, 0.2s tween) while the shared element flies — the two are separate elements with separate animations |
| Reduced motion | No shared-element flight: the detail view appears with a 0.2s opacity fade and the list disappears the same way |

**Bad vs Good**

```tsx
// BAD — the detail view mounts with a fresh 0.6s fade-and-slide while the
// card just disappears: no continuity, and the user loses track of which
// card they opened. Two different layoutIds also break the FLIP.
<motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
  <InvoiceDetail id={selectedId} />
</motion.div>

// GOOD — the thumbnail is the same element in both views; Motion FLIPs it.
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { springs } from "@/motion/presets";

function InvoiceList({ invoices }: { invoices: Invoice[] }) {
  const reduceMotion = useReducedMotion();
  const [selected, setSelected] = useState<Invoice | null>(null);
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {invoices.map((inv) => (
          <button key={inv.id} onClick={() => setSelected(inv)} className="text-left">
            <motion.div
              layoutId={reduceMotion ? undefined : `invoice-${inv.id}`}
              transition={springs.smooth}
              className="rounded-lg border bg-card p-4"
            >
              <p className="text-sm font-medium">INV-{inv.id}</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums">${inv.amount}</p>
            </motion.div>
          </button>
        ))}
      </div>
      <AnimatePresence>
        {selected && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSelected(null)}
          >
            <motion.div
              layoutId={reduceMotion ? undefined : `invoice-${selected.id}`}
              transition={springs.smooth}
              className="w-full max-w-lg rounded-lg border bg-background p-6 shadow-lg"
              onClick={(e) => e.stopPropagation()}
            >
              <p className="text-sm font-medium">INV-{selected.id}</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums">${selected.amount}</p>
              {/* detail content */}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
```

---

## M6 — Number count-up on a REAL value, never fabricated data

**Source:** [magicuidesign/magicui](https://github.com/magicuidesign/magicui)
— number counters driven by a motion value with `useInView` + `animate()`,
formatted per frame, "never a CSS count-up on fabricated data"
(research §2.2).

**When to use:** A stat the product already knows: revenue this month,
invoices sent, active users — the number comes from the same data source as
the rest of the page, and the count-up is a 0.6s reveal of that real value.

**When NOT to use:** Marketing stats with no source ("50,000+ happy
customers", "99.9% satisfaction") — if the number is not in the data, there
is no count-up; there is a fabricated number, and the gate rejects it
(DECISIONS D9, `AGENTS.md` §5: no fabricated numbers in counters or stats).
Also never on a number that updates live — a counter that re-counts on every
tick is a distraction, not a reveal.

**Recipe**

| Token | Value |
|---|---|
| Trigger | `useInView(ref, { once: true })` — counts once, when scrolled into view; never replays |
| Animation | `animate(0, value, { duration: 0.6, ease: "easeOut", onUpdate })` — a 0.6s tween on a motion value; the text updates via `onUpdate`, not via React state per frame |
| Formatting | `Intl.NumberFormat` (or `toLocaleString`) per frame; currency via `Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })`; tabular figures (`tabular-nums`) so the width does not jitter |
| Duration | 0.6s — the one sanctioned exception to the 0.5s micro-interaction cap, because a count-up is a reveal, not feedback; it still counts once and never loops |
| Animates | Text content only — no transform, no opacity on the number itself (the surrounding card may fade in per M4) |
| Reduced motion | No animation: render the final value immediately |

**Bad vs Good**

```tsx
// BAD — fabricated numbers, counted with a CSS trick, replays on every
// render, proportional figures jittering as the digits change.
function Stat({ label }: { label: string }) {
  const [n, setN] = useState(0);
  useEffect(() => { const t = setInterval(() => setN((v) => v + 137), 16); return () => clearInterval(t); }, []);
  return <p className="text-4xl font-bold">{n}+ happy customers</p>; // no source, no end value
}

// GOOD — real value from props, useInView once, animate() drives a motion
// value, formatted per frame, final value rendered under reduced motion.
import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";

function CountUp({ value, format }: { value: number; format: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!inView || !ref.current) return;
    if (reduceMotion) {
      ref.current.textContent = format(value);
      return;
    }
    const controls = animate(0, value, {
      duration: 0.6,
      ease: "easeOut",
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = format(Math.round(v));
      },
    });
    return () => controls.stop();
  }, [inView, value, format, reduceMotion]);

  return <span ref={ref} className="tabular-nums">{format(0)}</span>;
}

// Usage — value comes from the same fetch as the table below it:
<p className="text-2xl font-semibold">
  <CountUp value={revenueThisMonth} format={(n) => `$${n.toLocaleString("en-US")}`} />
</p>
```

---

## M7 — Spotlight / pointer card: CSS variables from the pointer, one surface per screen

**Source:** [magicuidesign/magicui](https://github.com/magicuidesign/magicui)
(`magic-card`: radial gradient positioned by `--x`/`--y` set from pointer
coordinates, masked to the card) and Aceternity UI Spotlight (same
pointer-driven radial gradient; site: https://ui.aceternity.com, no public
repository — research §2.3).

**When to use:** One surface per screen, on a marketing or showcase page:
the featured card, the hero panel. The spotlight follows the pointer and
makes one surface feel lit from within.

**When NOT to use:** On every card in a grid (one `mousemove` listener per
card, N gradients repainting — the budget is one spotlight surface per
screen), on data-dense screens (L2/L3 — a spotlight behind a table is
noise), or on touch devices (there is no pointer to track; the gradient
rests at its default position).

**Recipe**

| Token | Value |
|---|---|
| Mechanism | `onMouseMove` sets CSS variables `--x` / `--y` (pointer position relative to the card, in px) on the card element; a radial gradient reads them: `background: radial-gradient(240px circle at var(--x) var(--y), rgb(255 255 255 / 0.08), transparent 70%)` |
| Gradient | Radius 240px; highlight `rgb(255 255 255 / 0.08)` on dark, `rgb(0 0 0 / 0.04)` on light; falloff to transparent at 70% |
| Update cost | One `mousemove` listener on the one spotlight card; coordinates written to CSS variables (no React state per mousemove — state would re-render on every pixel) |
| Animates | Nothing animated — the gradient position is a direct function of the pointer; no transition, no spring |
| Reduced motion | The spotlight is static: variables stay at their default (`--x: 50%; --y: 50%`, centre) and no listener is attached |
| Budget | One spotlight surface per screen (DECISIONS D6); the rest of the page uses plain borders |

**Bad vs Good**

```tsx
// BAD — spotlight on all 12 cards, each with its own mousemove listener
// writing React state per pixel, gradient radius 600px at 0.4 opacity,
// plus a looping gradient animation underneath.
{items.map((item) => (
  <SpotlightCard key={item.id} {...item} /> // 12 listeners, 12 repaints
))}

// GOOD — one spotlight card; pointer writes CSS variables directly
// (no re-render); default centre position when there is no pointer.
import { useRef } from "react";
import { useReducedMotion } from "motion/react";

function SpotlightCard({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  function onMouseMove(e: React.MouseEvent) {
    if (reduceMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--x", `${e.clientX - rect.left}px`);
    ref.current.style.setProperty("--y", `${e.clientY - rect.top}px`);
  }

  return (
    <div
      ref={ref}
      onMouseMove={onMouseMove}
      className="group relative overflow-hidden rounded-lg border bg-card p-6"
      style={{ "--x": "50%", "--y": "50%" } as React.CSSProperties}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(240px circle at var(--x) var(--y), rgb(255 255 255 / 0.08), transparent 70%)",
        }}
      />
      <div className="relative">{children}</div>
    </div>
  );
}
```

---

## M8 — Marquee ticker: duplicated content + translate −50%, 20–40s loop, pause on hover

**Source:** [magicuidesign/magicui](https://github.com/magicuidesign/magicui)
(marquee: duplicated content + a CSS keyframe translating `-50%`,
`animation-duration` 20–40s for a full loop, pause on hover — research §2.2).

**When to use:** A ticker of real, verifiable items: customer logos the
product actually has, press mentions that exist, status updates from the
system. The duplicated half must be exact, or the loop seam shows.

**When NOT to use:** As a hero (a marquee is a ticker, not a headline),
with fabricated items (logos of companies that are not customers), or on a
data-dense screen. A marquee is also the one looping animation that needs a
pause control to satisfy WCAG 2.2.2 (auto-playing motion over 5s must be
pausable — research §2.5).

**Recipe**

| Token | Value |
|---|---|
| Mechanism | Content rendered twice, side by side, inside a flex track; a CSS keyframe translates the track `-50%`; because the two halves are identical, −50% lands exactly on the seam |
| Duration | 20–40s per full loop (30s default for ~8 items at `gap-8`); slower for more items — speed is items-per-second, not a fixed duration: keep it under ~120px/s |
| Pause | `hover:[animation-play-state:paused]` on the track, plus `focus-within:[animation-play-state:paused]` — keyboard users get the pause too |
| Mask | Edge fade via `[mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]` so items do not pop in at the edge |
| Animates | `transform: translateX` only, on the track (a composited property) |
| Reduced motion | No animation: the track is static, showing the first set of items once — never a scrolling loop |
| Items | Real items only, each with an accessible name; logos are `<img alt="Acme Corp">`, not decorative divs |

**Bad vs Good**

```tsx
// BAD — single copy of the content (the seam jumps), 8s loop (too fast to
// read), no pause, no mask, items are emoji and invented company names.
<div className="overflow-hidden">
  <div className="flex animate-[marquee_8s_linear_infinite] gap-4">
    <span>🚀 Acme</span><span>✨ Globex</span><span>💎 Initech</span>
  </div>
</div>

// GOOD — duplicated content, 30s loop, pause on hover and focus-within,
// edge mask, reduced motion renders the list statically.
function Marquee({ items }: { items: { name: string; logo: string }[] }) {
  const reduceMotion = useReducedMotion();
  const track = [...items, ...items]; // exact duplicate — the seam is invisible
  return (
    <div
      className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]"
      aria-label="Trusted by"
    >
      <div
        className={
          reduceMotion
            ? "flex items-center gap-8"
            : "flex w-max animate-[marquee_30s_linear_infinite] items-center gap-8 hover:[animation-play-state:paused] focus-within:[animation-play-state:paused]"
        }
      >
        {track.map((item, i) => (
          <img
            key={`${item.name}-${i}`}
            src={item.logo}
            alt={item.name}
            aria-hidden={i >= items.length} // the duplicate half is hidden from AT
            className="h-8 w-auto opacity-70"
          />
        ))}
      </div>
    </div>
  );
}

// globals.css — the keyframe (one keyframe, translate only):
// @keyframes marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
```

---

## M10 — Duration and distance by element size

**Source:** Jakub better-motion (duration follows size; scale shrinks
as the element grows; movement shows where it came from).

**When to use:** Every overlay and popup entrance/exit. Pick the row
by the element's size, not by feel.

| Element | Enter | Exit | Enter scale | Exit scale |
|---|---|---|---|---|
| Tooltip and other small elements | 150ms | 150ms or less | 0.96 / 0.97 | — |
| Dropdowns and menus | 250ms | 150ms | 0.96 / 0.97 | — |
| Modals, drawers, panels | 350–450ms | shorter than enter | 0.98 / 0.99 | 0.99 |

Rules: an exit is always shorter than its enter (a dropdown that opens
in 250ms closes in 150ms). A modal enters from 0.98/0.99 because a
large surface scaling from 0.95 changes too much of the screen; it
exits to 0.99, a smaller change than its enter. Set
`transform-origin` toward the element that opened the popup, never the
default centre (Radix and Base UI publish that side as a CSS
variable); a badge or indicator in a corner scales from that corner; a
centred dialog keeps the centre. Travel only far enough to show
direction: text swap 4px, page transition 8px, dropdowns/tooltips and
most elements 8–32px, sheets and side panels up to 70% of their own
width or height. A dropdown moves away from its trigger; a panel
enters from the side it was opened from. Ease-out for enters, exits,
and state changes; linear for loading indicators and continuous loops.
A colour or opacity change never takes a spring. Reduced motion: the
M2 exit rule stands — opacity fade only, no travel, no scale.

**Relation to M2:** M2 is the dialog/drawer recipe; M10 is the table
M2's numbers come from. Where M2 says 0.15s exit and M10 says
"shorter than enter", both hold: 150ms is the exit value for the
250ms dropdown row and the floor for the 350–450ms modal row.

---

## M11 — Staged hero entrance: 100ms stagger, and only here

**Source:** Jakub better-motion (stagger infrequent entrances by
100ms); Taste motion.md (hero entrance choreography — see M16).

**When to use:** The first-screen hero entrance only, split into
semantic chunks (title, description, actions). Never for routine
interactions, never for lists — a list keeps the M3 stagger of 0.06s
and the 0.5s total budget. The two staggers must never be mixed: a
list staggered at 100ms fails M3, and a hero staged at 0.06s is not
this recipe.

**Recipe**

| Token | Value |
|---|---|
| Stagger | 100ms between chunks |
| Each chunk | opacity 0 → 1, `blur(4px)` → 0, `translateY(12px)` → 0, over 300ms, `ease-out` |
| Animates | opacity + blur + translateY only |
| Reduced motion | opacity cross-fade only, no blur, no travel, stagger collapses to 0 |

---

## M12 — Icon cross-fade and press scale (exact values)

**Source:** Jakub better-motion (cross-fade contextual icons; press
scales to 0.96).

**When to use:** An icon that swaps on an infrequent state change
(play → pause, copy → copied). A tab's icon swap and the actions a row
reveals on hover are high-frequency motion and stay instant or ≤150ms
on opacity/background-color only.

**Recipe**

| Token | Value |
|---|---|
| Icon cross-fade | scale 0.25 → 1, opacity 0 → 1, blur 4px → 0, 0.3s spring (smooth preset) |
| Without a motion library | both icons in the DOM, cross-fade 300ms, `cubic-bezier(0.2, 0, 0, 1)` |
| Press | scale 0.96 over 150ms, `ease-out` |
| Disabled | never scales |
| Opt-out | a `static` prop (or the component's existing variant API) where the motion would distract |

**Relation to M1:** M1's press is the same 0.96 value on the snappy
preset; M12 records the 150ms `ease-out` tween form and the disabled
and static rules M1 does not state. A press scale below 0.96 in a
project with one press value is a finding; a project that presses to
0.95 on every button keeps its own consistent value.

---

## M13 — Drag snap: the drag ends where you decide

**Source:** Jakub better-motion (a drag ends where you decide).

**When to use:** A row or panel that snaps open and closed (swipe
actions, snap panels). Every drag also needs a single-pointer
alternative (buttons or a menu that reach the same result) — see
self-check check 12.

**Recipe**

| Token | Value |
|---|---|
| Momentum | `dragMomentum={false}` — it lands on a snap point, never where velocity throws it |
| Constraints | `dragConstraints` set to the outermost snap points |
| Elastic | `dragElastic: 0.05` |
| Commit | on release, animate to the nearest snap point with a spring; the commit threshold is half the distance to that point |
| Reduced motion | no drag flight: the snap change applies instantly with an opacity cross-fade |

---

## M14 — Theme switch: suppress transitions, then restore

**Source:** Jakub better-motion (suppress transitions on theme switch;
will-change fixes a jump you have seen).

**When to use:** Every theme toggle. Without this, every colour
transition fires at once and the switch smears.

**Recipe:** disable every transition for the theme swap, force a style
flush (read a layout property once), restore transitions on the next
frame. `will-change` is added only after a first frame is seen to
stutter, or the element shifts by 1–2px as its animation starts or
settles — never pre-emptively, never `will-change: all`, and only the
animated property (`scale` for scale, `transform` for transform).
Transition only what changes: name the exact properties
(`transition-property: scale, opacity`), never `all`. Animate
transform, opacity, filter, and clip-path only; measured height is the
one layout property worth animating.

---

## M15 — Loops, pause control, and the tech budget

**Source:** Taste motion.md (loops inside a card's visual; tech
budget; pause; reduced motion / no script / phones).

**When to use:** Tech, gaming, and software pages only. Other pages
have no ticker, marquee, slideshow, looping picture, pulsing dot, or
count — a product render is a still by default.

**Loop rules**

| Token | Value |
|---|---|
| Cycle | 2.5–4s (`--m-cycle` 3.2s default), then it starts again |
| Seed | seeded on its finished picture, never an empty window; the last 10–15% of each cycle holds the finished picture; a reset dims and rewrites, never blanks |
| Restart | pointer or keyboard focus entering its card restarts it from the top (not in its first 800ms); a paused loop stays paused |
| Density | one loop per screen at most; one fragment loop per card group; never two loops in one panel; the card, its panel, and the window never move |
| Content | one subject per cycle, one change every 1–2s, each change ≤300ms |

**Pause rule:** anything still moving 5s after it is seen has one
round pause button per panel: a solid 32px disc, 12px in from the
bottom-right (in a card, beside its title), always shown or fading in
on hover and focus, the same size and place on every card, never over
copy, never on a still. A click freezes the frame and swaps to a play
glyph. Scroll-driven moments need none.

**Tech budget:** one timed loop per page (in the hero or the
`[data-visual]` frame, in whatever form) plus at most one effect; with
a live effect in the hero, no other timed loop runs. One count per page
(1000ms, 1.2s at most), in the hero on load or as the dealt counter
moment in its own section — never in a card, panel, or
`[data-visual]`; the final figure is in the HTML and shown under
reduced motion, without script, and on phones; never a year, price, or
phone number. At most 4 live WebGL contexts per page. Timed loops start
on load and never start, stop, or resume on scroll.

**Scroll rule (owned by S28):** outside the dealt moment's section,
nothing animates on scroll — no card, row, or tile reveal, no parallax
on text, no scroll-jacking, no smooth-scroll library (Lenis,
Locomotive, ScrollSmoother). A moment may hold its own section with
`position: sticky` while the page scrolls natively. A section takes
either the M4 scroll reveal or a dealt moment, never both.

**Reduced motion / no script / phones:** colours still change; menus
fade; a press shows as a deeper tone instead of a move; the tab
indicator and the switch knob jump to their place; the tick appears at
full size; the underline appears without travelling. Every loop,
effect, moment, and scene shows its finished frame, marquees stand as
a still row, numbers show their final text, pause buttons are hidden.
On a phone, card loops and effects hold their finished picture or
poster, heavy canvases become stills, there are no hover states and no
pointer simulations; the hero still enters.

**Relation to M8:** M8's marquee (20–40s loop, pause on hover and
focus-within, reduced motion renders the list statically) is the one
looping animation with its own pause rule; M15's 32px pause button is
for loops that keep moving past 5s, including marquees that do not
already pause on hover/focus.

---

## M16 — Hero entrance choreography (numbers)

**Source:** Taste motion.md (the hero's entrance).

**When to use:** The hero entrance on every page, once on load, then
the hero stands. About 1.1s total, then nothing else moves except the
hover/press layer and the dealt moment.

**Recipe**

| Token | Value |
|---|---|
| h1 | rises line by line, 700ms per line, lines 80ms apart, at most 240ms between the first and the last line |
| Following elements | lead, each button, facts fade up 12px, 520ms each, 60ms apart, starting as the last h1 line is half way up |
| Picture | a photograph settles from 1.05 → 1 over 1.1s inside its frame; a window, object, or collage from 0.98 over 900ms, each as one block |
| Safety valve | the words wait at most 700ms for the entrance script (`m-enter` 700ms mark): without script, under reduced motion, in print, or past the mark, the hero stands as written and the words fade in over 400ms |
| Easing | entrance ease `cubic-bezier(.22, 1, .36, 1)`; UI ease `cubic-bezier(.2, .8, .2, 1)`; travel `cubic-bezier(.65, 0, .35, 1)`; loops linear |
| Never | a second entrance, an entrance longer than about 1.1s, an entrance that hides text a visitor could already be reading, a loader or gate before reading |

**Hover/press layer (reference table, from the same source):** card
lift 2px; photo zoom 1.02–1.03; arrow 3px; menu drop 6px; button step
1px up / press 1px down + scale .985; tab indicator 240ms; switch knob
16px + press stretch 4px; field ring 3px; copy button holds its swapped
glyph 1.5–2s. Tokens: `--m-in` 150ms / `--m-out` 120ms / `--m-press`
90ms / `--m-panel` 200ms / `--m-close` 120ms / `--m-slide` 240ms /
`--m-image` 600ms in, 400ms out / `--m-cycle` 3.2s. These are the
source's hover-layer numbers; where they overlap frontcraft's
presets, frontcraft's presets govern (M1 press stays 0.96 on snappy;
the source's .985 press scale is recorded here as the source value,
not adopted).

## M17 — Text swap: one word changes, the line never moves

**Source:** the rotating value-prop lines in the 60fps.design
feed (read 2026-12-07: Brick "Intro Value Prop Text Flip",
Runmo "Intro Value Prop Carousel" — video clips of real iOS
apps, no timing data published, no footage copied). The
numbers below are frontcraft's own: M10's 4px text-swap travel,
the 0.3s cross-fade, the M15 pause rule.

**When to use:** One word or short phrase that rotates inside a
headline or a lead line — the qualifier changes, the sentence
stays: "Printed slow. Printed *well*." The swap is the
headline's one moving part.

**When NOT to use:** On a value the reader must compare (a
price, a date, a number — a swapping number is a count-up
without a source, M6), on more than one slot per page, or on
any text longer than a headline line. A paragraph that swaps
its words is unreadable by construction.

**Recipe**

| Token | Value |
|---|---|
| Values | 1–3 words each, at most 4 values. The static part of the line carries the category (C01); only the qualifier swaps. |
| Width | The slot is sized to the widest value, once, so the line never reflows: all values stacked in one grid cell (`display: inline-grid`, every value in `grid-area: 1/1`), inactive values `visibility: hidden` (they still take space), the active value `visible`. A slot that grows and shrinks with each value is a layout shift on every swap. |
| Timing | Each value visible ≥ 2.5s (long enough to read a 1–3 word value), swap 0.3s, `ease-out`. |
| Swap | Opacity + 4px rise only (M10's text-swap travel). No scale, no blur — blur on text mid-swap is unreadable, and scale on a word is a layout change. |
| Run | One pass by default: each value shows once, and the swap stops on the final value — which is the page's real headline word. Looping needs the M15 pause control (32px disc): a swap that runs longer than 5s without one fails. |
| Reduced motion | No swap: the final value renders immediately, static. |
| No script | The first value renders (server-rendered HTML); the swap is an enhancement, never the content. |

**Relation to M12:** M12 cross-fades icons (scale 0.25→1,
blur 4px→0). A text swap is not an icon swap: text takes no
scale and no blur, and the slot is pre-sized to the widest
value — an icon has no width to hold. **Relation to M8:** a
marquee moves text sideways forever; a swap changes one word
in place, once (or on a pause-controlled loop). The two are
never combined: a swapping word inside a moving marquee is
two motions on one line.

**Bad vs Good**

```tsx
// BAD — values swap every 800ms (unreadable), the slot resizes to each
// value so the line jumps, the swap scales and blurs the word, it loops
// forever with no pause control, and under reduced motion it keeps going.
const words = ["fast", "secure", "simple"];
function BadSwap() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % words.length), 800);
    return () => clearInterval(t);
  }, []);
  return (
    <h1>
      Ship{" "}
      <motion.span
        key={i}
        initial={{ opacity: 0, scale: 0.8, filter: "blur(4px)" }}
        animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
      >
        {words[i]}
      </motion.span>
    </h1>
  );
}

// GOOD — one grid cell sized to the widest value, 2.5s per value, 0.3s
// opacity + 4px rise, one pass ending on the final value, reduced motion
// renders the final value statically, no script shows the first value.
const WORDS = ["well", "by hand", "to last"];
const FINAL = WORDS.length - 1;

function TextSwap({ words = WORDS }: { words?: string[] }) {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const done = index >= words.length - 1;

  useEffect(() => {
    if (reduceMotion || done) return;
    const t = window.setTimeout(() => setIndex((i) => i + 1), 2500);
    return () => window.clearTimeout(t);
  }, [index, done, reduceMotion]);

  const shown = reduceMotion ? FINAL : index;
  return (
    <span
      className="inline-grid"
      aria-live="off" // the swap is decoration; the static line carries the meaning
    >
      {words.map((w, i) => (
        <motion.span
          key={w}
          aria-hidden={i !== shown}
          className="col-start-1 row-start-1"
          style={{ visibility: i === shown ? "visible" : "hidden" }}
          initial={false}
          animate={reduceMotion ? { opacity: 1, y: 0 } : { opacity: i === shown ? 1 : 0, y: i === shown ? 0 : 4 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        >
          {w}
        </motion.span>
      ))}
    </span>
  );
}
```

---

## M18 — View transition: the page changes, the reader keeps their place

**Source:** the View Transitions API as documented by MDN
(mdn/content, read 2026-12-13 — facts extracted, prose not
copied), the CSS Working Group drafts (UA stylesheet, 0.25s
default duration), and Chrome for Developers' same-document
and cross-document guides. Support: same-document
Chrome/Edge 111, Safari 18, Firefox 144 (Baseline newly
available 2025-10-14) — production-ready as progressive
enhancement. Cross-document (Chrome/Edge 126, Safari 18.2,
Firefox 162 in December 2026) is the newest layer: decoration
only, never behaviour a reader can be assumed to receive.
Element-scoped transitions are Chrome-only and are not used.

**When to use:** A view replacement the reader must follow —
route change, list → detail, tab panel swap, filter result
replacing a grid. The transition answers "where did that go";
it is navigation feedback, not decoration.

**When NOT to use:** High-frequency feedback (keystrokes,
validation messages, hover, toggles — the named presets own
those), data-dense screens (D6: zero hero effects, and a
morphing table is a hero effect), or any update whose new
state does not exist yet when the callback runs.

**Recipe**

| Token | Value |
|---|---|
| Root cross-fade | 180–300ms (UA default is 250ms) |
| Shared-element morph | 250–400ms |
| Hard ceiling | 500ms — the feedback-motion budget (D5) applies unchanged; no cinematic multi-second page transitions |
| Delay | 0ms. Staggered groups are exceptional and still finish inside 500ms |
| Easing | The project's named preset curve; plain root fades may keep `ease` |
| Named elements | Only what the reader is tracking: hero image, page title, selected card, persistent header. Everything else takes the root cross-fade |
| Names | Unique at capture time, assigned dynamically to the selected element, cleaned up after. One shared name on every list item through a reusable class aborts the whole transition — duplicate names are a FAIL |
| Update callback | Commits DOM state only. Fetching, parsing and decoding happen **before** `startViewTransition`; rendering is suppressed while the callback runs. Framework state must commit synchronously inside the callback or the snapshot catches the previous state |
| Reduced motion | Explicit on both sides (below). The browser does not reliably disable view transitions for you, and the global `* { animation-duration: 0.01ms }` floor does not catch the pseudo-elements |
| Unsupported | The DOM update runs directly. Never call the API unguarded |

```ts
// One helper owns the guard: feature-detect + reduced motion.
function withViewTransition(update: () => void) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !document.startViewTransition) { update(); return; }
  document.startViewTransition(update);
}
```

```css
@media (prefers-reduced-motion: reduce) {
  @view-transition { navigation: none; }
  ::view-transition-group(*),
  ::view-transition-old(*),
  ::view-transition-new(*) { animation: none !important; }
}
```

**Cross-document (multi-page sites):** both documents opt in
(`@view-transition { navigation: auto; }`) and the navigation
is same-origin; one-sided opt-in silently does nothing, which
is the correct fallback — never add JavaScript to imitate it
where the CSS is ignored. Critical CSS stays in `<head>`;
`blocking="render"` only for theme/layout scripts and
above-the-fold elements that must exist before capture. A
slow destination loses the transition (Chrome skips past
~4s): the destination must be fast without the transition
masking its load.

**Never name:** text blocks whose aspect ratio changes
materially (snapshots stretch, glyphs smear — root cross-fade
instead); images morphing between aspect ratios without
snapshot sizing (`object-fit: cover` + `overflow: clip` on
old/new, or preserve natural size and clip deliberately);
elements with active internal animation (live charts,
loaders, canvases — the snapshot freezes them); async content
that does not exist when the callback resolves (the snapshot
captures a skeleton).

**Relation to M5:** M5 (shared element) is the in-page layout
morph inside one React tree; M18 is the browser's snapshot
morph across a view replacement. One mechanism per navigation:
a route change that also runs an M5 morph double-animates the
same element. **Relation to M14:** a theme switch suppresses
transitions; it never view-transitions.

**Bad vs Good**

```ts
// BAD — unguarded call, every row shares one name (transition
// aborts), fetch inside the callback (rendering suppressed
// while it waits), 1.2s duration, reduced motion ignored.
document.startViewTransition(async () => {
  const data = await fetch("/api/items").then((r) => r.json());
  render(data); // rows all carry view-transition-name: row
});
```

```ts
// GOOD — data ready first, one dynamically named element,
// guarded helper, inside the 500ms ceiling.
const data = await fetchItems();
selectedCard.style.viewTransitionName = "selected-card";
withViewTransition(() => renderDetail(data));
```

---

## Motion checklist (before handover)

1. `<MotionConfig reducedMotion="user">` exists at the root; every looping
   or canvas effect has a reduced-motion branch that settles to its final
   state (DECISIONS D5, D9).
2. At most one orchestrated entrance per viewport; total stagger ≤ 0.5s;
   micro-interaction durations 0.2–0.5s (count-up reveal 0.6s is the only
   exception, and it fires once).
3. Only `transform` and `opacity` are animated — grep the source for
   `width`, `height`, `top`, `left` inside any `animate`/`transition` and
   the build fails.
4. Springs come from the named presets (`snappy` / `bouncy` / `smooth` /
   `gentle`) — no inline `stiffness`/`damping` objects repeated per element.
5. Every conditional element that disappears has an `exit` through
   `<AnimatePresence>`, and the exit is faster (0.15–0.2s) than the entrance.
6. No number is counted up unless it comes from the page's real data;
   no marquee, counter or spotlight runs on a data-dense screen.
7. Effect budget (DECISIONS D6): at most one hero effect per page, zero on
   data-dense screens; canvas/WebGL heroes only with a still twin.
8. Durations follow element size (M10 table); exits are shorter than
   entrances; `transform-origin` faces the trigger.
9. The staged hero entrance (M11, 100ms) is used only for the hero;
   lists keep the M3 stagger (0.06s, total ≤ 0.5s).
10. Icon swaps cross-fade per M12; press is 0.96 / 150ms / ease-out;
    disabled controls never scale; a `static` opt-out exists.
11. Drags snap per M13 and have a single-pointer alternative.
12. Theme switches suppress transitions per M14; `will-change` names
    one animated property and only after an observed stutter or jump.
13. Loops follow M15: cycle 2.5–4s, ≤1 per screen, pause button 32px
    for anything moving past 5s, tech budget (1 timed loop + 1
    effect, 1 count, ≤4 live WebGL contexts).
14. Carousels follow patterns/carousel.md (S31): one slide in view,
    ≤24px peek, 3–8 slides, one fixed height, 44px prev/next, dots
    as buttons, live counter, inert off-screen slides, autoplay off
    by default with a 32px pause disc when on. Text swaps follow
    M17: slot sized to the widest value, ≥2.5s per value, 0.3s
    opacity + 4px rise, one pass by default, final value static
    under reduced motion.
15. View transitions follow M18: root fade 180–300ms, morph
    250–400ms, 500ms ceiling, names unique at capture and cleaned
    up, slow work before the callback, reduced motion handled in
    the helper and the pseudo-element CSS, unsupported browsers
    update directly.
