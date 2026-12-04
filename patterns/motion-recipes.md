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
> // app root — mandatory, checked by the verifier (DECISIONS D9)
> import { MotionConfig } from "motion/react";
> <MotionConfig reducedMotion="user">{children}</MotionConfig>
> ```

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
is no count-up; there is a fabricated number, and the verifier rejects it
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
