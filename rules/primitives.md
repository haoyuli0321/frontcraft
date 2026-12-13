# Primitives — behaviour-base rules

Normative. Interactive components compose an unstyled behaviour primitive
and style it. They never re-implement the behaviour. A hand-rolled overlay
fails verification (see §7), regardless of how it looks.

Behaviour and appearance are separate layers, enforced in code: the
primitive owns keyboard navigation, focus management, ARIA wiring,
portals, and scroll-lock, and ships no CSS. The visual layer is entirely
the consumer's. The generator's job is to not break
the primitive: never wrap a primitive part in an extra element that
intercepts focus, never re-implement Escape handling, never render
`Content` outside `Portal`.

Source: `DECISIONS.md` D3, D9; `research/github-breakdown.md` §1.1–§1.4,
§2.5.

---

## 1. When to use Radix vs Base UI

### 1.1 Decision table

| Need | Use | Reason |
|---|---|---|
| Dialog, AlertDialog, DropdownMenu, Popover, Select, Tooltip, Tabs, Accordion, Slider, Checkbox, Switch, NavigationMenu, Toast (basic) | **Radix Primitives** (`radix-ui` unified package, per-primitive subpaths, for example `radix-ui/dialog`) | Default behaviour base for frontcraft examples (D3). 30+ primitives, compound parts + context-owned state. |
| NumberField, Combobox, Autocomplete, Toast (rich), Drawer with swipe-to-dismiss, OTP Field, Meter, PreviewCard, Toolbar, Field / Fieldset / Form wiring | **Base UI** (`@base-ui/react`, per-subpath imports, for example `@base-ui/react/dialog`) | Radix has no equivalent for these inputs. Base UI is the documented alternative for exactly these parts. |
| A component that exists in both (Dialog, Menu, Popover, Select, Tooltip) | **Radix**, unless the project already uses Base UI for a component above | One behaviour base per project keeps the examples auditable (D3). Do not mix Radix and Base UI in one project without a recorded reason. |
| A component that exists in neither | Compose the closest primitive and style it; do not hand-roll | Hand-rolled behaviour is the failure in §7. |

### 1.2 Package rules (greppable)

- Radix, new projects: import from the unified package with per-primitive
  subpaths: `import * as Dialog from "radix-ui/dialog";`. The old
  `@radix-ui/react-*` packages are still published and not deprecated,
  but new code uses the unified package.
- **Never mix the two Radix import styles in one file.** `grep -rn
  '@radix-ui/react-' src/` and `grep -rn '"radix-ui/' src/` must not
  both return matches in the same file.
- Base UI: import from `@base-ui/react` per subpath:
  `import { Dialog } from "@base-ui/react/dialog";`. Never import the
  frozen `@base-ui-components/react` package (frozen at a release
  candidate; current package is `@base-ui/react`).
- **Never mix Radix and Base UI mechanisms in one file.** Radix uses
  `asChild` (§2). Base UI uses `render` (§3). A file containing both
  `asChild` and `render={` on primitive parts fails.
- Install only the primitive the component needs. No barrel import of a
  whole behaviour library.

```bash
# Package checks
grep -rn '@base-ui-components/react' src/  # must be 0 matches
grep -rn 'from "framer-motion"' src/       # must be 0 matches (motion is motion/react; see tokens §7)
```

### 1.3 The compound-part model (both bases)

Each primitive is a compound component: a set of named parts that compose
explicitly and share state through context. Each part has one job:

| Part | Job |
|---|---|
| `Root` | Owns open/closed state, provides it via context |
| `Trigger` | Opens; receives `aria-expanded` / `aria-haspopup` from the primitive |
| `Portal` | Renders into `document.body` so stacking contexts cannot trap the overlay |
| `Overlay` / `Backdrop` | Owns dismiss-on-click (Radix: `Overlay`; Base UI: `Backdrop`) |
| `Content` / `Popup` | Owns the focus trap (Radix: `Content`; Base UI: `Popup`) |
| `Title` / `Description` | Owns `aria-labelledby` / `aria-describedby` wiring |
| `Close` | Closes; receives the close behaviour from the primitive |

Rules:

- State lives in context, never in a prop-drilled boolean the generator
  invents. Do not mirror popup state into local React state to drive
  styles; the data attributes in §5 are already correct and cost no
  render.
- Never render `Content` / `Popup` outside `Portal`. Never wrap a
  primitive part in an extra `<div>` that intercepts focus.
- Never re-implement Escape handling, click-outside handling, focus trap,
  focus return, or scroll-lock. The primitive owns all five.
- Never invent ARIA attributes the primitive already sets. Duplicated
  `role="dialog"` or `aria-modal` on a Radix `Content` is a bug, not
  diligence.

---

## 2. Radix — `Slot` + `asChild` mechanics

### 2.1 What `Slot` does

`Slot` merges its props onto its immediate child. Internally `SlotClone`
does three things:

1. `mergeProps(slotProps, children.props)` — slot props first, then child
   props; the child wins on conflicts; for any event handler present on
   both sides, it returns a composed function that calls the child
   handler **then** the slot handler.
2. `composeRefs(forwardedRef, children.props.ref)` — calls every ref with
   the same node.
3. `cloneElement(children, { ...mergedProps, ref: mergedRef })` — returns
   one element, not a wrapper.

The consumer-facing form is:

```tsx
const Comp = asChild ? Slot : "button";
return <Comp className={cn(buttonVariants({ variant, size, className }))} {...props} />;
```

```tsx
<Button asChild><a href="/about">About</a></Button> // one <a>, not <button><a>
```

Without `asChild`, a `<button>` wrapping an `<a>` is invalid HTML and
breaks the ARIA tree. With it, the single element carries behaviour
props, styles, and ref.

### 2.2 Minimal correct example — polymorphic button

```tsx
// components/ui/button.tsx — Radix Slot + asChild, shadcn shape
import * as React from "react";
import { Slot } from "radix-ui/slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex h-10 items-center justify-center rounded-md px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
      },
      size: {
        default: "h-10 px-4",
        sm: "h-8 px-3 text-sm",
        lg: "h-12 px-6 text-base",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
```

```tsx
// Usage — one <a>, not <button><a>
import { Button } from "@/components/ui/button";

export function NavLink() {
  return (
    <Button asChild variant="outline" size="sm">
      <a href="/about">About</a>
    </Button>
  );
}
```

Three mechanisms in one file, each required: (1) `cva` declares variants
as data, with `defaultVariants`, so a variant is a *name*, not a pasted
class string; (2) `cn()` (`clsx` + `tailwind-merge`) merges classes so a
consumer `className` overrides rather than duplicates conflicting
utilities; (3) `asChild` / `Slot` for polymorphism. A generated component
that pastes `bg-primary hover:bg-primary/90` inline in three places has
failed all three.

Hit area: the visual sizes above are not the hit area. Every control's
hit area is at least 44×44 CSS px on touch and 40×40 on desktop where
density permits (`rules/anti-slop.md` S05). The default `h-10` button
meets the desktop size; on coarse pointers it pads to 44
(`min-h-11` on the hit area, or a pseudo-element expansion). The `sm`
size (`h-8`, 32px) is desktop-dense only and must expand its hit area
to 44 on touch — `relative` plus
`after:absolute after:inset-x-0 after:-inset-y-1.5 after:content-['']`
reaches 44px without changing the visual. Extended hit areas never
overlap a neighbour's.

### 2.3 Broken non-`asChild` version (do not ship)

```tsx
// BROKEN — do not ship: <button> wrapping <a> is invalid HTML
import { Button } from "@/components/ui/button";

export function NavLinkBroken() {
  return (
    <Button variant="outline" size="sm">
      <a href="/about">About</a>
    </Button>
  );
}
// Rendered output: <button class="..."><a href="/about">About</a></button>
// Failures: (1) interactive element inside an interactive element —
// invalid HTML, screen readers announce two controls for one action;
// (2) the <a> receives no href behaviour from the Button and no focus
// ring from the primitive; (3) keyboard activation fires the button,
// not the link, so the navigation is unreliable.
```

### 2.4 `asChild` rules (greppable)

- [ ] Every polymorphic component (`Button`, `Badge`, `Trigger` wrappers)
  accepts `asChild?: boolean` and uses `const Comp = asChild ? Slot :
  "button"`.
- [ ] `Slot` receives exactly one child. `Slot` with 2 children, a text
  child, or a fragment child fails.
- [ ] No `<button>` contains an `<a>`, and no `<a>` contains a
  `<button>`, in rendered output. Check with:
  `grep -rnE '<Button[^>]*>\s*<a |<a[^>]*>\s*<button' src/`
  (must be 0 matches; use `asChild` instead).
- [ ] `asChild` is never used against Base UI. `render` is never used
  against Radix. A file containing both fails (§1.2).
- [ ] The `ref` is forwarded through `Slot` (`composeRefs`); a component
  that drops the ref fails (focus return breaks).

---

## 3. Base UI — `render`-prop mechanics

Base UI has **no** `Slot` and **no** `asChild`. Polymorphism goes through
the `render` prop, backed by `useRender` / `mergeProps`.

### 3.1 The rule

The element passed to `render` **must forward its ref and spread every
received prop onto its DOM node**. That spread is what carries event
handlers and ARIA wiring. If the element does not spread props, the
primitive's `aria-expanded`, `onClick`, and `onKeyDown` are silently
dropped and the component looks correct while being unusable by keyboard.

```tsx
// Correct — Base UI render prop, element form
import { Dialog } from "@base-ui/react/dialog";

export function OpenDialog() {
  return (
    <Dialog.Root>
      <Dialog.Trigger render={<button type="button" className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">Open</button>} />
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 bg-black/50" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg border border-border bg-popover p-6 shadow-lg">
          <Dialog.Title className="text-base font-semibold text-foreground">Title</Dialog.Title>
          <Dialog.Description className="mt-2 text-sm leading-6 text-muted-foreground">Description.</Dialog.Description>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
```

```tsx
// Correct — render function form (use when the element needs computed props)
import { Dialog } from "@base-ui/react/dialog";

export function OpenDialogFn() {
  return (
    <Dialog.Root>
      <Dialog.Trigger
        render={(props) => (
          <button type="button" {...props} className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">
            Open
          </button>
        )}
      />
    </Dialog.Root>
  );
}
```

### 3.2 Ref-forwarding + prop-spreading requirements (custom element)

When the `render` element is a custom component (not a DOM element), it
must satisfy both requirements. This is the most common Base UI failure.

```tsx
// Correct — custom element forwards ref and spreads every received prop
import * as React from "react";

type IconButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement>;

const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ className, ...props }, ref) => (
    <button
      type="button"
      ref={ref}
      className={className}
      {...props} // every prop from useRender lands on the DOM node
    />
  )
);
IconButton.displayName = "IconButton";

// Usage
import { Dialog } from "@base-ui/react/dialog";

export function OpenWithCustom() {
  return (
    <Dialog.Root>
      <Dialog.Trigger render={<IconButton className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-input bg-background" aria-label="Open dialog" />} />
    </Dialog.Root>
  );
}
```

```tsx
// BROKEN — do not ship: ref dropped, props not spread
import * as React from "react";

const BrokenButton = ({ className }: { className?: string }) => (
  <button type="button" className={className}>Open</button>
  // Failures: (1) no ref — the primitive cannot return focus to this
  // trigger on close; (2) no {...props} spread — aria-expanded,
  // aria-haspopup, onClick, and onKeyDown from useRender are dropped,
  // so the trigger does not open on Enter/Space and announces no state.
);
```

### 3.3 `render` rules (greppable)

- [ ] Every `render={<…>}` element is a DOM element or a component that
  forwards its ref (`React.forwardRef`) and spreads `{...props}` onto
  its DOM node.
- [ ] No `render` element omits `{...props}`. Check: every custom
  component used in a `render` prop contains `{...props}` in its JSX.
- [ ] `asChild` never appears in a Base UI file. `render={` never appears
  in a Radix file.
- [ ] The `render` function form, when used, spreads `props` first and
  then applies `className` after it, or merges with `cn()` — never drops
  `props`.

---

## 4. Base UI — `Portal > Positioner > Popup` nesting (anchored popups)

Floating UI is built into Base UI, and the part split is the mechanism.
Every positioning prop lives on `Positioner`, never on `Popup`.

This section covers the anchored popups — Popover, Select, Menu,
Tooltip, Combobox, Autocomplete — whose surface is positioned against
a trigger. Dialog and Drawer have no `Positioner`: their `Popup` sits
directly inside `Portal` and centres itself (see the Dialog example
in §3). Applying the nesting below to a Dialog is wrong; omitting
`Positioner` from an anchored popup is equally wrong.

### 4.1 Correct nesting

```tsx
// Correct — Popover: Portal > Positioner > Popup (+ Arrow inside Positioner)
import { Popover } from "@base-ui/react/popover";

export function InfoPopover() {
  return (
    <Popover.Root>
      <Popover.Trigger render={<button type="button" className="inline-flex h-8 items-center rounded-md border border-input bg-background px-3 text-sm font-medium">Details</button>} />
      <Popover.Portal>
        <Popover.Positioner side="bottom" align="start" sideOffset={8} collisionPadding={16}>
          <Popover.Popup className="w-64 rounded-lg border border-border bg-popover p-4 shadow-lg">
            <p className="text-sm leading-6 text-popover-foreground">Deploy finished at 14:32 UTC.</p>
          </Popover.Popup>
          <Popover.Arrow className="fill-popover" />
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
```

Rules:

- `side`, `align`, `sideOffset`, `collisionPadding`,
  `alignItemWithTrigger` live on `Positioner` only. A positioning prop
  on `Popup` fails.
- `Arrow` is a child of `Positioner`, not of `Popup`.
- The reason is structural: the positioned element is a different element
  from the decorated one, so the consumer's transforms never fight the
  positioning math. Putting a transform on `Popup` (for example
  `-translate-x-1/2` to centre it) breaks the positioning calculation.
- Base UI exposes positioning as CSS variables on the positioned element:
  `--anchor-width`, `--popup-width`, `--popup-height`. A generated
  `width: var(--anchor-width)` on a Select popup is correct; a hardcoded
  `w-[200px]` is a regression. (Radix's equivalents are
  `--radix-popover-trigger-width` and
  `--radix-navigation-menu-viewport-*`; use the variable for the base in
  use, never the other base's variable.)

```tsx
// Correct — Select popup width follows the trigger width
import { Select } from "@base-ui/react/select";

export function EnvSelect() {
  return (
    <Select.Root defaultValue="production">
      <Select.Trigger className="inline-flex h-10 w-48 items-center justify-between rounded-md border border-input bg-background px-3 text-sm">
        <Select.Value />
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner side="bottom" align="start" sideOffset={4}>
          <Select.Popup className="w-[var(--anchor-width)] rounded-md border border-border bg-popover p-1 shadow-lg">
            <Select.Item value="production" className="rounded-sm px-2 py-1.5 text-sm">Production</Select.Item>
            <Select.Item value="staging" className="rounded-sm px-2 py-1.5 text-sm">Staging</Select.Item>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
}
```

### 4.2 Nesting rules (greppable)

- [ ] Every anchored `Popup` (Popover, Select, Menu, Tooltip,
  Combobox, Autocomplete) is a child of `Positioner`; every
  `Positioner` is a child of `Portal`; every `Portal` is a child of
  `Root`. Dialog and Drawer `Popup` sits directly in `Portal` — no
  `Positioner`. No other nesting order is allowed.
- [ ] No positioning prop (`side`, `align`, `sideOffset`,
  `collisionPadding`) appears on a `Popup` element.
- [ ] No `transform` class (`-translate-x-1/2`, `translate-y-`, `scale-`)
  appears on a `Popup` element. Transforms belong on the content inside
  `Popup`, or on the animation in §5.
- [ ] No hardcoded width (`w-[200px]`, `w-48`) on a Select popup where
  `w-[var(--anchor-width)]` applies.

---

## 5. Data-attribute styling

State is published as data attributes. Styling keys off those attributes.
The same attributes are the test hooks: if a generated component does not
emit them, its accessibility cannot be verified by selector.

### 5.1 Attribute table

| Attribute | Values | Emitted by | Use |
|---|---|---|---|
| `data-state` | `open` / `closed` | Radix + Base UI | `data-[state=open]:…` — open/closed styles |
| `data-open` / `data-closed` | (present/absent) | Base UI | `data-[open]:…` / `data-[closed]:…` |
| `data-disabled` | (present/absent) | Radix + Base UI | `data-[disabled]:opacity-50` |
| `data-highlighted` | (present/absent) | Radix + Base UI | Menu item hover/keyboard highlight |
| `data-side` | `top` / `bottom` / `left` / `right` | Radix + Base UI | `data-[side=bottom]:…` — side-specific animation |
| `data-orientation` | `horizontal` / `vertical` | Radix + Base UI | Orientation-specific layout |
| `data-starting-style` | (present during enter) | Base UI | Enter animation starting frame (§5.2) |
| `data-ending-style` | (present during exit) | Base UI | Exit animation ending frame (§5.2) |
| `data-popup-open` | (present/absent) | Base UI, on triggers | Trigger style while its popup is open |

### 5.2 Styling rules

- Style open/closed state with data attributes, never with mirrored React
  state. `const [open, setOpen] = useState(false)` used only to drive a
  className is a failure — the attribute already carries the state.
- In Tailwind, the syntax is `data-[state=open]:animate-in`,
  `data-[side=bottom]:slide-in-from-top-2`, `data-[disabled]:opacity-50`.
  A class that hard-codes an open style (`opacity-100` on a `Content`
  that is closed) fails.
- **Base UI enter/exit:** style the *starting* frame with
  `data-starting-style`, let the browser transition to the resting frame,
  instead of keyframing both directions by hand. Same for exit with
  `data-ending-style`.

```tsx
// Correct — Base UI enter/exit via data-starting-style / data-ending-style
import { Dialog } from "@base-ui/react/dialog";

export function AnimatedDialog() {
  return (
    <Dialog.Root>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 bg-black/50 transition-opacity duration-200 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg border border-border bg-popover p-6 shadow-lg transition-all duration-200 data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0">
          <Dialog.Title className="text-base font-semibold text-foreground">Title</Dialog.Title>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
```

```tsx
// Correct — Radix open/closed via data-state
import * as Dialog from "radix-ui/dialog";

export function RadixDialog() {
  return (
    <Dialog.Root>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0" />
        <Dialog.Content className="fixed left-1/2 top-1/2 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg border border-border bg-popover p-6 shadow-lg data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0">
          <Dialog.Title className="text-base font-semibold text-foreground">Title</Dialog.Title>
          <Dialog.Description className="mt-2 text-sm leading-6 text-muted-foreground">Description.</Dialog.Description>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
```

- Never mirror popup state into local React state to drive styles.
- Never style from a class that the primitive does not emit. If the
  attribute is absent in the DOM, the style is dead code — remove it.
- **Vetoable closes (Base UI):** every change handler receives an
  `eventDetails` object whose `cancel()` method vetoes the state change.
  That is the correct way to implement "do not close this dialog while
  the form is dirty", instead of fighting `onOpenChange` after the fact.

```tsx
// Correct — veto a close while the form is dirty (Base UI)
import { Dialog } from "@base-ui/react/dialog";

export function DirtyFormDialog({ isDirty }: { isDirty: boolean }) {
  return (
    <Dialog.Root
      onOpenChange={(open, eventDetails) => {
        if (!open && isDirty) {
          eventDetails.cancel();
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Popup className="fixed left-1/2 top-1/2 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg border border-border bg-popover p-6 shadow-lg">
          <Dialog.Title className="text-base font-semibold text-foreground">Edit</Dialog.Title>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
```

### 5.3 Assertions

- [ ] Every overlay style keys off a data attribute the primitive emits.
- [ ] No local React state mirrors popup open/closed state to drive a
  className.
- [ ] Base UI enter/exit uses `data-starting-style` /
  `data-ending-style`; Radix enter/exit uses `data-[state=open]` /
  `data-[state=closed]`.
- [ ] No `eventDetails.cancel()` is replaced by a post-hoc
  `onOpenChange` fight (re-opening after close).

---

## 6. Lint table — accessibility as failing patterns

Each row is a lint rule. The verifier rejects the failing pattern; the
mechanism column is the fix. The table comes from the accessibility
checklist in `research/github-breakdown.md` §1.4, with each failing
pattern made greppable.

| Requirement | Mechanism (not advice) | Failing pattern — reject on sight |
|---|---|---|
| Dialog / modal | Radix `Dialog` / Base UI `Dialog`: Portal + focus trap + focus return + Escape + inert background | `useState` + fixed `<div>`, no trap, no return. Grep: `useState<boolean>` + `fixed inset-0` in the same file with no `Dialog.` import |
| Menu / select | Roving tabindex + arrow keys + typeahead, owned by the primitive | Custom `<ul>` with `onClick` only. Grep: `<ul` + `onClick` with no `Menu.` / `Select.` import in the file |
| Tooltip | `delayDuration`, `data-state`, Portal; never `title=` alone for interactive content | `title` attribute as the only label. Grep: `title="` with no `Tooltip.` import in the file |
| Focus visibility | `:focus-visible` ring from `--ring` token (`ring-ring`, 2px, offset 2px); never `outline: none` without a replacement | `outline-none` with no ring. Grep: `outline-none` with no `focus-visible:ring` in the same class string |
| Form labelling | `Field` / `FormControl` wiring `id` + `aria-describedby` + `aria-invalid`; visible `<label>` | Placeholder as the only label. Grep: `<input` with a `placeholder` and no `<label` in the same file |
| Contrast | WCAG AA: 4.5:1 normal text, 3:1 large text (≥24px, or ≥18.66px bold) and non-text (1.4.11); AAA 7:1 / 4.5:1 | Grey-on-grey secondary text at 2.8:1. Grep: `text-gray-400`, `text-slate-400`, `text-zinc-400` (see tokens §5 for the computation) |
| Reduced motion | `useReducedMotion()` / `<MotionConfig reducedMotion="user">` | Looping animation with no media-query branch. Grep: `animate-` / `animate(` / `loop` with no `prefers-reduced-motion` or `useReducedMotion` in the file |

Additional greppable bans:

```bash
# Hand-rolled overlay signals (any match must be justified or removed)
grep -rnE 'useState<(boolean)>.*(open|isOpen|showModal)' src/
grep -rnE 'onKeyDown.*Escape|Escape.*onKeyDown' src/ | grep -vE 'Dialog|Menu|Select|Popover'
grep -rnE 'title="[^"]+"' src/ | grep -vE 'Tooltip'
grep -rnE 'outline-none' src/ | grep -vE 'focus-visible:ring'
grep -rnE '<input[^>]*placeholder=' src/ | grep -vE '<label'
```

Focus ring specification (exact): `:focus-visible` ring from the `--ring`
token — Tailwind `focus-visible:outline-none focus-visible:ring-2
focus-visible:ring-ring focus-visible:ring-offset-2`. The ring is 2px,
the offset is 2px. `outline: none` without that replacement is a failure.
`outline-none` alone (without `focus-visible:ring-2`) is a failure even
when a `hover:` style exists — hover is not focus.

Form labelling specification (exact): every `<input>`, `<select>`, and
`<textarea>` has a visible `<label>` with a matching `htmlFor`/`id`
pair, or is wrapped by a `Field` / `FormControl` part that wires `id` +
`aria-describedby` + `aria-invalid`. A `placeholder` is not a label.
A `placeholder` that duplicates the label text is allowed only when the
label is visible.

---

## 7. Hand-rolled overlays fail verification

**Rule:** a Dialog, Menu, Select, Tooltip, or Popover that does not
compose a primitive fails verification, regardless of how it looks or
whether it "works" in a manual click test. The verifier checks (D9):

1. `npm run build` + `tsc -b` green.
2. Contrast computed for every text/background pair (AA).
3. **No hand-rolled overlay** — Dialog/Menu/Select/Tooltip/Popover must
   compose a primitive. Grep for the failing patterns in §6.
4. Motion budgets checked by grep over the source (tokens §7).
5. Arbitrary Tailwind values ≤ 3 per page.
6. Render + screenshot at 1440 / 1024 / 768 / 390 px and a visual review
   pass.

A hand-rolled overlay is defined as any of:

- A `useState<boolean>`-driven `<div>` with `fixed inset-0` that acts as
  a modal, menu, select list, tooltip, or popover, with no primitive
  import in the file.
- A custom `onKeyDown` Escape handler on an overlay (the primitive owns
  Escape; a custom handler means the primitive is absent or bypassed).
- A custom focus trap (a `useEffect` that queries focusable elements and
  calls `.focus()` in a loop) — the primitive owns the trap.
- A custom scroll-lock (setting `document.body.style.overflow =
  "hidden"` in a component) — the primitive owns scroll-lock.
- A `title` attribute used as the only tooltip for interactive content.

If a design needs behaviour no primitive provides, the fix is to compose
the closest primitive and style it, or to record the gap and use Base UI
for the missing part (§1.1) — not to hand-roll the behaviour.

---

## 8. Bad vs Good pairs

### 8.1 Dialog

```tsx
// Bad — hand-rolled dialog: no trap, no return, no Escape, no inert background
import { useState } from "react";

export function BadDialog() {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button type="button" onClick={() => setOpen(true)} className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">Open</button>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-lg bg-white p-6">
            <h2 className="text-base font-semibold">Title</h2>
            <p className="mt-2 text-sm text-gray-500">Description.</p>
            <button type="button" onClick={() => setOpen(false)} className="mt-4 inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">Close</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
// Failures: (1) no focus trap — Tab leaves the dialog into the background;
// (2) no focus return — focus is lost on close; (3) no Escape handling;
// (4) background is not inert — screen readers read the page behind the
// dialog; (5) no aria-modal / aria-labelledby wiring; (6) no scroll-lock.
```

```tsx
// Good — Radix Dialog: Portal + trap + return + Escape + inert background, inherited
import * as Dialog from "radix-ui/dialog";

export function GoodDialog() {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <button type="button" className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">Open</button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed left-1/2 top-1/2 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg border border-border bg-popover p-6 shadow-lg">
          <Dialog.Title className="text-base font-semibold text-foreground">Title</Dialog.Title>
          <Dialog.Description className="mt-2 text-sm leading-6 text-muted-foreground">Description.</Dialog.Description>
          <Dialog.Close asChild>
            <button type="button" className="mt-4 inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">Close</button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
```

### 8.2 Dropdown menu

```tsx
// Bad — custom <ul> with onClick only: no roving tabindex, no arrow keys, no typeahead
import { useState } from "react";

export function BadMenu() {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen(!open)} className="inline-flex h-10 items-center rounded-md border border-input bg-background px-4 text-sm font-medium">Actions</button>
      {open ? (
        <ul className="absolute right-0 mt-2 w-48 rounded-md border border-border bg-popover p-1 shadow-lg">
          <li onClick={() => {}} className="cursor-pointer rounded-sm px-2 py-1.5 text-sm">Edit</li>
          <li onClick={() => {}} className="cursor-pointer rounded-sm px-2 py-1.5 text-sm">Delete</li>
        </ul>
      ) : null}
    </div>
  );
}
// Failures: (1) no roving tabindex — Tab moves through every item instead
// of arrow keys moving within the menu; (2) no arrow-key navigation;
// (3) no typeahead; (4) no Escape handling; (5) no aria-haspopup /
// aria-expanded on the trigger; (6) items are <li> with onClick, not
// focusable menu items, so keyboard users cannot reach them.
```

```tsx
// Good — Radix DropdownMenu: roving tabindex + arrow keys + typeahead, owned by the primitive
import * as DropdownMenu from "radix-ui/dropdown-menu";

export function GoodMenu() {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button type="button" className="inline-flex h-10 items-center rounded-md border border-input bg-background px-4 text-sm font-medium">Actions</button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content sideOffset={8} className="w-48 rounded-md border border-border bg-popover p-1 shadow-lg data-[state=open]:animate-in data-[state=open]:fade-in-0">
          <DropdownMenu.Item className="rounded-sm px-2 py-1.5 text-sm text-popover-foreground outline-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground">Edit</DropdownMenu.Item>
          <DropdownMenu.Item className="rounded-sm px-2 py-1.5 text-sm text-popover-foreground outline-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground">Delete</DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
```

### 8.3 Tooltip

```tsx
// Bad — title attribute as the only label
export function BadTooltip() {
  return (
    <button type="button" title="Delete this deploy" className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-input bg-background">
      <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
    </button>
  );
}
// Failures: (1) title tooltips do not appear on keyboard focus in most
// browsers; (2) no delayDuration, no data-state, no Portal — the tooltip
// is clipped by overflow and stacking contexts; (3) touch users get no
// tooltip at all; (4) the tooltip text is not announced as a label.
```

```tsx
// Good — Radix Tooltip: delayDuration + data-state + Portal
import * as Tooltip from "radix-ui/tooltip";

export function GoodTooltip() {
  return (
    <Tooltip.Provider delayDuration={200}>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <button type="button" aria-label="Delete this deploy" className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-input bg-background">
            <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
          </button>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content sideOffset={4} className="rounded-md border border-border bg-popover px-2 py-1 text-xs text-popover-foreground shadow-md data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0">
            Delete this deploy
            <Tooltip.Arrow className="fill-popover" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}
```

### 8.4 Polymorphic button

```tsx
// Bad — button wrapping a link (see §2.3 for the failure list)
import { Button } from "@/components/ui/button";

export function BadPolymorphicButton() {
  return (
    <Button variant="outline" size="sm">
      <a href="/about">About</a>
    </Button>
  );
}
```

```tsx
// Good — asChild merges Button onto the single <a> element
import { Button } from "@/components/ui/button";

export function GoodPolymorphicButton() {
  return (
    <Button asChild variant="outline" size="sm">
      <a href="/about">About</a>
    </Button>
  );
}
// Rendered output: <a href="/about" class="...">About</a> — one element,
// carrying the Button's classes, the link's href, and the forwarded ref.
```

```tsx
// Good — Base UI equivalent: render prop, same single-element result
import { Button } from "@base-ui/react/button";

export function GoodBaseUIButton() {
  return (
    <Button render={<a href="/about" className="inline-flex h-8 items-center rounded-md border border-input bg-background px-3 text-sm font-medium" />} />
  );
}
// Note: Base UI's Button accepts render; Radix's Button accepts asChild.
// Never use asChild on a Base UI Button, and never use render on a Radix Button.
```

---

## 9. Forms & feedback (numbers)

Form behaviour is owned by the primitive where one exists (Base UI
Field / Fieldset / Form wiring, §1.1) and by these numbers everywhere
else. The labelling rules in §6 still stand: every input has a visible
`<label>` (or Field wiring), a placeholder is never a label, and a
placeholder that duplicates the label text is allowed only when the
label is visible.

| Rule | Value |
|---|---|
| Toast lifetime | auto-dismiss in 3–5s; a toast carrying an action or an error stays until dismissed; toasts never steal focus (`aria-live="polite"`) |
| Validation timing | validate on blur, not on keystroke; do not flag a field before the user has entered something and left it; report empty required fields on submit |
| Error summary | after a failed submit, put a focusable error summary at the top; each item links to its invalid field; focus the summary on submit (without a summary, focus the first invalid field) |
| Inline errors | show a specific error below the related field, connected with `aria-describedby`; mark the field `aria-invalid="true"`; clear the error, its styling, and `aria-invalid` as soon as the value is valid; re-check on input once a field has shown an error |
| Submit button | keep submit enabled and show what to fix on click; disable it only while the request is in flight (with an idempotency key) |
| Values on error | a failed submit shows the form again with every entered value kept, passing and failing; never reset or clear it |
| Paste | never block paste, including password, confirmation, and one-time-code fields |
| Disabled state | reduced opacity 0.38–0.5 + cursor change + semantic attribute |
| Mobile input height | ≥ 44px |
| IME Enter | for a custom Enter shortcut, cancel the handled Enter default *before* the `isComposing` / 229 guard; keep IME confirmation separate from submission; preserve the newline/modifier policy; always provide an explicit submit button |
| Bottom navigation | ≤ 5 items |
| z-index scale | 0 / 10 / 20 / 40 / 100 / 1000 — define the layers, do not invent per-component values |
| Destructive actions | confirm before a destructive action (or offer undo, e.g. an "Undo delete" toast); a destructive confirmation whose label states its one requirement may keep its button disabled until that is met |
| Forgiving formats | trim whitespace; ignore spaces, hyphens, and brackets in numbers and codes; accept accents and apostrophes in names |
| Unsaved changes | ask before leaving, closing, or cancelling with unsaved edits — never when nothing changed |
| Error recovery | an error message states its cause and how to fix it, and names a recovery path (retry, edit, help link) |

---

## Checklist (run before handover)

- [ ] §1: one behaviour base per project; Radix imports are unified
  `radix-ui/*`; Base UI imports are `@base-ui/react/*`; no
  `@base-ui-components/react`; no file mixes `asChild` and `render`.
- [ ] §2: every polymorphic component uses `Slot` + `asChild`; `Slot`
  has exactly one child; no `<button><a>` or `<a><button>` in rendered
  output; ref is forwarded.
- [ ] §3: every Base UI `render` element forwards its ref and spreads
  `{...props}` onto its DOM node.
- [ ] §4: every Base UI `Popup` is inside `Positioner` inside `Portal`;
  positioning props live on `Positioner` only; no transform on `Popup`;
  Select popup uses `w-[var(--anchor-width)]`.
- [ ] §5: styles key off data attributes (`data-state`, `data-open`,
  `data-starting-style` / `data-ending-style`); no mirrored React state
  drives a className; vetoes use `eventDetails.cancel()`.
- [ ] §6: every row of the lint table passes — no hand-rolled dialog/menu/
  tooltip, no `outline-none` without a `focus-visible:ring-2` replacement,
  every input has a visible `<label>`, contrast is computed, reduced
  motion is present.
- [ ] §7: no hand-rolled overlay exists in the project. A Dialog, Menu,
  Select, Tooltip, or Popover that does not compose a primitive fails
  verification.
- [ ] §8: the four Bad vs Good pairs (dialog, dropdown menu, tooltip,
  polymorphic button) are the forms used in the project; no Bad form
  remains in source.
- [ ] §9: toasts auto-dismiss in 3–5s (action/error toasts stay);
  validation on blur, never on keystroke; a focusable error summary
  sits at the top after a failed submit and each item links to its
  field; submit is never pre-disabled; paste is never blocked;
  disabled opacity is 0.38–0.5; mobile inputs are ≥ 44px high;
  custom Enter shortcuts cancel the default before the
  `isComposing`/229 guard; bottom navigation has ≤ 5 items;
  z-index values come only from 0 / 10 / 20 / 40 / 100 / 1000.
