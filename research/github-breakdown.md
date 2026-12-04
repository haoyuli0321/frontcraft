# frontcraft — GitHub Deep Research and Teardown (Milestone M1)

> **Scope.** What top-tier open-source frontend work actually does at source level — composition, accessibility, motion, design tokens — and where existing frontend-design skills and generators fall short, so frontcraft can be built on mechanisms, not adjectives.
>
> **Method.** Every repo below was fetched from GitHub (repository page and README) or from its documentation/skill file on 2026-12-04. Star counts are the counts shown by GitHub on that fetch date; where secondary sources disagree, the disagreement is stated instead of picking a number. Code excerpts are short quotations used to prove a mechanism. Where a project has no public repository, that is stated explicitly — no contents are claimed for it.
>
> **How to read this document.** Each teardown follows the same shape: *what it is → mechanism extracted (with code) → what frontcraft adopts → what frontcraft avoids*. Section 5 turns the competitor gaps into a differentiator table. Section 6 is the verified source list.

---

## Executive summary — top 10 findings

1. **Behaviour and appearance are separate layers, and the best libraries enforce the split in code, not in prose.** Radix Primitives (`radix-ui/primitives`, 19,791 stars on 2026-12-04) and Base UI (`mui/base-ui`, 11,571 stars) ship *unstyled* components: they own keyboard navigation, focus management, ARIA wiring, portals and scroll-lock, and ship no CSS. The visual layer is entirely the consumer's. frontcraft must therefore never generate a hand-rolled dialog, menu, select or tooltip — it must compose a primitive and style it.
2. **Composition has exactly two proven mechanisms, and they are not interchangeable.** Radix uses `Slot` + `asChild`: `Slot` clones its single child and merges props, event handlers and refs onto it (`mergeProps` + `composeRefs` + `cloneElement`). Base UI replaces it with a `render` prop (`<Dialog.Trigger render={<MyButton />}>`) backed by `useRender` / `mergeProps`, and requires the rendered element to forward its ref and spread every received prop. frontcraft must teach one mechanism per stack and forbid the other in that stack, or the generated code will silently drop ARIA props.
3. **Accessibility is a state machine exposed as data attributes, not a checklist.** Radix and Base UI publish state as `data-state`, `data-open` / `data-closed`, `data-disabled`, `data-side`, `data-highlighted`, and Base UI adds `data-starting-style` / `data-ending-style` for enter/exit animation. Styling keys off those attributes (`data-[state=open]:…` in Tailwind). The same attributes are the test hooks: if a generated component does not emit them, its accessibility cannot be verified by selector.
4. **shadcn/ui is a distribution model, not a component library.** `shadcn-ui/ui` (129,930 stars) has no runtime package to import: `npx shadcn@latest add <component>` copies source into the project (`components/ui/…`), and the project owns it. That is why v0, Magic UI, Aceternity UI and React Bits can all reuse the same install path. frontcraft should generate *owned source files* with the same property — editable, vendored, diffable — rather than a black-box dependency.
5. **Theming is a three-layer chain with one fatal version split.** In shadcn/ui on Tailwind v4 the chain is: CSS custom properties in `:root` / `.dark` → `@theme inline { --color-background: var(--background); … }` → utilities (`bg-background`, `text-foreground`). Values are OKLCH in v4 (`--background: oklch(1 0 0)`) and space-separated HSL in v3 (`0 0% 100%` wrapped as `hsl(var(--background))`). Mixing the two conventions is, per the shadcn theming skill reviewed, "the single largest source of style bugs" in generated shadcn projects. frontcraft must detect the Tailwind major version *first* and branch every token decision from it.
6. **Radix Colors is the only colour system in this set that assigns every step a job.** Each hue has 12 steps: 1–2 app/subtle backgrounds, 3–5 interactive backgrounds (normal / hover / pressed), 6–8 borders (subtle / interactive / strong + focus), 9 solid (highest chroma) / 10 its hover, 11 low-contrast text, 12 high-contrast text. Text steps are engineered to APCA Lc 60 (step 11) and Lc 90 (step 12) on steps 1–2. frontcraft should adopt step-role mapping and forbid arbitrary hex picks for text, borders and fills.
7. **Motion quality is a numbers game, not a vibe.** Motion (`motiondivision/motion`, 36,062 stars; formerly Framer Motion, import `motion/react`) defaults to springs for movement and tweens for visual properties. The reusable presets found in production skills are: snappy `stiffness: 400, damping: 30` (buttons, toggles); bouncy `stiffness: 300, damping: 12` (notifications); smooth `stiffness: 200, damping: 20` (dialogs, drawers); gentle `stiffness: 120, damping: 14` (backgrounds). Orchestration is parent-owned: `staggerChildren: 0.06`, `delayChildren: 0.1–0.15`, with the newer `stagger(0.06, { startDelay: 0.1 })` helper replacing deprecated `staggerChildren` in current types. Entrances in the best examples are `opacity 0 → 1, y 8–24 → 0` over `0.2–0.5 s`.
8. **Restraint is implemented, not advised.** The expensive-feeling libraries animate transform and opacity only, keep durations short, animate one thing at a time, and gate everything on reduced motion: `useReducedMotion()` (zero out translation/scale, keep opacity fades) and `<MotionConfig reducedMotion="user">` app-wide. Magic UI and React Bits effects that ignore this — continuous particle fields, looping gradients, cursor-chasing glows on every card — are the cheap end of the same catalogues. frontcraft must cap simultaneous animated elements, cap stagger totals, and require a reduced-motion branch in every motion snippet.
9. **The copy-paste effect libraries are catalogues, not systems.** Magic UI (`magicuidesign/magicui`, 23,874 stars, MIT, 74+ components via a `registry.json`), Aceternity UI (no public repository found; components served from `ui.aceternity.com/registry/{name}.json`, free tier plus paid All-Access licence) and React Bits (`DavidHDev/react-bits`, README claims 215+ components in four flavours JS/TS × CSS/Tailwind, MIT + Commons Clause) all distribute *source files*, not packages. Their value is a searchable registry + per-component dependency list. Their weakness is the same: no shared token layer, no accessibility contract, no verification. frontcraft must treat them as a *parts bin with a budget* (at most one hero effect per page, never on data-dense screens), never as a design system.
10. **Every existing frontend-design skill fails the same way: it is prose, not a loop.** Anthropic's `frontend-design` skill is a single 9,390-byte, 71-line `SKILL.md` with no scripts, no tokens and no component inventory; it cannot know a project's theme or components. `ui-ux-pro-max-skill` is the closest competitor — a local CSV database plus a Python search script (`search.py --design-system`) with 67 styles, 96 palettes, 57 font pairings and 192 industry rules — but it still emits a *document*, not a verified page. `taste-skill` (Leonxlnx) is the only one with a real verification loop (scripts deal a direction, a headless-browser checker inspects the page at 1440/1024/768/390 px, a finish gate blocks handover), and it is explicitly scoped to company/marketing sites, not product UI. The open gap frontcraft owns: **tokens + primitives + motion budgets + a machine-checkable verification loop, for product UI as well as landing pages, across Claude Code, Cursor, Codex, Antigravity and generic chat models.**

---

## 1. Component architecture & accessibility

### 1.1 Radix UI Primitives — `radix-ui/primitives`

- **Repo:** https://github.com/radix-ui/primitives — 19,791 stars, MIT, maintained by WorkOS, created 2020-06-19. README (fetched 2026-12-04): "An open-source UI component library for building high-quality, accessible design systems and web apps" and "a low-level UI component library with a focus on accessibility, customization and developer experience. You can use these components either as the base layer of your design system, or adopt them incrementally."
- **What it does.** 30+ unstyled primitives (Dialog, DropdownMenu, Popover, Select, Tooltip, Tabs, Accordion, Slider, Checkbox, Switch, NavigationMenu, Toast, …). Each primitive is a *compound component*: a set of named parts that compose explicitly and share state through context.

```tsx
import * as Dialog from "@radix-ui/react-dialog";

<Dialog.Root>
  <Dialog.Trigger>Open</Dialog.Trigger>
  <Dialog.Portal>
    <Dialog.Overlay />
    <Dialog.Content>
      <Dialog.Title>…</Dialog.Title>
      <Dialog.Description>…</Dialog.Description>
      <Dialog.Close>Close</Dialog.Close>
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>
```

Each part has one job: `Root` owns open/closed state and provides it via context; `Trigger` opens and receives `aria-expanded` / `aria-haspopup`; `Portal` renders into `document.body` so stacking contexts cannot trap the overlay; `Overlay` owns dismiss-on-click; `Content` owns the focus trap. That decomposition is the mechanism frontcraft should copy: **one part, one responsibility, state in context, never in a prop-drilled boolean the generator invents.**

- **Composition mechanism — `Slot` / `asChild`.** `Slot` "merges its props onto its immediate child." Internally `SlotClone` does three things:

```tsx
// Simplified from @radix-ui/react-slot
function SlotClone({ children, ...slotProps }, forwardedRef) {
  if (isValidElement(children)) {
    const mergedProps = mergeProps(slotProps, children.props); // child wins; handlers compose
    const mergedRef = forwardedRef
      ? composeRefs(forwardedRef, children.props.ref)
      : children.props.ref;
    return cloneElement(children, { ...mergedProps, ref: mergedRef });
  }
}
```

`mergeProps` spreads slot props first, then child props, and for any event handler present on both sides returns a composed function that calls the child handler *then* the slot handler. `composeRefs` calls every ref with the same node. The consumer-facing form is:

```tsx
const Comp = asChild ? Slot : "button";
return <Comp className={cn(buttonVariants({ variant, size, className }))} {...props} />;
```

```tsx
<Button asChild><a href="/about">About</a></Button> // one <a>, not <button><a>
```

Without `asChild`, a `<button>` wrapping an `<a>` is invalid HTML and breaks the ARIA tree. With it, the single element carries behaviour props, styles and ref. Packaging note: Radix now ships a unified `radix-ui` npm package (v1.6.7, July 2026) with per-primitive subpaths (`radix-ui/dialog`, …); the old `@radix-ui/react-*` packages are still published and not deprecated. frontcraft should emit the unified import for new projects and never mix the two in one file.

- **How accessibility is actually implemented.** Radix does not ship an "accessibility checklist"; each primitive implements the corresponding WAI-ARIA pattern in code: focus trap while open, initial focus on the first focusable element, focus return to the trigger on close, Escape to close, click-outside to close (configurable), inert background content, `aria-modal` / `aria-labelledby` / `aria-describedby` on dialogs, roving tabindex and arrow-key navigation on menus/tabs/selects, and scroll-lock on `body` while an overlay is open. The generator's job is to *not break* that: never wrap a primitive part in an extra element that intercepts focus, never re-implement Escape handling, never render `Content` outside `Portal`.
- **Styling layer.** Radix ships no CSS. State is published as data attributes — `data-state="open|closed"`, `data-disabled`, `data-highlighted`, `data-side="top|bottom|left|right"`, `data-orientation` — and styling keys off them. In Tailwind that is `data-[state=open]:animate-in`, `data-[side=bottom]:slide-in-from-top-2`, etc. shadcn/ui's entire visual layer is this convention plus `cn()` (`clsx` + `tailwind-merge`).
- **What frontcraft adopts:** compound parts + context-owned state; `asChild`/`Slot` for every polymorphic component; data-attribute styling; Portal for every overlay; focus trap / return / Escape as non-negotiable, inherited behaviour.
- **What frontcraft avoids:** hand-rolled `useState<boolean>` modals/menus; wrapper `<div>`s between a primitive and its child; `onClick`-only dismissal; inventing ARIA attributes the primitive already sets (duplicated `role="dialog"` or `aria-modal` on a Radix `Content` is a bug, not diligence).

### 1.2 Base UI — `mui/base-ui`

- **Repo:** https://github.com/mui/base-ui — 11,571 stars, MIT, default branch `master`, created 2024-02-23. README: "From the creators of Radix, Floating UI, and Material UI, Base UI is an unstyled UI component library for building accessible user interfaces." Team listed in the README includes Colm Tuite (Radix co-creator), James Nelson (Floating UI) and MUI maintainers. It reached stable v1.0 in December 2025; secondary sources report v1.7–v1.8 by September–October 2026 with roughly monthly minors.
- **What it does.** ~30–37 unstyled primitives (Dialog, AlertDialog, Popover, Select, Menu, Tooltip, Accordion, Tabs, Slider, Switch, Checkbox, NumberField, Combobox, Autocomplete, Toast, Toolbar, Meter, PreviewCard, Drawer with swipe-to-dismiss, OTP Field) — a superset of Radix in the hard-inputs area (NumberField with scrubbing, Combobox, Autocomplete), which Radix never shipped.
- **Composition mechanism — `render` prop, not `asChild`.** This is the single most important migration fact in this document. Base UI has **no** `Slot` and **no** `asChild`. Polymorphism goes through `render`:

```tsx
import { Dialog } from "@base-ui/react/dialog";

<Dialog.Root>
  <Dialog.Trigger render={<button className="…">Open</button>} />
  {/* or a render function: render={(props) => <button {...props} />} */}
  <Dialog.Portal>
    <Dialog.Backdrop />
    <Dialog.Popup>…</Dialog.Popup>
  </Dialog.Portal>
</Dialog.Root>
```

The rules, stated identically in the Base UI skill files reviewed: the element passed to `render` **must forward its ref and spread every received prop onto its DOM node** — that spread is what carries event handlers and ARIA wiring. The internal helpers are `useRender` (`@base-ui/react/use-render`) and `mergeProps` (`@base-ui/react/merge-props`), the Base UI analogues of Radix's `Slot`/`mergeProps`. frontcraft must never emit `asChild` against Base UI and never emit `render` against Radix; the two are not aliases.

- **Positioning mechanism — `Portal > Positioner > Popup`.** Floating UI is built in, and the part split is the mechanism:

```tsx
<Popover.Root>
  <Popover.Trigger />
  <Popover.Portal>
    <Popover.Positioner side="bottom" align="start" sideOffset={8} collisionPadding={16}>
      <Popover.Popup>…</Popover.Popup>
      <Popover.Arrow />
    </Popover.Positioner>
  </Popover.Portal>
</Popover.Root>
```

Every positioning prop — `side`, `align`, `sideOffset`, `collisionPadding`, `alignItemWithTrigger` — lives on `Positioner`, never on `Popup`. The reason is structural: the positioned element is a different element from the decorated one, so the consumer's transforms never fight the positioning math. Base UI also exposes positioning as CSS variables on the positioned element (`--anchor-width`, `--popup-width` / `--popup-height`, replacing Radix's `--radix-popover-trigger-width` / `--radix-navigation-menu-viewport-*`). A generated `width: var(--anchor-width)` on a Select popup is correct; a hardcoded `w-[200px]` is a regression.

- **State, styling and veto.** State is published as data attributes *and* as an argument to `className`/`style` functions. The attributes include `data-open` / `data-closed`, `data-starting-style` / `data-ending-style` (the enter/exit animation hooks — style the *starting* frame, let the browser transition to the resting frame, instead of keyframing both directions by hand), and `data-popup-open` on triggers. Every change handler receives an `eventDetails` object whose `cancel()` method vetoes the state change — the correct way to implement "don't close this dialog while the form is dirty", instead of fighting `onOpenChange` after the fact. Never mirror popup state into local React state to drive styles; the attributes are already correct and cost no render.
- **Accessibility.** Same contract as Radix — WAI-ARIA patterns, keyboard navigation, focus management — plus Floating UI collision/flip handling so a popup never renders off-screen or under a keyboard trap. The `Field` / `Fieldset` / `Form` parts wire `id`, `aria-describedby` and `aria-invalid` for form controls, which is the part Radix leaves to the consumer.
- **What frontcraft adopts:** `render`-prop composition for Base UI stacks; `Portal > Positioner > Popup` nesting as a lintable rule; `data-starting-style` / `data-ending-style` for enter/exit; `eventDetails.cancel()` for vetoable closes; Base UI for NumberField/Combobox/Autocomplete/Toast where Radix has no equivalent.
- **What frontcraft avoids:** importing the frozen `@base-ui-components/react` package (frozen at a release candidate; current package is `@base-ui/react`, imported per subpath, e.g. `@base-ui/react/popover`); putting positioning props on `Popup`; styling from mirrored React state.

### 1.3 shadcn/ui — `shadcn-ui/ui`

- **Repo:** https://github.com/shadcn-ui/ui — 129,930 stars, MIT, created 2023-01-04. README: "A set of beautifully designed components that you can customize, extend, and build on. Start here then make it your own. Open Source. Open Code. **Use this to build your own component library**."
- **What it is.** Not a library in the npm sense. There is no `shadcn-ui` runtime import. The CLI (`npx shadcn@latest add <component>`) copies component source into the project, typically `components/ui/<name>.tsx`, together with its dependencies, and the project owns the file thereafter. The repo's topics list is itself evidence of the architecture: `base-ui`, `radix-ui`, `react-aria`, `tailwindcss` — the current codebase supports Radix, Base UI and React Aria as interchangeable behaviour bases behind the same styled shells. A bug fix upstream does not propagate; the consumer re-runs `add` and reviews the diff. frontcraft should generate code with exactly this property: vendored, editable, diffable source — never a private dependency the user cannot open.
- **The canonical component shape.** Every shadcn component follows the same construction, visible in `components/ui/button.tsx` in thousands of projects:

```tsx
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md font-medium transition-colors …",
  {
    variants: {
      variant: { default: "bg-primary text-primary-foreground hover:bg-primary/90", … },
      size: { default: "h-10 px-4 py-2", sm: "h-8 px-3 text-sm", lg: "h-12 px-6 text-lg" },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

function Button({ className, variant, size, asChild = false, ...props }) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}
```

Three mechanisms in one file, each worth copying verbatim: (1) `cva` (class-variance-authority) declares variants as data, with `defaultVariants`, so a variant is a *name*, not a pasted class string; (2) `cn()` (`clsx` + `tailwind-merge`) merges classes so a consumer `className` overrides rather than duplicates conflicting utilities; (3) `asChild`/`Slot` for polymorphism (§1.1). A generated component that pastes `bg-blue-600 hover:bg-blue-700` inline in three places has failed all three.
- **Theming — the three-layer chain (§3.4 gives the numbers).** shadcn's docs state: "We use and recommend CSS variables for theming. This gives you semantic theme tokens like `background`, `foreground`, and `primary` that components use by default." The chain is:

```css
/* 1. Values — app/globals.css */
:root { --background: oklch(1 0 0); --foreground: oklch(0.145 0 0);
        --primary: oklch(0.205 0 0); --primary-foreground: oklch(0.985 0 0); }
.dark { --background: oklch(0.145 0 0); --foreground: oklch(0.985 0 0);
        --primary: oklch(0.922 0 0); --primary-foreground: oklch(0.205 0 0); }

/* 2. Mapping — Tailwind v4 */
@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
}
@custom-variant dark (&:is(.dark *));
```

```tsx
/* 3. Utilities — components never see a hex */
<button className="bg-primary text-primary-foreground" />
```

Tokens come in semantic pairs (surface + `-foreground`); the radius scale derives from one token (`--radius-sm: calc(var(--radius) * 0.6)` … `--radius-4xl` via `@theme inline`); chart and sidebar tokens (`--chart-1…5`, `--sidebar-*`) are separate namespaces. The v3/v4 split is the trap: v3 uses HSL space-separated values (`--background: 0 0% 100%`) with `hsl(var(--background))` wrappers in `tailwind.config.js`; v4 uses OKLCH (`oklch(1 0 0)`) with bare `var(--background)` and `@theme inline`. Mixing them produces grey, washed-out or unapplied themes — the most common generated-shadcn bug in the skills reviewed. frontcraft's first theming question must always be the Tailwind major version.
- **What frontcraft adopts:** vendored-source distribution; `cva` + `cn()` + `asChild` as the canonical component shape; semantic token pairs; `@theme inline` mapping; `components.json` (`tailwind.cssVariables: true` by default) as the source of truth for whether tokens exist at all.
- **What frontcraft avoids:** hard-coded hex/RGB in components; inventing a new button variant system per page; `init --no-css-variables` (inline utilities instead of tokens) unless the user explicitly asks for a token-less page; shipping a component without its `cn` util.

### 1.4 Cross-cutting: what "accessible" must mean in generated code

| Requirement | Mechanism (not advice) | Failing pattern frontcraft must reject |
|---|---|---|
| Dialog/modal | Radix `Dialog` / Base UI `Dialog`: Portal + focus trap + focus return + Escape + inert background | `useState` + fixed `<div>`, no trap, no return |
| Menu / select | Roving tabindex + arrow keys + typeahead, owned by the primitive | Custom `<ul>` with `onClick` only |
| Tooltip | `delayDuration`, `data-state`, Portal; never `title=` alone for interactive content | `title` attribute as the only label |
| Focus visibility | `:focus-visible` ring from `--ring` token (`ring-ring`, 2px, offset 2px); never `outline: none` without a replacement | `outline-none` with no ring |
| Form labelling | `Field` / `FormControl` wiring `id` + `aria-describedby` + `aria-invalid`; visible `<label>` | Placeholder as the only label |
| Contrast | WCAG AA: 4.5:1 normal text, 3:1 large text (≥24px, or ≥~18.66px bold) and non-text (1.4.11); AAA 7:1 / 4.5:1 (§3.3) | Grey-on-grey secondary text at 2.8:1 |
| Reduced motion | `useReducedMotion()` / `<MotionConfig reducedMotion="user">` (§2.5) | Looping animation with no media-query branch |


---

## 2. Visual craft & micro-interaction motion

### 2.1 Motion (formerly Framer Motion) — `motiondivision/motion`

- **Repo:** https://github.com/motiondivision/motion — 36,062 stars, MIT, created 2018-11-16. README: "An open source animation library for JavaScript, React and Vue", "Hybrid engine: Power of JavaScript combined with native browser APIs for 120fps, GPU-accelerated animations", "Batteries included: Gestures, springs, layout transitions, scroll-linked effects, timelines." The rename is stated in the README itself: "**Note:** Framer Motion is now Motion. Import from `motion/react` instead of `framer-motion`." (The similarly named `motion/motion` repo on GitHub is a different, archived JavaScript CLI by steelbrain — frontcraft must never cite it as the animation library.)
- **Install / import (current):**

```bash
npm install motion
```

```tsx
import { motion, AnimatePresence, useReducedMotion, MotionConfig } from "motion/react";
```

The old `framer-motion` package is still published in lockstep (same version numbers), but new code must use `motion/react`. Motion also ships its own agent surface — `npx motion-ai` installs a free `/motion` skill and MCP servers (`https://mcp.motion.dev`, no account) — which frontcraft should treat as a *reference implementation* of a library-owned skill, not as a competitor: it teaches the library's own API, not design judgement.
- **Core mechanism — `motion.*` + `initial` / `animate` / `exit` / `transition`.** Any HTML/SVG element becomes animatable by prefixing it with `motion.`; the four props are the whole API surface for 90% of work:

```tsx
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ type: "spring", stiffness: 400, damping: 30 }}
/>
```

`initial` is the pre-mount state (without it there is no entrance); `animate` is the target the element is driven toward whenever it changes; `exit` is the unmount target and requires an `<AnimatePresence>` parent; `transition` controls *how*. If `transition` is omitted, Motion applies a spring by default for layout/positional changes and a tween for opacity — a default frontcraft should make explicit rather than rely on.
- **Springs vs tweens — the decision rule.** Springs model a physical spring (overshoot, settle); tweens interpolate over a fixed duration with an easing curve. The rule extracted from the production skills reviewed: **springs for movement (x, y, scale, layout), tweens for visual properties (opacity, colour, filter), and tweens whenever duration must be exact.** Parameters:

| Parameter | Range in the sources | Effect |
|---|---|---|
| `stiffness` | 100–800 (default 100) | Higher = faster, snappier arrival |
| `damping` | 10–30 (default 10) | Higher = less bounce / less overshoot |
| `mass` | 0.5–2 (default 1) | Higher = heavier, slower to respond |

Reusable presets (convergent across two independent production skills):

| Feel | Config | Use |
|---|---|---|
| Snappy | `stiffness: 400, damping: 30` | Buttons, toggles |
| Bouncy | `stiffness: 300, damping: 12` | Notifications, playful UI |
| Smooth | `stiffness: 200, damping: 20` | Dialogs, drawers |
| Gentle | `stiffness: 120, damping: 14` | Backgrounds, subtle shifts |

A tween example from the same sources: `transition={{ type: "tween", duration: 0.2, ease: "easeOut" }}` for a fade-in — 0.2 s, not 0.5 s, for a micro-interaction. Per-property transitions are supported and should be used when a single duration would be wrong for both axes: `transition={{ x: { type: "spring", stiffness: 300 }, opacity: { duration: 0.2 } }}`.
- **Orchestration — variants, stagger, exit.** Variants are named states a parent passes down; propagation flows through *variant names*, not values. A child with no `variants` prop is skipped silently; a child that sets its own `animate` breaks the chain for itself and its subtree. The parent owns timing:

```tsx
const list = {
  hidden: {},
  show: { transition: { delayChildren: 0.1, staggerChildren: 0.06 } },
};
// Current API: staggerChildren is deprecated in types; the replacement is
const list2 = {
  hidden: {},
  show: { transition: { delayChildren: stagger(0.06, { startDelay: 0.1 }) } },
};
```

The parent's `hidden` variant is an empty object on purpose — the parent does not move, it only orchestrates. Typical stagger intervals in the sources: **0.05–0.1 s between children** (0.06 s is the most-cited value), first-child delay 0.1–0.2 s, `staggerDirection: 1 | -1` to reverse. Exits go through `<AnimatePresence mode="wait">` and should be *faster* than entrances (0.15–0.2 s). `layout` and `layoutId` give FLIP shared-element transitions with scale-distortion correction — the mechanism behind "the card grows into the detail view" — and `useScroll` + `useTransform` drive scroll-linked values without re-rendering (motion values update the DOM directly).
- **What makes it feel expensive vs cheap.** Expensive: one entrance per screen, 0.2–0.5 s, `y: 8–24px` only, opacity paired with a small translation, spring for the moving part, stagger capped so the whole sequence lands within ~0.6 s, exit faster than entrance, and nothing loops. Cheap: every card animating on scroll with a 0.8 s duration, `y: 50px` + scale + blur at once, staggered lists of 12 items taking 1.5 s to finish, and layout animation on elements whose size the generator also animates by hand. frontcraft's motion budget (to be enforced by its verifier): at most one orchestrated entrance per viewport, total stagger ≤ 0.5 s, no duration > 0.5 s for micro-interactions, transform/opacity only (never `width`, `height`, `top`/`left` — those force layout).
- **What frontcraft adopts:** `motion/react` imports; spring presets as named tokens; variant orchestration with the parent owning timing; `AnimatePresence` for every conditional element that disappears; `layoutId` for shared-element moves.
- **What frontcraft avoids:** `framer-motion` imports in new code; inline `animate` objects repeated per element instead of shared variants; animating layout properties; durations above 0.5 s for feedback motion.

### 2.2 Magic UI — `magicuidesign/magicui`

- **Repo:** https://github.com/magicuidesign/magicui — 23,874 stars, MIT, created 2023-06-26. README: "UI Library for Design Engineers. Animated components and effects you can copy and paste into your apps. Free. Open Source." Docs at https://magicui.design/docs; the repo root carries a `registry.json` and a `skills/magic-ui` directory.
- **What it does.** 74+ animated components (per the MCP registry documentation reviewed) in categories: text animations (aurora-text, morphing-text, line-shadow-text), background effects (warp-background, grid-pattern, dot-pattern), cards (magic-card, neon-gradient-card, bento-grid), interactive elements (lens, pointer, smooth-cursor), particle effects (particles, meteors, flickering-grid), and utilities (shimmer-button, globe, marquee, scroll-progress, hero-video-dialog, tweet-card, code-comparison).
- **Distribution mechanism — shadcn registry, not a package.** There is no `magic-ui` runtime import. Components install through the shadcn CLI and land as owned source:

```bash
npx magicui-cli add animated-beam
# or: npx shadcn@latest add @magicui/animated-beam  (registry form)
# → copies source into components/magicui/animated-beam.tsx
```

The root `registry.json` enumerates components and their files; the CLI fetches that metadata, writes the source, and installs the declared dependencies. Most components depend on `motion` (Framer Motion) and `tw-animate-css`. A dedicated MCP server (`magicuidesign/mcp`, 233 stars) exposes the registry to editors. This is the same distribution model as shadcn/ui (§1.3) and is the reason Magic UI composes cleanly with a shadcn project: it assumes `cn()` already exists.
- **Source-level mechanisms (what actually makes the effects).** The effects are not a single technique; they are a small set of reusable tricks, and frontcraft should name the trick per component instead of pasting the component:
  - **Marquee / scrolling ticker:** duplicated content + a CSS keyframe translating `-50%`, `animation-duration` in the 20–40 s range for a full loop, `pause on hover`. Cheap when the loop seam is visible; expensive when the duplicated half is exact.
  - **Shimmer button / gradient animation:** a `background-size: 200%` linear gradient animated by `background-position`, or a pseudo-element sweep; the restraint is that only the *button* shimmers, never the page.
  - **Number counters / animated numbers:** a motion value driven by `useInView` + `animate()`, formatted per frame — never a CSS count-up on fabricated data.
  - **Particles / meteors / grids:** canvas or absolutely-positioned divs with randomised delays; the expensive versions cap particle count, respect `prefers-reduced-motion` by settling to the final state, and never sit behind body text at full opacity.
  - **Bento / magic-card spotlight:** a radial gradient positioned by CSS variables set from pointer coordinates (`--x`, `--y` updated on `onMouseMove`), masked to the card — the same pointer-tracking trick Aceternity's Spotlight uses (§2.3). The cost is one `mousemove` listener per card; the budget is one spotlight surface per screen.
- **What frontcraft adopts:** the registry distribution model; the per-component dependency list (install only what the chosen component needs); the trick-level vocabulary (marquee = duplicated content + translate, spotlight = pointer-driven CSS variables); the "one hero effect per page" budget.
- **What frontcraft avoids:** stacking three Magic UI effects on one screen; using particle/grid backgrounds behind dense text; animating fabricated numbers (a counter must count a real value); importing the whole catalogue when one component is needed.

### 2.3 Aceternity UI — no public repository (verified absence)

- **Site:** https://ui.aceternity.com — **no public GitHub repository could be found.** Two independent directory reviews (November 2026) state this explicitly: "The component library itself has no public open-source repository that we could find" and "The directory links no repository for Aceternity UI. Its site is https://ui.aceternity.com/." The task brief's suggested path `aceternity/aceternity-ui` does not resolve to a repository; do not cite it. What exists is a shadcn-compatible registry: each component is a source file served from `https://ui.aceternity.com/registry/{name}.json`, installed with `npx shadcn@latest add @aceternity/<name>` into `components/ui/`, plus a paid Pro tier (All-Access, listed November 2026 at $169/year or $199 lifetime; free tier covers 118+ components, 200+ including blocks/templates per the site's own count).
- **What it does (from the site and its skill files).** 100+ animated components in 15 categories: backgrounds & effects (28 — Background Beams, Wavy Background, Aurora Background), cards (15 — 3D Card Effect, Glare Card, Comet Card, Card Spotlight), scroll & parallax (5), text (10), buttons (4), navigation (7), plus forms, modals, carousels and 3D effects. Built with Tailwind CSS and Motion (`motion/react` in current registry entries; older skill files still say `framer-motion`), `clsx` + `tailwind-merge` via the shared `cn` util, and `simplex-noise` for canvas waves. All components are dark-mode first.
- **Source-level mechanisms (from published component source, via the skill files that reproduce it).**
  - **3D Card Effect:** CSS `perspective` on the container + `transform-style: preserve-3d` on the body; each `CardItem` carries a `translateZ` prop (e.g. `translateZ="50"`), and pointer position over the container drives `rotateX`/`rotateY` (typically capped at ~10–15°). The expensive feel comes from the cap and from `transition: transform 0.1–0.2s ease-out` smoothing — uncapped tilt that follows the cursor 1:1 feels seasick.
  - **Spotlight:** a radial gradient (`bg-[radial-gradient(...)]`) whose centre follows the pointer via state or CSS variables; identical in principle to Magic UI's magic-card.
  - **Background Beams:** SVG paths with animated gradient strokes / moving dash offsets; **Wavy Background** is a `<canvas>` driven by simplex noise. Both are hero-only: they cost a canvas or an SVG animation loop and must be disabled under reduced motion.
  - **Moving Border:** a conic-gradient border with a rotating highlight (CSS `@property --angle` + keyframes, or a Motion-driven rotation); the restraint is that it marks *one* CTA or *one* featured card, never a grid.
- **What frontcraft adopts:** the 3D-card transform stack (`perspective` + `preserve-3d` + capped `translateZ`/`rotate`); pointer-driven spotlight via CSS variables; the registry install path (`@aceternity/<name>`).
- **What frontcraft avoids:** citing a repository that does not exist; using Aceternity's dark-mode-first components on a light page without re-theming their hard-coded dark values; stacking a canvas background + a spotlight + a 3D tilt on the same screen; using the paid blocks/templates (licence: unlimited end products, no redistribution of source, no reselling of templates) as if they were MIT.

### 2.4 React Bits — `DavidHDev/react-bits`

- **Repo:** https://github.com/DavidHDev/react-bits — README (fetched via search index, 2026-12-04) describes it as "the largest open-source library of animated, interactive, and customizable React & Next.js components for building standout web products and experiences." It claims **215+ free animated components and backgrounds** in four categories: Text Animations 33, Animations 38, Components 48, Backgrounds 63, plus Micro 34 in some counts (category counts vary between the README and the site as components are added weekly — cite the README's 215+ total, not a summed category count). **Star count: do not cite a single figure.** Secondary sources disagree materially (38k in one skill directory, ~48k in another review, 43.6k on the site in August 2026); the repo page itself was not opened for a star read in this pass, so frontcraft must not assert a number. Licence: **MIT + Commons Clause** — use in apps/sites/products is allowed, but reselling, sublicensing, redistributing or porting the components as a competing component bundle is not. That clause matters: frontcraft may *use* React Bits components and may teach their patterns, but must not re-bundle them as a competing library.
- **Distribution mechanism — four flavours, two CLIs.** Every component ships in JS-CSS, JS-TW, TS-CSS and TS-TW variants, installed per component:

```bash
npx shadcn@latest add @react-bits/SplitText-TS-TW
# or
npx jsrepo@latest add https://reactbits.dev/r/SplitText-TS-TW
```

with `"@react-bits": "https://reactbits.dev/r/{name}.json"` added to `components.json` registries. It also works with the shadcn MCP server, and publishes `reactbits.dev/llms.txt` for agents. The four-flavour matrix is the mechanism worth copying: the *same* component, four stack fits, chosen by suffix — frontcraft should offer the same choice (TS+Tailwind vs TS+plain CSS) rather than assuming Tailwind.
- **Source-level mechanisms.** Dependencies vary per component (`motion`, `gsap`, `three`, `ogl`); the skill directory's dependency map is the right model — install only what the chosen component needs. Representative mechanisms: `SplitText`/`BlurText` split a heading into per-word/per-character spans and stagger them (0.03–0.06 s per unit, cf. §2.1); `Magnet` translates an element a fraction (typically 0.3–0.5×) of the pointer offset from its centre and springs back on leave; `ScrollReveal`/`ScrollFloat` use `whileInView` with `viewport={{ once: true, margin: "-10%" }}` so a reveal fires once and never replays on scroll-up; shader backgrounds (Aurora, Galaxy, Liquid Chrome) are WebGL/canvas and are the most expensive items in the catalogue — hero-only, with a still twin. The catalogue also includes creative tools (Background Studio, Shape Magic, Texture Lab) for tuning a background live before copying its parameters — a workflow frontcraft should imitate (tune parameters, then freeze them as tokens, never ship a live playground as production code).
- **What frontcraft adopts:** the per-component dependency map; `viewport={{ once: true }}` for scroll reveals; magnet/spring-back for interactive elements; the four-flavour install suffix as a model for stack choice.
- **What frontcraft avoids:** re-bundling React Bits as a competing library (Commons Clause); using a WebGL background on a data-dense screen; replaying scroll reveals; stacking cursor effects (BlobCursor + ClickSpark + SplashCursor on one page is three pointer listeners doing the same job).

### 2.5 Reduced motion and restraint — the cross-cutting rule

Motion's own skill surface and the production skills reviewed converge on one implementation, not a suggestion:

```tsx
import { useReducedMotion, MotionConfig } from "motion/react";

// App-wide: respect the OS setting for every Motion animation
<MotionConfig reducedMotion="user">{children}</MotionConfig>

// Per-component: keep opacity fades (they aid comprehension),
// zero out movement and scale, disable loops/parallax
const shouldReduceMotion = useReducedMotion();
const y = shouldReduceMotion ? 0 : 24;
```

The same rule in plain CSS is `@media (prefers-reduced-motion: reduce) { * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; } }` as a floor, with the Motion branch as the precise version. WCAG 2.2 criteria 2.3.3 (Animation from Interactions) and 2.2.2 (Pause, Stop, Hide) are the standards behind it: motion triggered by interaction must be disableable unless essential, and auto-playing motion over 5 s must be pausable. frontcraft's verifier must check: (a) a `MotionConfig reducedMotion="user"` or equivalent exists at the root; (b) every looping/canvas effect has a reduced-motion branch that settles to its final state; (c) no auto-playing animation runs longer than 5 s without a pause control. A page that fails (a) fails the motion review outright, however good it looks.


---

## 3. Design systems engineering — numbers, not adjectives

### 3.1 Type scale

Tailwind's default type scale (v3 and v4, same names) pairs every size with a line-height. The values below are the defaults a generator must know cold; inventing a size between two steps is how a page acquires 18 visually indistinguishable font sizes.

| Utility | Size | Line-height | Typical use |
|---|---|---|---|
| `text-xs` | 0.75rem / 12px | 1rem / 16px | Micro labels, timestamps |
| `text-sm` | 0.875rem / 14px | 1.25rem / 20px | Secondary text, captions, form fields |
| `text-base` | 1rem / 16px | 1.5rem / 24px | Body (default) |
| `text-lg` | 1.125rem / 18px | 1.75rem / 28px | Lead paragraphs, card titles |
| `text-xl` | 1.25rem / 20px | 1.75rem / 28px | Section headings |
| `text-2xl` | 1.5rem / 24px | 2rem / 32px | Page sub-headings |
| `text-3xl` | 1.875rem / 30px | 2.25rem / 36px | Page headings |
| `text-4xl` | 2.25rem / 36px | 2.5rem / 40px | Hero sub-headings |
| `text-5xl` | 3rem / 48px | 1 | Hero headings |
| `text-6xl` | 3.75rem / 60px | 1 | Display |
| `text-7xl`–`text-9xl` | 4.5rem / 72px – 8rem / 128px | 1 | Display only |

Rules extracted from the systems reviewed: **no more than 3 sizes on one screen; 2 families maximum (one display, one body, plus one mono for code/data); 2–3 weights (400 / 500 / 600, 700 for the hero only); body line-length 45–75 characters (`max-w-prose` = 65ch in Tailwind); display headings tighten tracking (`tracking-tighter`, `-0.02em` to `-0.03em` at 28–40px) and loosen it nowhere else.** GitHub Primer's product voice is the counter-example to display-type maximalism: 14px system sans, weight step 400 → 600, hierarchy from weight and colour, 20px only for occasional titles. Vercel Geist's published scale is even more explicit: base 14px; 11px/1.4 micro, 12px/1.4 captions, 14px/1.5 body, 16px/1.5 card titles, 20px/1.3 h3, 28px/1.2 h2 (`-0.02em`), 40px/1.1 h1 (`-0.03em`, weight 700 — the only 700 on the page). frontcraft should ship *one* named type ramp per project (9 steps maximum: 12, 14, 16, 18, 22, 28, 36, 48, 64) and reject any size off it.

### 3.2 Spacing grid

Tailwind v4 reduces the whole spacing system to one variable: `--spacing: 0.25rem` (4px at the 16px root). Every spacing utility is `calc(var(--spacing) * N)`: `p-4` = 16px, `gap-6` = 24px, `w-64` = 256px, `mt-12` = 48px. The named scale runs 0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64, 72, 80, 96; in v4 any integer works natively (`p-17` = `calc(var(--spacing) * 17)`), and `p-px` is exactly 1px. To convert a design measurement to a class, divide pixels by 4. The systems reviewed converge on an 8px rhythm built on the 4px base: micro gaps 4px, small gaps 8px, compact padding 12px, standard padding 16px, section separators 24px, major blocks 32px, section gaps 48px, page padding 64px (Geist); Carbon's published scale is 2, 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96, 160px with nothing off-scale; Primer uses the same 4px base in an 8px rhythm. Breakpoints are likewise fixed numbers, not choices: `sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536px. **frontcraft rule: every padding, margin, gap and size must be a scale token; an arbitrary value (`p-[13px]`, `w-[137px]`) requires a comment justifying why the scale cannot express it, and the verifier counts arbitrary values per page (budget: ≤ 3).**

### 3.3 Surface, elevation, radius, contrast

- **Surfaces.** The layering that recurs across Radix, shadcn and Primer is: page background → subtle background (step 2 / `bg-muted`) → card/elevated surface (`bg-card`, 1px border) → floating surface (`bg-popover`, border + shadow) → solid accent (`bg-primary`). Borders, not shadows, are the skeleton on dense product UI: Primer's rule, verified in a teardown of github.com, is "1px gray borders are the skeleton. Almost nothing floats. Shadows are for overlays only. A card with a soft shadow and no border is a different design system." frontcraft should default to `border` + `bg-card` for cards and reserve shadow for popovers, dialogs and toasts.
- **Elevation tokens (Tailwind defaults).** `shadow-sm` (0 1px 2px rgb(0 0 0 / 0.05)), `shadow` (0 1px 3px rgb(0 0 0 / 0.1), 0 1px 2px rgb(0 0 0 / 0.1)), `shadow-md` (0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)), `shadow-lg` / `shadow-xl` / `shadow-2xl` stepping up from there. Use at most three elevation levels per page: resting (none/`sm`), raised (`md`, cards on hover), floating (`lg`/`xl`, overlays only). A shadow on every card at rest is the single fastest way to make a page look generated.
- **Radius steps.** Tailwind defaults: `rounded-sm` 2px (v4: 0.25rem), `rounded` 4px, `rounded-md` 6px, `rounded-lg` 8px, `rounded-xl` 12px, `rounded-2xl` 16px, `rounded-3xl` 24px, `rounded-full` 9999px. shadcn derives the whole scale from one token: `--radius` (default 0.625rem / 10px in current scaffolds) with `--radius-sm: calc(var(--radius) * 0.6)`, `--radius-md: calc(var(--radius) * 0.75)`, `--radius-lg: var(--radius)`, `--radius-xl: calc(var(--radius) * 1.5)` (exact multipliers vary by scaffold version — read them from the project's `globals.css`, never assume). Geist's published scale is 4px badges/tags/inline code, 6px buttons/inputs/cards (default), 8px modals/larger panels, 9999px pill labels only. A cross-system survey of 122 design systems found the most common default radius is 8px (30 of 90 systems with a published spec). **frontcraft rule: one radius family per project (e.g. 6px default), pills only for labels, never for buttons.**
- **Contrast — WCAG 2.2, exact numbers.** Success criterion 1.4.3 (Contrast Minimum, AA): normal text **≥ 4.5:1** against its background; large text **≥ 3:1**. Large text means ≥ 18pt (24 CSS px) regular, or ≥ 14pt bold (~18.66 CSS px, weight ≥ 700). Criterion 1.4.6 (Enhanced, AAA): **7:1** normal, **4.5:1** large. Criterion 1.4.11 (Non-text Contrast, AA): **3:1** for UI components and meaningful graphics against adjacent colours — input borders, checkbox ticks, focus indicators, standalone icons, chart lines. The ratio is `(L1 + 0.05) / (L2 + 0.05)` from relative luminance `L = 0.2126R + 0.7152G + 0.0722B` (linearised sRGB); values must not be rounded — 4.49:1 fails 4.5:1. Placeholder text is *not* exempt (it is text people need to read); logos, disabled controls and purely decorative text are. frontcraft's verifier must compute ratios for every text/background pair it emits, not assert them.
- **Dark mode.** Two mechanisms, and the choice is load-bearing. (a) Radix Colors: every hue ships a matched dark scale under the *same step numbers* (`--blue-5` vs `--blueDark5`, alpha variants `--blueA5` / `--blueDarkA5`), so a component styled by step role re-themes light ↔ dark for free — no `dark:` variants in the markup at all. (b) shadcn: the same tokens redefined under `.dark` in `globals.css` (light `--background: oklch(1 0 0)` ↔ dark `--background: oklch(0.145 0 0)`; primary inverts, `oklch(0.205 0 0)` ↔ `oklch(0.922 0 0)`), with `@custom-variant dark (&:is(.dark *))` and `next-themes` (or a `localStorage` provider on Vite) plus `suppressHydrationWarning` on `<html>` to avoid a flash of the wrong theme. frontcraft must pick (a) or (b) per project and forbid mixing: a page that uses both `dark:bg-slate-900` utilities *and* `.dark` token overrides will drift.

### 3.4 Radix Colors — the step-role system (grounding for §3.3)

- **Repo:** https://github.com/radix-ui/colors — 1,763 stars, MIT. README: "A gorgeous, accessible color system." Install: `npm install @radix-ui/colors`.
- **The 12 steps, with jobs:**

| Steps | Role | Use |
|---|---|---|
| 1–2 | App & subtle backgrounds | Page background (1); subtle card/section fills, striped rows (2) |
| 3–5 | Interactive component backgrounds | Normal (3), hover (4), pressed/selected (5) |
| 6–8 | Borders | Subtle, non-interactive (6); interactive (7); strong + focus rings (8) |
| 9–10 | Solid backgrounds | Highest-chroma solid (9 — primary buttons, badges); its hover (10) |
| 11–12 | Text | Low-contrast text (11); high-contrast text (12) |

Every scale ships 12 solid steps + 12 alpha variants (`--blue-5` / `--blueA5`), in light and dark. Contrast is engineered with APCA (Accessible Perceptual Contrast Algorithm) rather than WCAG ratios: step 11 text on steps 1–2 targets **Lc 60**, step 12 targets **Lc 90**; the guarantee holds *within the same colour family* — cross-family pairs (red text on a blue background) are not guaranteed. Step 9 is the anchor (purest colour); most step-9 colours take white text, except Sky, Mint, Lime, Yellow and Amber, which take dark text (`sand-12` / `slate-12`). A generator that picks `blue-500` for a border, `blue-700` for text and `blue-300` for a hover has used three steps with no role mapping; a generator that uses steps 6 / 12 / 4 for the same three jobs is following the system. **frontcraft rule: colour choices must cite a step number and its role; a hex with no step is rejected by the verifier.**

### 3.5 GitHub Primer — `primer/react` (the dense-product reference)

- **Repo:** https://github.com/primer/react — 3,946 stars, MIT. README: "A React implementation of GitHub's Primer Design System", docs at https://primer.style/react. Install: `npm install @primer/react`.
- **Why it matters for frontcraft.** Primer is the best-documented *dense product* system in this set — the opposite pole from landing-page libraries. Its character, from a teardown of github.com: 14px product type, weight 400 → 600 as the hierarchy mechanism, 1px grey borders as structure, blue reserved for links and primary actions, green/red/yellow reserved for status (never brand wash), spacing on a tight 4px base / 8px rhythm, tables and definition lists as first-class layout, motion almost entirely state change (a row or button fills on hover). That is the reference for every dashboard, settings page, table and admin screen frontcraft generates: density is a feature, not a failure to "let it breathe", and colour that does not mean *action* or *status* is decoration that must justify itself.

### 3.6 The frontcraft token file (what M2 should build from this section)

```css
/* tokens.css — one file, every number in this section, nothing else */
/* Type: 12/14/16/18/22/28/36/48/64 (px), line-heights paired per §3.1 */
/* Spacing: --spacing: 0.25rem; allowed steps 1,2,3,4,6,8,12,16,24,32,48,64 */
/* Colour: Radix 12-step roles (§3.4) OR shadcn semantic pairs (§1.3) — one system */
/* Radius: single --radius; pills for labels only */
/* Elevation: none / sm / md / lg(xl overlays only) */
/* Contrast: 4.5:1 text, 3:1 large/non-text, computed — never asserted */
```

---

## 4. Existing frontend-design skills, prompts & generators

### 4.1 Anthropic `frontend-design` — the official skill

- **Repo:** https://github.com/anthropics/claude-plugins-official (plugin `frontend-design`; the same file also lives in Anthropic's skills repository under Apache 2.0). Install: `/plugin install frontend-design@claude-plugins-official`.
- **What it actually tells the model to do.** The current version (rewritten 2026-09-03) is a single `SKILL.md`, **9,390 bytes, 71 lines, no scripts**, verified byte-for-byte identical between the plugin and the skills repo by an independent read on 2026-11-20. It casts the model as "the design lead at a design studio known for giving every client a distinct visual identity" and requires, in order: (1) ground the design in the subject — if the brief does not name one, propose "one concrete subject, the design's audience, and the design's primary job"; (2) plan in two passes — first a compact plan (core palette as 4–6 named hex values, typefaces and roles, layout sketched in ASCII), then review that plan against the brief and revise any part that reads like a generic default, saying what changed and why; only after that write code; (3) avoid five named clusters the model falls into — cream with a high-contrast serif and terracotta accent (`#D97757` flagged as Anthropic's own accent), near-black with one acid accent, a broadsheet layout, "the SaaS-card kit", and "template chrome" such as ALL-CAPS labels over headings. The original version additionally blacklisted Inter/Roboto/Arial and purple gradients on white; the rewrite drops the font blacklist in favour of the five-cluster avoidance. It loads ~400 tokens of guidance automatically whenever a UI task is detected.
- **Concrete gaps.** (a) **No tokens.** A palette of "4–6 named hex values" is not a token system: no step roles, no foreground pairs, no dark-mode mapping, no contrast computation. The model invents new hex values per page. (b) **No components.** Nothing in the file points at a repository file — no Button, Dialog or Table inventory, no props, no variants — so on an existing product it plans a *new* visual system instead of using the team's own. (c) **No verification.** No script, no browser check, no contrast check, no build step; "review the plan against the brief" is a self-review by the same model that wrote the plan. (d) **No motion numbers.** Motion guidance is "staggered reveals, orchestrated load sequences" with no durations, springs or reduced-motion requirement. (e) **Taste only, and only for greenfield pages.** It fixes generic output on a blank page; it has nothing to say about a settings page, a data table, or a form.
- **Where frontcraft must beat it:** replace the hex palette with a token file (§3.6) the model must read from the repo; replace the self-review with a machine checklist (contrast computed, primitives used, motion budgets, arbitrary-value count); add the component inventory as a first-class input.

### 4.2 `obra/superpowers` — the workflow skill (not a design skill)

- **Repo:** https://github.com/obra/superpowers — MIT. Install: `/plugin install superpowers@claude-plugins-official`, or `/plugin marketplace add obra/superpowers-marketplace`. (Secondary sources quote star counts in the 200k–330k range for this repo; those figures are inconsistent across directories and were not verified against the repo page in this pass — do not cite a number.)
- **What it actually tells the model to do.** A complete development methodology in seven skills that fire automatically: `brainstorming` (refine the idea through questions, present the design in sections for validation, save a design document) → `using-git-worktrees` (isolated workspace, verify a clean test baseline) → `writing-plans` (break work into 2–5-minute tasks, each with exact files, complete code and verification steps) → subagent-driven execution → `test-driven-development` (true red/green) → `systematic-debugging` (reproduce and isolate before proposing a fix — no shotgun patching) → `requesting-code-review` and `finishing-a-development-branch`. The README itself admits the process uses more tokens than expected.
- **Concrete gaps for frontend work.** Superpowers is *process*, not *taste*: it contains no colour, type, spacing, motion or component guidance at all. A perfectly executed superpowers run can still produce a purple-gradient card grid — it will just be a well-tested, well-reviewed purple-gradient card grid. It also has no visual verification step (its verification is tests + review, not screenshots or contrast). **Where frontcraft must beat it:** adopt its loop shape (brainstorm → plan with exact files → implement → verify before claiming done) and fill the loop with frontend-specific verification (render, screenshot, contrast, keyboard walk) instead of only unit tests.

### 4.3 `ui-ux-pro-max-skill` — the closest competitor

- **Repo:** https://github.com/nextlevelbuilder/ui-ux-pro-max-skill — MIT. Install: `/plugin marketplace add nextlevelbuilder/ui-ux-pro-max-skill` + `/plugin install ui-ux-pro-max@ui-ux-pro-max-skill`, or `npm install -g ui-ux-pro-max-cli` + `uipro init --ai all`. (Star counts in secondary sources range from ~24.7k in early 2026 to ~157k in December 2026; the growth figure is not verified against the repo page here — do not cite a number.)
- **What it actually tells the model to do.** This is the most *mechanical* competitor, and the one frontcraft must study hardest. It is a local database + a Python search script (standard library only, no network calls): `python3 skills/ui-ux-pro-max/scripts/search.py "<product_type> <industry> <keywords>" --design-system` runs five searches in parallel (product, style, colour, landing, typography), applies reasoning rules from `ui-reasoning.csv` (192 industry rules), ranks with BM25, filters anti-patterns for that industry (e.g. purple/pink gradients for a bank), and returns a complete design system — pattern, style, colours, typography, effects, anti-patterns, pre-delivery checklist — persisted as `design-system/MASTER.md` (global source of truth) plus per-page overrides in `design-system/pages/`. The data: **67 styles** (Glassmorphism, Neumorphism, Minimalism, Brutalism, Claymorphism, "AI Native UI", …), **96 colour palettes, 57 font pairings, 99 UX guidelines, 25 chart types across 13 stacks** (html-tailwind, React, Next.js, Vue, Svelte, shadcn, SwiftUI, React Native, Flutter, Jetpack Compose). It explicitly layers with Anthropic's `frontend-design` (taste layer) and the shadcn MCP (components layer) in its "Website Design Stack": knowledge layer (itself) + taste layer + components layer. It also ships six further skills (`design-system` for token architecture in primitive/semantic/component layers, `ui-styling` for shadcn/Radix/Tailwind including dark mode, plus design/slides/logo skills).
- **Concrete gaps.** (a) **It emits a document, not a verified page.** The output is a `MASTER.md` specification; nothing checks that the built page follows it, renders, or passes contrast. (b) **Breadth over depth.** 67 styles and 96 palettes is a catalogue, not a system — the model still chooses, and the choice is a BM25 ranking over CSV rows, not a constraint from the product's own tokens. (c) **No motion numbers.** Effects are named styles ("Glassmorphism"), not spring configs, durations or reduced-motion branches. (d) **No primitive enforcement.** It names Radix/shadcn as a stack but does not forbid hand-rolled dialogs or require `asChild`/`render` discipline. (e) **Premium split.** Brand identity, logo, banner and slide work is in a separate premium version, so the free skill's coverage is uneven. **Where frontcraft must beat it:** keep the database idea (searchable, persisted design system) but bind it to the repo's real tokens, add motion budgets as numbers, and close the loop with a verifier that reads the built page.

### 4.4 `Leonxlnx/taste-skill` (`design-taste-frontend`) — the verification leader

- **Repo:** https://github.com/Leonxlnx/taste-skill — MIT. Install: `npx skills add https://github.com/Leonxlnx/taste-skill --skill "design-taste-frontend"`, or `/plugin marketplace add Leonxlnx/taste-skill`. Current version in the sources reviewed: **tasteskill 2.5.1** (381-line, 30,970-byte `SKILL.md` at the commit read 2026-11-14). (Star/install figures in secondary sources — ~115–125k stars, ~860k installs — disagree across directories and were not verified against the repo page here.)
- **What it actually tells the model to do.** The only competitor with a *machine* loop, in four mechanisms: (1) **A script deals the directions, the model chooses among them.** `scripts/draw.mjs` deals three of twenty researched directions (distilled from a study of **247 curated gallery sites** — One Page Love, Awwwards Sites of the Day), then deals the type system, palette, hero and section compositions from a library; the model does not invent a look by taste. (2) **The idea comes from the subject** — the concept is taken from the thing itself, not the styling. (3) **A house style with no ornaments, measured in a real browser** by `scripts/inspect.mjs`, so the rules are checked rather than hoped for. (4) **Look at what you made:** screenshots at three widths, a juror's rubric, fix, look again. Every build classifies the business (`software`, `gaming`, `tech`, `product`, `service`, `place`), plans screen by screen, starts from `assets/starter.html` + `assets/system.css`, uses one design system, one section per screen, equal left/right edges, real photographs (licensed stand-ins, credited), real brand icons and real product UI, a hero entrance and one or two "dealt moments" per page, quiet micro-interactions, and shader/scroll scenes kept strictly for tech/gaming/software pages. A finish gate enforces the rules (in Claude Code, a Stop hook runs it) and blocks handover until checks pass or three fix rounds run out. The v1 skill adds explicit dials: `DESIGN_VARIANCE: 8`, `MOTION_INTENSITY: 6`, `VISUAL_DENSITY: 4` (each 1–10), an anti-emoji policy, max one accent colour with saturation < 80%, and deterministic type defaults (`text-4xl md:text-6xl tracking-tighter leading-none` for display). Scripts need Node 22+ and an installed Chrome/Edge/Chromium; they install nothing.
- **Concrete gaps.** (a) **Scope: company/marketing sites only.** The description states it is "not for dashboards or app screens" — the entire product-UI surface frontcraft must cover is out of scope. (b) **No tokens or primitives.** One `system.css` per build, dealt palettes from `library/palettes.json`, no step-role colour system, no Radix/Base UI enforcement, no component inventory. (c) **Randomised, not reasoned, direction.** Dealing three random directions and choosing one is a good anti-default device, but it is not a derivation from the product's brand, audience or existing tokens. (d) **Single-stack bias.** The starter is static HTML/CSS; React/Next/Vue/Svelte/Astro are supported as hosts, but the skill's heart is a static page. **Where frontcraft must beat it:** adopt its loop wholesale (deal → build → inspect in a real browser → juror rubric → fix → re-inspect, with a finish gate and a fix-round cap) and extend it to product UI, token-grounded palettes, and primitive-based components. This is the single most important competitor to learn from.

### 4.5 21st.dev Magic / v0 — generators, not skills

- **Repos:** https://github.com/21st-dev/magic-mcp (Magic MCP → now the unified 21st MCP; the package is a thin compatibility proxy since v0.2.0) and the 21st CLI (`npx @21st-dev/cli@latest init --client cursor|claude|vscode|windsurf|codex`). v0 is Vercel's hosted product (https://v0.dev), not an open-source repo — there is no v0 repository to teardown.
- **What they actually do.** Magic/21st MCP exposes `search` (across 10,000+ React/Tailwind components), `get_component` (retrieve source to adapt with your own agent), `get_inspiration`, `search_logo`, and — only when hosted AI access is enabled on the account — `generate` / `iterate_generation`. Old API keys were reset; a fresh key comes from 21st.dev/mcp, and `get_usage.aiGenerationEnabled` reports whether generation is available. v0 generates React + Tailwind + shadcn/ui components from a prompt or screenshot, with a generate → push → deploy loop into Vercel.
- **Concrete gaps (verified in practitioner reviews, not marketing copy).** (a) **No codebase awareness.** v0's output is greenfield components; it does not read the repo's conventions, tokens or components beyond pasted context. (b) **No accessibility guarantee.** Practitioner walkthroughs report v0 modals that could not be closed with Escape and had no focus trap, with an estimate that ~30% of generated components carried at least one accessibility regression needing manual fixing. (c) **Duplication, not systems.** One review of a 340-line v0 component found the same flex layout duplicated across three sections, button styling repeated on six buttons, and a palette defined inline in four places instead of a CSS variable or theme extension — "correct but verbose… optimised for visual correctness, not code cleanliness". (d) **Frontend only, by design** — no backend, state architecture, or repo-wide refactor; complex state prompts produce invented state patterns (one thread reported six different state approaches across six iterations). (e) **Hosted + keyed.** Generation requires a 21st account/key or a Vercel account; the free tier is capped. **Where frontcraft must beat them:** generate into the repo's own system (tokens, primitives, `cva` variants) so output is already deduplicated; verify accessibility mechanically instead of hoping the generator remembered Escape; work offline in any editor with no key, no account and no hosting lock-in.

### 4.6 Other skills checked (brief)

- **`obra/superpowers`** — §4.2 (process, no taste).
- **Awesome / aggregator lists** ("awesome-claude-code" style lists, skills directories such as skills.sh / SkillTip / LobeHub): these are *indexes*, not skills — they list, star-rank and install other people's `SKILL.md` files. They add discovery, not design judgement, and their star counts are frequently repo-level counts copied without verification. frontcraft should be *listed* there, not modelled on them.
- **Cursor rules / `.cursorrules` frontend packs** (including the `motion/motion` repo's own `.cursorrules` and `AGENTS.md`): repository-local rule files. Useful as a distribution format to imitate (a `AGENTS.md` + skill directory checked into the repo), but each pack is bespoke to one repo and none was found to contain a token system, a motion budget, or a verification loop.
- **Google Gemini `demolab` frontend skill** (mentioned in a secondary source, 2026-12-02): targets the same tells as Anthropic's skill (nested cards, pill badges, small labels above headings). It was not fetched directly in this pass; treat it as corroboration that the anti-slop tell-list is convergent across vendors, not as a separately verified source.

---

## 5. Competitor gaps → frontcraft differentiators

| # | Competitor gap (verified) | frontcraft differentiator (M2+ build target) |
|---|---|---|
| G1 | `frontend-design`: palette is 4–6 invented hex values; no token file, no dark-mode mapping, no contrast math | **Token file first.** The model reads `tokens.css` / `components.json` from the repo before writing a line; every colour cites a step role (§3.4) or semantic pair (§1.3); contrast is computed, not asserted |
| G2 | `frontend-design`, v0, 21st Magic: no component inventory — the model invents a new Button per page | **Component inventory as input.** frontcraft ships a machine-readable inventory (name, file, props, variants, behaviour base) and forbids generating a component that already exists |
| G3 | All prose skills: hand-rolled dialogs/menus pass review because nothing forbids them | **Primitive enforcement as a lint rule.** Dialog/Menu/Select/Tooltip/Popover must compose Radix (`asChild`) or Base UI (`render`); a hand-rolled overlay fails verification (§1.4) |
| G4 | `ui-ux-pro-max`: emits a `MASTER.md` document; nothing checks the built page | **Verification loop, not a document.** Build → render in a real browser → screenshot at 1440/1024/768/390 → contrast + keyboard + motion-budget checks → fix (max 3 rounds) → handover gate, adopted from `taste-skill` (§4.4) and extended to product UI |
| G5 | `taste-skill`: marketing/company sites only; "not for dashboards or app screens" | **Product UI as a first-class scope.** Primer-density reference (§3.5): tables, forms, settings, admin — with density, 1px borders and status colour as the default, not a landing page squeezed into a dashboard |
| G6 | Every skill reviewed: motion is adjectives ("staggered reveals", "quiet micro-interactions") or a named style ("Glassmorphism") | **Motion as numbers.** Named spring presets (§2.1), stagger 0.06 s / total ≤ 0.5 s, durations 0.2–0.5 s, transform/opacity only, one orchestrated entrance per viewport, reduced-motion branch mandatory (§2.5) |
| G7 | Magic UI / Aceternity / React Bits: catalogues with no budget — three effects per screen is the default failure | **Effect budget.** At most one hero effect per page; zero on data-dense screens; per-component dependency install only; canvas/WebGL hero-only with a still twin |
| G8 | `frontend-design`, `superpowers`: Claude Code only in practice; v0/21st: hosted + keyed | **Multi-agent, no key.** One skill + `AGENTS.md` + registry that works in Antigravity, Claude Code, Cursor, Codex and generic chat models, with no account, key or hosting lock-in |
| G9 | `ui-ux-pro-max`: 67 styles / 96 palettes chosen by BM25 over CSV rows — a catalogue, not a derivation | **Derivation from the subject.** Direction is derived from the product's real subject, audience and existing brand (the `frontend-design` two-pass plan, kept), then *frozen* into tokens before any component is written |
| G10 | All competitors: no explicit anti-slop tell-list with machine checks | **Tell-list as checks.** No purple/blue gradient wash, no emoji bullets/icons, no card-grid-everything, no pill buttons/badges by default, no ALL-CAPS label above every heading, no nested cards, no fabricated data in counters — each as a greppable / screenshot-checkable rule, not a paragraph |
| G11 | shadcn v3/v4 split silently breaks generated themes (the most common generated-shadcn bug) | **Version detection first.** Tailwind major version is detected before any token is emitted; v3 (HSL + `hsl(var(--…))`) and v4 (OKLCH + `@theme inline`) are separate, non-mixing branches |
| G12 | React Bits Commons Clause / Aceternity paid licence: redistribution limits are invisible to the model | **Licence awareness.** frontcraft records the licence per borrowed component (MIT vs MIT + Commons Clause vs Aceternity Licence) and never re-bundles a Commons-Clause or paid component as a competing library |

---

## 6. Verified sources

All URLs were fetched (repository page, README, or documentation/skill file) on **2026-12-04** unless a secondary-source date is given. Star counts are GitHub's displayed counts on that date. Secondary sources are marked *(secondary)* and are used only where the primary page was not directly fetched or where two primaries disagree.

### Dimension 1 — Component architecture & accessibility

- Radix UI Primitives — https://github.com/radix-ui/primitives — 19,791 stars, MIT, fetched 2026-12-04.
- Radix UI documentation (primitives overview) — https://www.radix-ui.com/primitives/docs/overview/getting-started — linked from the repo README.
- Base UI — https://github.com/mui/base-ui — 11,571 stars, MIT, fetched 2026-12-04; docs https://base-ui.com.
- Base UI skill (render / Positioner / `eventDetails` rules, v1.7.0) — https://github.com/cairn-agent/skills/blob/HEAD/src/skills/web-ui-base-ui/SKILL.md — *(secondary, skill file)*, fetched via search 2026-12-04.
- Radix → Base UI migration investigation (v1.6.0, `asChild` → `render`, `--anchor-width`) — https://github.com/mikenotthepope/substrateui/blob/HEAD/docs/radix-to-base-ui.md — *(secondary)*.
- shadcn/ui — https://github.com/shadcn-ui/ui — 129,930 stars, MIT, fetched 2026-12-04; docs https://ui.shadcn.com/docs.
- shadcn/ui theming docs — https://ui.shadcn.com/docs/theming (via https://mm-shadcn-ui-old.vercel.app/docs/theming mirror in search results) — *(secondary mirror; values cross-checked against the shadcn theming skill files)*.
- shadcn theming skill (v3 HSL vs v4 OKLCH split) — https://github.com/impertio-studio/shadcn-ui-claude-skill-package/blob/HEAD/skills/source/shadcn-core/shadcn-core-theming/SKILL.md — *(secondary, skill file)*.
- Radix `Slot` source walkthrough (`mergeProps` / `composeRefs` / `cloneElement`) — https://www.yisukim.com/en/posts/unpacking-the-slot-component — *(secondary, source analysis, code as of 2024-08-13)*.
- Radix `Slot` / `asChild` pattern — https://alivedise.github.io/frontend-engineering-essentials/902 — *(secondary)*.

### Dimension 2 — Visual craft & motion

- Motion (formerly Framer Motion) — https://github.com/motiondivision/motion — 36,062 stars, MIT, fetched 2026-12-04; docs https://motion.dev. Note: https://github.com/motion/motion is a different, archived CLI (steelbrain) and is **not** the animation library.
- Motion / Framer Motion skill (spring presets, `stiffness`/`damping` table, reduced motion) — https://github.com/tankpkg/packages/blob/HEAD/skills/framer-motion/SKILL.md — *(secondary, skill file)*.
- Framer Motion patterns (spring vs tween, `staggerChildren`/`delayChildren`) — https://github.com/hegemonart/get-design-done/blob/HEAD/reference/framer-motion-patterns.md — *(secondary)*.
- Motion stagger guide (`stagger()` helper replacing deprecated `staggerChildren`, `useReducedMotion`) — https://capturemotion.dev/blog/framer-motion-stagger-animation/ — *(secondary)*.
- Motion-React skill (reduced motion, `MotionConfig`, restraint) — https://github.com/bm629/agent-skills/blob/HEAD/skills/motion-react/SKILL.md — *(secondary, skill file)*.
- Magic UI — https://github.com/magicuidesign/magicui — 23,874 stars, MIT, fetched 2026-12-04; docs https://magicui.design/docs; registry `registry.json` at repo root; MCP server https://github.com/magicuidesign/mcp.
- Magic UI component registry / categories (74+ components, `motion` + `tw-animate-css` deps) — https://github.com/sammcj/mcp-devtools/blob/HEAD/docs/tools/magicui.md — *(secondary)*.
- Aceternity UI — https://ui.aceternity.com — **no public GitHub repository found** (verified absence; see §2.3 and the November 2026 directory reviews at https://ui.incidental.site/kb/note/blog-magic-ui-vs-aceternity-vs-react-bits/ and https://www.shadcn.io/awesome/item/aceternity-ui). Registry: https://ui.aceternity.com/registry/{name}.json.
- Aceternity UI skill (100+ components, shadcn registry install) — https://github.com/ahmedkhan981/agencywebdev/blob/HEAD/.agents/skills/aceternity-ui/SKILL.md — *(secondary, skill file)*.
- React Bits — https://github.com/DavidHDev/react-bits — README claims 215+ components; licence MIT + Commons Clause; docs https://reactbits.dev (llms.txt at https://reactbits.dev/llms.txt). Star count not asserted (secondary sources disagree: 38k–48k).
- React Bits skill / catalogue (four flavours, dependency map) — https://www.skillsdirectory.com/skills/kmshihab7878-react-bits — *(secondary)*.

### Dimension 3 — Design systems engineering

- Radix Colors — https://github.com/radix-ui/colors — 1,763 stars, MIT, fetched 2026-12-04; docs https://www.radix-ui.com/colors/docs.
- Radix Colors 12-step scale (step roles, APCA Lc 60/90) — https://github.com/snds/workspace/blob/HEAD/03-skills/fw-radix-colors/SKILL.md — *(secondary, skill file)*.
- Primer React — https://github.com/primer/react — 3,946 stars, MIT, fetched 2026-12-04; docs https://primer.style/react.
- GitHub/Primer design teardown (14px product type, 1px borders, 4px base / 8px rhythm) — https://design-dna-seven.vercel.app/read/github.com — *(secondary, 2026-09-27)*.
- Tailwind CSS default scales (spacing `--spacing: 0.25rem`, type, breakpoints 640/768/1024/1280/1536) — https://skillmd.com/skills/impertio-studio/tailwind-core-design-system and https://osztromok.com/web-development/front-end-development/tailwind-css/fundamentals/tailwind_css_fundamentals_1_2/ — *(secondary; values are Tailwind's published defaults)*.
- Vercel Geist scale (base 14px, 11/12/14/16/20/28/40px steps, 4/6/8px radii, #0070F3 single accent) — https://www.topfreeprompts.com/prompts/ai-library/design-systems/geist-style — *(secondary, template write-up of the Geist system)*.
- WCAG 2.2 contrast (1.4.3: 4.5:1 / 3:1 large; 1.4.6: 7:1 / 4.5:1; 1.4.11: 3:1 non-text; large = ≥24px or ≥~18.66px bold) — https://www.frontendhelpers.com/wcag-colour-contrast-guide and https://gotalt.com/guides/color-contrast/ — *(secondary, citing W3C WCAG 2.2)*.
- Design-system survey (122 systems; most common default radius 8px) — https://www.designsystems.one/design-systems/atlas — *(secondary)*.

### Dimension 4 — Competitors

- Anthropic `frontend-design` skill — plugin in https://github.com/anthropics/claude-plugins-official — install `/plugin install frontend-design@claude-plugins-official`. File size / rewrite date (9,390 bytes, 71 lines, rewritten 2026-09-03) via https://kite.new/compare/frontend-design-skill — *(secondary, read 2026-11-20)*; five-cluster avoidance and two-pass plan corroborated at https://modeinspect.com/blog/claude-frontend-design-skill and https://wmedia.es/en/tips/claude-code-frontend-design-skill.
- `obra/superpowers` — https://github.com/obra/superpowers — MIT; workflow description via https://www.skilltip.ai/skills/superpowers and https://binh-ai.com/en/posts/10-claude-code-skill-repos-tested — *(secondary; star counts not asserted)*.
- `ui-ux-pro-max-skill` — https://github.com/nextlevelbuilder/ui-ux-pro-max-skill — MIT; mechanism (`search.py --design-system`, 67 styles / 96 palettes / 57 pairings / 192 rules, `design-system/MASTER.md`) via https://docsearch.algolia.com/mcp/docs/repo/nextlevelbuilder/ui-ux-pro-max-skill and https://github.com/hanliang97/MatrixMedia/blob/main/skills/ui-ux-pro-max/SKILL.md — *(secondary)*.
- `Leonxlnx/taste-skill` — https://github.com/Leonxlnx/taste-skill — MIT, tasteskill 2.5.1; mechanism (`scripts/draw.mjs`, 247-site study, `scripts/inspect.mjs`, finish gate, 1440/1024/768/390 px) via https://github.com/hanpage-ai/leonxlnx-design-taste-frontend-skill/blob/main/SKILL.md and https://skillselion.com/skills/leonxlnx/taste-skill/design-taste-frontend — *(secondary)*.
- 21st.dev Magic MCP — https://github.com/21st-dev/magic-mcp — fetched via search 2026-12-04 (Magic → 21st MCP, `search` / `get_component` / `generate`, API key required).
- v0 (Vercel) — https://v0.dev — hosted product, no public repository; limitations (accessibility regressions, duplication, frontend-only) via practitioner reviews https://enterprisedna.co/resources/blog/practitioner-v0-frontend-real/ and https://pickuma.com/for-dev/v0-by-vercel-ai-ui-generator-review/ — *(secondary)*.

### Fetch failures / non-findings (stated, not claimed)

- `aceternity/aceternity-ui` as a GitHub repository does not resolve; no public Aceternity UI repository was found in this pass. All Aceternity claims rest on its site, its shadcn registry, and third-party skill files.
- `motion/motion` on GitHub is an archived JavaScript CLI, not the animation library; the animation library is `motiondivision/motion`.
- No star count is asserted for React Bits, `obra/superpowers`, `ui-ux-pro-max-skill` or `taste-skill` in this document, because the secondary sources consulted disagree materially and the repo pages were not opened for a star read in this pass.

---

*End of M1 research. Next milestone (M2) should build from §3.6 (token file), §1.4 (accessibility checklist as lint rules), §2.1/§2.5 (motion presets + budgets) and §5/G4 (browser verification loop with a finish gate) — in that order.*
