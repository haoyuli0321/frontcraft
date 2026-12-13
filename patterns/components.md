# frontcraft — Component Patterns

> Reusable component recipes in the shadcn vendored style: owned source in
> `components/ui/*.tsx`, built on Radix Primitives (`radix-ui` unified
> package), with variants declared as data via `cva`, classes merged via
> `cn()` (`clsx` + `tailwind-merge`), and polymorphism via `asChild`/`Slot`.
> Base UI (`@base-ui/react`) is the documented alternative where noted — it
> uses the `render` prop, **not** `asChild`, and the two mechanisms must never
> be mixed in one file (research §1.1–§1.3, DECISIONS D3).
>
> Shared setup every file below assumes:
>
> ```tsx
> // lib/utils.ts
> import { clsx, type ClassValue } from "clsx";
> import { twMerge } from "tailwind-merge";
> export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }
> ```
>
> ```tsx
> // Tokens used below (Tailwind v4, OKLCH, @theme inline — see rules/design-tokens.md):
> // --background / --foreground, --primary / --primary-foreground,
> // --secondary / --secondary-foreground, --muted / --muted-foreground,
> // --accent / --accent-foreground, --destructive, --border, --input,
> // --ring, --radius (0.625rem / 10px). Radius steps derive from --radius.
> // Focus ring everywhere: focus-visible:ring-2 focus-visible:ring-ring
> // focus-visible:ring-offset-2 — never outline-none without a replacement.
> ```
>
> Accessibility contract: the primitive owns focus trap, focus return,
> Escape, roving tabindex, ARIA wiring and scroll-lock in code (research
> §1.4). The generator's job is to not break it: never wrap a primitive part
> in an extra element that intercepts focus, never re-implement Escape, never
> duplicate `role`/`aria-modal` the primitive already sets, and never render
> `Content` outside `Portal`.

---

## C1 — Button: variants as data, not pasted classes

**Source:** [shadcn/ui](https://github.com/shadcn-ui/ui)
(`components/ui/button.tsx`) on [Radix UI Primitives](https://github.com/radix-ui/primitives)
(`@radix-ui/react-slot`).

**When to use:** Every clickable action. One Button component per project;
a new visual treatment is a new `variant` name in the `cva` map, never a new
component and never an inline class string.

**When NOT to use:** Navigation to a page is a link styled as a button —
use `asChild` with an `<a>`, never a `<button>` wrapping an `<a>` (invalid
HTML, breaks the ARIA tree). A button that only opens a menu/dialog is a
`Trigger` part, not a second Button.

**Component shape**

```tsx
// components/ui/button.tsx
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",   // 40px — the default action height
        sm: "h-9 px-3",              // 36px — table footers, dense rows
        lg: "h-11 px-8",             // 44px — hero CTA only
        icon: "h-10 w-10",           // 40px square — icon-only, always with aria-label
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}
export { Button, buttonVariants };
```

Tokens: heights 36/40/44px; radius `rounded-md` (6px from `--radius`);
`disabled:opacity-50`; icon slots `size-4` (16px). Pills (`rounded-full`)
are for labels only — never for buttons (research §3.3).

**Accessibility contract:** Native `<button>` semantics inherited — keyboard
activation (Enter/Space), `disabled` state, `:focus-visible` ring from the
`--ring` token. `asChild` merges props onto the single child element via
`Slot` (`mergeProps` + `composeRefs` + `cloneElement`); the child keeps its
own handlers, which compose with the slot's (research §1.1).

**Bad vs Good**

```tsx
// BAD — pasted classes in six places: the same button styled three different
// ways, no disabled state, no focus ring, pill radius, invalid button > a.
<button className="rounded-full bg-blue-600 px-6 py-3 font-bold text-white hover:bg-blue-700">
  <a href="/pricing">See pricing</a>
</button>
<button className="rounded-full bg-blue-500 px-6 py-3 font-bold text-white">Save</button>
<button className="rounded-full bg-slate-200 px-6 py-3 font-bold">Cancel</button>

// GOOD — variants as data; one component, one name per treatment;
// asChild gives a single <a> carrying button styles.
<Button asChild><a href="/pricing">See pricing</a></Button>
<Button>Save</Button>
<Button variant="outline">Cancel</Button>
<Button variant="destructive">Delete workspace</Button>
<Button variant="ghost" size="icon" aria-label="Close"><X className="size-4" /></Button>
```

---

## C2 — Input / Field: label + describedby + invalid wiring

**Source:** [shadcn/ui](https://github.com/shadcn-ui/ui) (`input.tsx`,
`label.tsx`, `form.tsx`) on [Radix UI Primitives](https://github.com/radix-ui/primitives)
(`@radix-ui/react-label`); the `Field`/`FormControl` wiring pattern is
documented for [Base UI](https://github.com/mui/base-ui) (`Field` /
`Fieldset` / `Form` wire `id`, `aria-describedby` and `aria-invalid` —
research §1.2). Radix leaves field wiring to the consumer; this recipe is
the wiring.

**When to use:** Every form control. Label, input, description and error are
one unit — never an input alone.

**When NOT to use:** Placeholder as the only label (a placeholder is not a
label — WCAG 1.4.3, placeholder text is not exempt from contrast). A
search box in a toolbar may use `aria-label` instead of a visible label, but
a form field never does.

**Component shape**

```tsx
// components/ui/input.tsx
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      type={type}
      className={cn(
        "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm",
        "placeholder:text-muted-foreground",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "aria-[invalid=true]:border-destructive aria-[invalid=true]:ring-destructive/20",
        className,
      )}
      {...props}
    />
  );
}

// components/ui/field.tsx — the wiring unit (label + control + hint + error)
import { useId } from "react";

function Field({
  label, hint, error, children,
}: {
  label: string; hint?: string; error?: string;
  children: (props: { id: string; describedBy: string; invalid: boolean }) => React.ReactNode;
}) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ") || undefined;
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-sm font-medium leading-none">
        {label}
      </label>
      {children({ id, describedBy, invalid: Boolean(error) })}
      {hint && !error && <p id={hintId} className="text-sm text-muted-foreground">{hint}</p>}
      {error && <p id={errorId} role="alert" className="text-sm font-medium text-destructive">{error}</p>}
    </div>
  );
}
```

Tokens: height `h-10` (40px); `text-sm` (14px); `rounded-md`; border
`border-input`; invalid state keys off `aria-invalid` (`aria-[invalid=true]`)
so the style and the ARIA state can never drift apart.

**Accessibility contract:** Visible `<label htmlFor>`; `aria-describedby`
points at hint and/or error; `aria-invalid="true"` exactly when an error is
shown; error text has `role="alert"`; placeholder contrast is
`text-muted-foreground` at ≥ 4.5:1 (placeholders are not exempt, research
§3.3). The error message names the fix ("Enter a valid email address"),
never just "Invalid input".

**Bad vs Good**

```tsx
// BAD — placeholder as label, no label element, no describedby, error is
// red text with no role, invalid state is a class the generator must remember.
<div>
  <input placeholder="Email address" className="w-full rounded-lg border p-3" />
  {error && <p className="text-red-500">Invalid input</p>}
</div>

// GOOD — label, describedby, invalid wiring, error as an alert.
<Field label="Email address" hint="We send receipts here." error={errors.email}>
  {({ id, describedBy, invalid }) => (
    <Input id={id} type="email" aria-describedby={describedBy} aria-invalid={invalid}
      placeholder="ada@example.com" defaultValue="ada@example.com" />
  )}
</Field>
```

---

## C3 — Dialog: Portal + focus trap + Escape, inherited

**Source:** [Radix UI Primitives](https://github.com/radix-ui/primitives)
(`@radix-ui/react-dialog`) via [shadcn/ui](https://github.com/shadcn-ui/ui)
(`dialog.tsx`).

**When to use:** Any modal task: confirmations, forms that need the user's
full attention, detail views. One dialog at a time; a dialog never opens
another dialog.

**When NOT to use:** Non-modal information (use a Popover or an inline
section), a menu (use DropdownMenu, C4), or a confirmation of a trivial,
reversible action (use an inline undo / Toast, C8). Never hand-roll a modal
with `useState` + a fixed `<div>`.

**Component shape**

```tsx
// components/ui/dialog.tsx
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cn } from "@/lib/utils";

const Dialog = DialogPrimitive.Root;
const DialogTrigger = DialogPrimitive.Trigger;
const DialogClose = DialogPrimitive.Close;

const DialogPortal = DialogPrimitive.Portal;

const DialogOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay ref={ref}
    className={cn("fixed inset-0 z-50 bg-black/80 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0", className)}
    {...props} />
));

const DialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>
>(({ className, children, ...props }, ref) => (
  <DialogPortal>
    <DialogOverlay />
    <DialogPrimitive.Content ref={ref}
      className={cn(
        "fixed left-1/2 top-1/2 z-50 grid w-full max-w-lg -translate-x-1/2 -translate-y-1/2 gap-4",
        "rounded-lg border bg-background p-6 shadow-lg",
        "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
        "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
        className,
      )}
      {...props}>
      {children}
      <DialogPrimitive.Close
        className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label="Close dialog">
        <X className="size-4" />
      </DialogPrimitive.Close>
    </DialogPrimitive.Content>
  </DialogPortal>
));

const DialogHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("flex flex-col gap-1.5 text-left", className)} {...props} />
);
const DialogTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title ref={ref} className={cn("text-lg font-semibold leading-none tracking-tight", className)} {...props} />
));
const DialogDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description ref={ref} className={cn("text-sm text-muted-foreground", className)} {...props} />
));
// Footer: <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
```

Tokens: `max-w-lg` (512px) default width; `p-6` (24px); `rounded-lg`;
overlay `bg-black/80`; shadow `shadow-lg` (overlays are the one place
shadows belong, research §3.3); title `text-lg font-semibold` (18px/600);
description `text-sm text-muted-foreground`.

**Accessibility contract (inherited from Radix, do not re-implement):**
`Portal` renders into `document.body` so no stacking context traps the
overlay; focus trap while open; initial focus on the first focusable
element; focus return to the trigger on close; Escape closes; click-outside
closes; background content is inert; `aria-modal`, `aria-labelledby` and
`aria-describedby` are set by the primitive — do **not** add your own
`role="dialog"` or `aria-modal` (research §1.1, §1.4). `Title` is required:
a dialog without a title is an accessibility failure, not a minimal design.

**Bad vs Good**

```tsx
// BAD — hand-rolled modal: useState boolean, no trap, no focus return,
// no Escape, no inert background, no aria-labelledby, close is a div.
const [open, setOpen] = useState(false);
{open && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
    <div className="w-[500px] rounded-2xl bg-white p-8 shadow-2xl">
      <div onClick={() => setOpen(false)}>✕</div>
      <h2 className="text-2xl font-bold">Delete workspace?</h2>
      <button onClick={confirmDelete}>Delete</button>
    </div>
  </div>
)}

// GOOD — primitive owns behaviour; the file only owns the look.
<Dialog open={open} onOpenChange={setOpen}>
  <DialogTrigger asChild><Button variant="destructive">Delete workspace</Button></DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Delete workspace?</DialogTitle>
      <DialogDescription>
        This permanently deletes the workspace and its 312 invoices. This
        action cannot be undone.
      </DialogDescription>
    </DialogHeader>
    <DialogFooter>
      <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
      <Button variant="destructive" onClick={confirmDelete}>Delete workspace</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

---

## C4 — DropdownMenu: roving tabindex, typeahead, Escape

**Source:** [Radix UI Primitives](https://github.com/radix-ui/primitives)
(`@radix-ui/react-dropdown-menu`) via [shadcn/ui](https://github.com/shadcn-ui/ui)
(`dropdown-menu.tsx`).

**When to use:** Row actions (L3), overflow menus, "More" actions — any list
of 2–12 actions anchored to a trigger.

**When NOT to use:** Navigation between pages (use nav links), a single
action (use a Button), or a list longer than ~12 items (use a Select, C5,
or a dedicated page). Never a custom `<ul>` with `onClick` only.

**Component shape**

```tsx
// components/ui/dropdown-menu.tsx (shape — full file follows the shadcn source)
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import { cn } from "@/lib/utils";

const DropdownMenu = DropdownMenuPrimitive.Root;
const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger;
const DropdownMenuGroup = DropdownMenuPrimitive.Group;
const DropdownMenuPortal = DropdownMenuPrimitive.Portal;
const DropdownMenuSub = DropdownMenuPrimitive.Sub;
const DropdownMenuRadioGroup = DropdownMenuPrimitive.RadioGroup;

const DropdownMenuContent = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content>
>(({ className, sideOffset = 4, ...props }, ref) => (
  <DropdownMenuPrimitive.Portal>
    <DropdownMenuPrimitive.Content ref={ref} sideOffset={sideOffset}
      className={cn(
        "z-50 min-w-56 overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md",
        "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
        "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
        "data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2",
        className,
      )}
      {...props} />
  </DropdownMenuPrimitive.Portal>
));

const DropdownMenuItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item> & { inset?: boolean }
>(({ className, inset, ...props }, ref) => (
  <DropdownMenuPrimitive.Item ref={ref}
    className={cn(
      "relative flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none",
      "transition-colors focus:bg-accent focus:text-accent-foreground",
      "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      inset && "pl-8",
      className,
    )}
    {...props} />
));
// Label: "px-2 py-1.5 text-sm font-semibold"; Separator: "-mx-1 my-1 h-px bg-muted";
// Shortcut: "ml-auto text-xs tracking-widest opacity-60"
```

Tokens: `min-w-56` (224px); `sideOffset={4}` (4px gap from the trigger);
item height `py-1.5` + `text-sm` ≈ 32px rows; `rounded-sm` items inside a
`rounded-md` menu; `shadow-md` (overlays only).

**Accessibility contract (inherited):** Roving tabindex — arrow keys move
between items, Home/End jump, typeahead jumps to the item matching typed
characters, Escape closes and returns focus to the trigger, sub-menus open
on arrow-right. State is published as `data-state`, `data-highlighted`,
`data-disabled`, `data-side` — style from those attributes, never from
mirrored React state (research §1.1). Destructive items use
`text-destructive focus:bg-destructive/10`, never a red background.

**Bad vs Good**

```tsx
// BAD — custom <ul> with onClick only: no keyboard nav, no Escape, no
// roving tabindex, menu renders inside a clipped parent, no data-state.
const [open, setOpen] = useState(false);
<button onClick={() => setOpen(!open)}>⋯</button>
{open && (
  <ul className="absolute right-0 w-48 rounded-xl bg-white shadow-xl">
    <li onClick={edit}>Edit</li>
    <li onClick={duplicate}>Duplicate</li>
    <li onClick={remove} className="text-red-600">Delete</li>
  </ul>
)}

// GOOD — primitive owns keyboard, focus and positioning.
<DropdownMenu>
  <DropdownMenuTrigger asChild>
    <Button variant="ghost" size="icon" aria-label="Row actions"><MoreHorizontal className="size-4" /></Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent align="end">
    <DropdownMenuItem onSelect={edit}>Edit</DropdownMenuItem>
    <DropdownMenuItem onSelect={duplicate}>Duplicate</DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem onSelect={remove} className="text-destructive focus:bg-destructive/10 focus:text-destructive">
      Delete
    </DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

---

## C5 — Select: the native-`<select>` replacement that keeps keyboard behaviour

**Source:** [Radix UI Primitives](https://github.com/radix-ui/primitives)
(`@radix-ui/react-select`) via [shadcn/ui](https://github.com/shadcn-ui/ui)
(`select.tsx`).

**When to use:** Choosing one value from 4–50 options in a form or filter
row (L3). The trigger shows the current value; the list is a popup, not a
page.

**When NOT to use:** 2–3 options — use a radio group or Tabs (C7). 50+
options or free text — use a Combobox/Autocomplete (Base UI, research §1.2).
Never a styled native `<select>` with a custom arrow that hides the native
behaviour, and never a hand-rolled listbox.

**Component shape**

```tsx
// components/ui/select.tsx (shape)
import * as SelectPrimitive from "@radix-ui/react-select";

const Select = SelectPrimitive.Root;
const SelectGroup = SelectPrimitive.Group;
const SelectValue = SelectPrimitive.Value;

const SelectTrigger = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger>
>(({ className, children, ...props }, ref) => (
  <SelectPrimitive.Trigger ref={ref}
    className={cn(
      "flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
      "disabled:cursor-not-allowed disabled:opacity-50",
      "[&>span]:line-clamp-1",
      className,
    )}
    {...props}>
    {children}
    <SelectPrimitive.Icon asChild><ChevronDown className="size-4 opacity-50" /></SelectPrimitive.Icon>
  </SelectPrimitive.Trigger>
));

const SelectContent = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Content>
>(({ className, children, position = "popper", ...props }, ref) => (
  <SelectPrimitive.Portal>
    <SelectPrimitive.Content ref={ref}
      className={cn(
        "relative z-50 max-h-96 min-w-32 overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md",
        "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
        position === "popper" && "data-[side=bottom]:translate-y-1 data-[side=top]:-translate-y-1",
        className,
      )}
      position={position} {...props}>
      <SelectPrimitive.Viewport
        className={cn("p-1", position === "popper" && "h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)]")}>
        {children}
      </SelectPrimitive.Viewport>
    </SelectPrimitive.Content>
  </SelectPrimitive.Portal>
));

const SelectItem = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item>
>(({ className, children, ...props }, ref) => (
  <SelectPrimitive.Item ref={ref}
    className={cn(
      "relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none",
      "focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      className,
    )}
    {...props}>
    <span className="absolute left-2 flex size-3.5 items-center justify-center">
      <SelectPrimitive.ItemIndicator><Check className="size-4" /></SelectPrimitive.ItemIndicator>
    </span>
    <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
  </SelectPrimitive.Item>
));
```

Tokens: trigger `h-10` (40px), `text-sm`; content `max-h-96` (384px),
`min-w-32` (128px), width bound to the trigger via
`--radix-select-trigger-width` — a hardcoded `w-[200px]` is a regression
(research §1.2). Item check mark sits in a fixed `pl-8` gutter.

**Accessibility contract (inherited):** The trigger is a `combobox` with
`aria-expanded`/`aria-controls`; the list is a `listbox`; arrow keys move,
typeahead jumps, Enter selects, Escape closes and returns focus, the
selected item carries `aria-selected` and a visible check. The popup is
positioned by the primitive (collision/flip handled) — never hand-position
it with absolute coordinates.

**Bad vs Good**

```tsx
// BAD — styled native select with a fake arrow, or a hand-rolled listbox
// with onClick items and no listbox semantics.
<div className="relative">
  <select className="w-full appearance-none rounded-lg border p-3">
    <option>All statuses</option><option>Paid</option><option>Overdue</option>
  </select>
  <span className="pointer-events-none absolute right-3 top-3">⌄</span>
</div>

// GOOD — primitive listbox, trigger width drives popup width.
<Field label="Status">
  {({ id }) => (
    <Select defaultValue="all">
      <SelectTrigger id={id} className="w-48">
        <SelectValue placeholder="Select status" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All statuses</SelectItem>
        <SelectItem value="paid">Paid</SelectItem>
        <SelectItem value="overdue">Overdue</SelectItem>
      </SelectContent>
    </Select>
  )}
</Field>
```

---

## C6 — Tooltip: delay, Portal, never `title=` alone

**Source:** [Radix UI Primitives](https://github.com/radix-ui/primitives)
(`@radix-ui/react-tooltip`) via [shadcn/ui](https://github.com/shadcn-ui/ui)
(`tooltip.tsx`).

**When to use:** A short label for an icon-only button, or one clarifying
sentence for a control. The tooltip explains; it never carries the only copy
of essential information.

**When NOT to use:** Interactive content (links, buttons inside a tooltip —
use a Popover), essential information (if the user must read it, put it in
the page), or long text (a tooltip is a label, not a paragraph). Never the
`title` attribute as the only label — it is not keyboard-accessible and has
no delay control.

**Component shape**

```tsx
// components/ui/tooltip.tsx
import * as TooltipPrimitive from "@radix-ui/react-tooltip";

const TooltipProvider = TooltipPrimitive.Provider;
const Tooltip = TooltipPrimitive.Root;
const TooltipTrigger = TooltipPrimitive.Trigger;

const TooltipContent = React.forwardRef<
  React.ElementRef<typeof TooltipPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>
>(({ className, sideOffset = 4, ...props }, ref) => (
  <TooltipPrimitive.Portal>
    <TooltipPrimitive.Content ref={ref} sideOffset={sideOffset}
      className={cn(
        "z-50 overflow-hidden rounded-md border bg-popover px-3 py-1.5 text-sm text-popover-foreground shadow-md",
        "animate-in fade-in-0 zoom-in-95",
        "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
        "data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2",
        className,
      )}
      {...props} />
  </TooltipPrimitive.Portal>
));
```

Tokens: `sideOffset={4}` (4px); `px-3 py-1.5` (12px/6px); `text-sm`;
`rounded-md`; `shadow-md`. Provider delay: wrap the app (or the toolbar) in
`<TooltipProvider delayDuration={300}>` — 300ms delay, so tooltips do not
fire on a passing pointer.

**Accessibility contract (inherited):** The trigger gets
`aria-describedby` pointing at the tooltip content; the tooltip appears on
hover *and* on keyboard focus; Escape dismisses it; content renders in a
`Portal` so it is never clipped by an `overflow-hidden` parent. The
trigger must be focusable — a tooltip on a `<div>` is a bug; use `asChild`
on a Button.

**Bad vs Good**

```tsx
// BAD — title attribute: no keyboard access, no delay, no styling, and the
// icon button has no accessible name at all.
<button title="Delete invoice" className="p-2 text-gray-500">🗑️</button>

// GOOD — Provider delay 300ms, Portal content, trigger is a real Button
// with an accessible name.
<TooltipProvider delayDuration={300}>
  <Tooltip>
    <TooltipTrigger asChild>
      <Button variant="ghost" size="icon" aria-label="Delete invoice">
        <Trash2 className="size-4" />
      </Button>
    </TooltipTrigger>
    <TooltipContent>Delete invoice</TooltipContent>
  </Tooltip>
</TooltipProvider>
```

---

## C7 — Tabs: roving tabindex, one panel visible

**Source:** [Radix UI Primitives](https://github.com/radix-ui/primitives)
(`@radix-ui/react-tabs`) via [shadcn/ui](https://github.com/shadcn-ui/ui)
(`tabs.tsx`).

**When to use:** Switching between 2–5 views of the same context (billing
period in L5, "Overview / Activity / Settings" on a detail page). Tabs are
navigation within a view, not a wizard.

**When NOT to use:** More than 5 tabs (use a Select or a nav list), steps in
a sequence (use a stepper with explicit progress), or content that should be
linkable per tab — if each tab needs its own URL, use real routes with a
nav, not Tabs.

**Component shape**

```tsx
// components/ui/tabs.tsx
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cn } from "@/lib/utils";

const Tabs = TabsPrimitive.Root;

const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.List ref={ref}
    className={cn(
      "inline-flex h-10 items-center justify-center rounded-md bg-muted p-1 text-muted-foreground",
      className,
    )}
    {...props} />
));

const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Trigger ref={ref}
    className={cn(
      "inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium",
      "ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      "disabled:pointer-events-none disabled:opacity-50",
      "data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm",
      className,
    )}
    {...props} />
));

const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content ref={ref}
    className={cn(
      "mt-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      className,
    )}
    {...props} />
));
```

Tokens: list `h-10` (40px) on `bg-muted` with `p-1` (4px inset); trigger
`px-3 py-1.5`, `rounded-sm`; active tab is `bg-background` + `shadow-sm`
— the only shadow on a tab, and it is `sm`, the smallest step. Content
`mt-2` (8px) below the list.

**Accessibility contract (inherited):** The list has `role="tablist"`;
triggers are `role="tab"` with `aria-selected` and `aria-controls`; panels
are `role="tabpanel"` with `aria-labelledby`. Arrow keys move between tabs
(roving tabindex), Home/End jump, activation is automatic on focus
(`Tabs` default) — do not switch to manual activation without a reason.
Only the active panel is rendered visible; inactive panels are hidden from
the accessibility tree, not merely `opacity-0`.

**Bad vs Good**

```tsx
// BAD — buttons pretending to be tabs: no tablist semantics, no roving
// tabindex, active state is a class the generator must keep in sync,
// inactive panels stay in the DOM and the accessibility tree.
const [tab, setTab] = useState("monthly");
<button onClick={() => setTab("monthly")} className={tab === "monthly" ? "bg-white font-bold" : ""}>Monthly</button>
<button onClick={() => setTab("annual")} className={tab === "annual" ? "bg-white font-bold" : ""}>Annual</button>
<div style={{ display: tab === "monthly" ? "block" : "none" }}><PriceTable period="monthly" /></div>

// GOOD — primitive owns tab semantics and keyboard behaviour.
<Tabs defaultValue="monthly" onValueChange={setBillingPeriod}>
  <TabsList>
    <TabsTrigger value="monthly">Monthly</TabsTrigger>
    <TabsTrigger value="annual">Annual −20%</TabsTrigger>
  </TabsList>
  <TabsContent value="monthly"><PriceTable period="monthly" /></TabsContent>
  <TabsContent value="annual"><PriceTable period="annual" /></TabsContent>
</Tabs>
```

---

## C8 — Toast: Base UI, auto-dismiss, one at a time

**Source:** [Base UI](https://github.com/mui/base-ui) (`@base-ui/react/toast`)
— Radix has no Toast primitive, so this is the documented Base UI case
(research §1.2, DECISIONS D3). Base UI uses the `render` prop, not
`asChild` — never mix the two in one file.

**When to use:** Confirming a completed action ("Invoice sent", "Settings
saved"), with an optional Undo action. Toasts confirm; they never carry
the only copy of an error.

**When NOT to use:** Errors that block the user (use the inline error state,
L7, or a Dialog, C3), information the user must act on (use a banner in the
page), or more than one toast at once — a stack of toasts is a notification
centre, not feedback.

**Component shape**

```tsx
// components/ui/toast.tsx — Base UI Toast (render prop, not asChild)
import { Toast } from "@base-ui/react/toast";
import { cn } from "@/lib/utils";

const toastManager = Toast.createToastManager();

// Provider (once, at the app root):
<Toast.Provider>
  <Toast.Portal>
    <Toast.Viewport className="fixed bottom-0 right-0 z-50 flex w-96 max-w-[calc(100vw-2rem)] flex-col gap-2 p-4 outline-none">
      <ToastList />
    </Toast.Viewport>
  </Toast.Portal>
</Toast.Provider>

// One toast, fired from anywhere:
toastManager.add({
  title: "Invoice sent",
  description: "INV-2041 was emailed to billing@acme.com.",
  action: { label: "Undo", onClick: undoSend },
});

// ToastList renders each toast; the item shape:
<Toast.Root
  className={cn(
    "rounded-lg border bg-background p-4 shadow-lg",
    "data-[starting-style]:translate-y-2 data-[starting-style]:opacity-0",
    "data-[ending-style]:translate-y-2 data-[ending-style]:opacity-0",
    "transition-all duration-200",
  )}>
  <Toast.Title className="text-sm font-semibold" />
  <Toast.Description className="mt-1 text-sm text-muted-foreground" />
  <Toast.Action className="mt-2 text-sm font-medium text-primary" />
  <Toast.Close aria-label="Dismiss" />
</Toast.Root>
```

Tokens: viewport `bottom-0 right-0 p-4` (16px inset); toast width `w-96`
(384px); `rounded-lg`; `shadow-lg` (overlay); enter/exit via Base UI's
`data-[starting-style]` / `data-[ending-style]` attributes — style the
starting frame and let the browser transition to rest (research §1.2);
`duration-200` (0.2s) transition. Auto-dismiss after 5s; a toast with an
action stays until dismissed or 10s.

**Accessibility contract (inherited from Base UI):** The viewport is a
`role="region"` with `aria-live="polite"` — screen readers announce the
toast without stealing focus. Focus is never moved into a toast. The close
button has an accessible name. Reduced motion: the starting/ending
translate is removed and only opacity changes (see `motion-recipes.md` M2).

**Bad vs Good**

```tsx
// BAD — hand-rolled toast: a fixed div with a setTimeout, no live region,
// no Portal (clipped by parents), no dismiss, no reduced-motion branch.
const [toast, setToast] = useState<string | null>(null);
{toast && <div className="fixed bottom-4 right-4 rounded-xl bg-black px-4 py-3 text-white shadow-2xl">{toast}</div>}

// GOOD — Base UI Toast: live region, Portal, starting/ending styles, action.
toastManager.add({
  title: "Invoice sent",
  description: "INV-2041 was emailed to billing@acme.com.",
  action: { label: "Undo", onClick: undoSend },
});
```

---

## C9 — Badge: status-only colour

**Source:** [shadcn/ui](https://github.com/shadcn-ui/ui)
(`components/ui/badge.tsx`); colour discipline from
[primer/react](https://github.com/primer/react) — green/red/yellow reserved
for status, never brand wash (research §3.5).

**When to use:** Exactly one job — showing a status: Paid, Overdue, Draft,
Active. The badge is a label with a status colour; it is not a button, not a
tag, not a category.

**When NOT to use:** Categories, tags, filters, counts, or decoration. A
badge that is not a status is a pill, and pills are not a default
(research §3.3, `AGENTS.md` §5). Never use badge colour for brand emphasis.

**Component shape**

```tsx
// components/ui/badge.tsx
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        secondary: "border-transparent bg-secondary text-secondary-foreground",
        outline: "text-foreground",
        // Status variants — the only place semantic colour appears on a badge.
        // Each maps to a token pair; never a raw colour class.
        success: "border-transparent bg-success text-success-foreground",
        warning: "border-transparent bg-warning text-warning-foreground",
        destructive: "border-transparent bg-destructive text-destructive-foreground",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
export { Badge, badgeVariants };
```

Tokens: `px-2.5 py-0.5` (10px/2px), `text-xs font-semibold` (12px/600),
`rounded-md` (6px) — a badge is a small rounded rectangle, not a pill
(`rounded-full` is for pill labels only, and only when the design system
says so). Status colours come from token pairs (`--success` /
`--success-foreground`, etc.); the foreground pair must meet 4.5:1 against
the badge background, computed, not asserted.

**Accessibility contract:** A badge is a `<span>` with plain text — no ARIA
needed, because the status is text, not colour alone. Colour never carries
the meaning by itself: "Overdue" is readable with colour removed. In a
table, the badge is the *only* status indicator in its cell (L3).

**Bad vs Good**

```tsx
// BAD — pill badges as decoration, colour as the only signal, raw hex,
// three different pill styles on one page.
<span className="rounded-full bg-green-500 px-3 py-1 text-xs font-bold text-white">● Paid</span>
<span className="rounded-full bg-blue-500 px-3 py-1 text-xs font-bold text-white">NEW</span>
<span className="rounded-full bg-purple-500 px-3 py-1 text-xs font-bold text-white">Featured</span>

// GOOD — status-only, token pairs, rectangular, text carries the meaning.
<Badge variant="success">Paid</Badge>
<Badge variant="warning">Overdue</Badge>
<Badge variant="outline">Draft</Badge>
```

---

## C10 — Table row / cell: the scanning unit

**Source:** [primer/react](https://github.com/primer/react) (tables as
first-class layout, 14px type, 1px borders) and
[shadcn/ui](https://github.com/shadcn-ui/ui) (`table.tsx`).

**When to use:** Every row of a data table (L3). The row is the unit the eye
scans; the cell is the unit the eye lands on.

**When NOT to use:** A layout that is not tabular — if the "cells" are
unrelated blocks, it is a card grid, not a table, and dressing it as a table
does not make it scannable.

**Component shape**

```tsx
// components/ui/table.tsx
import { cn } from "@/lib/utils";

const Table = React.forwardRef<HTMLTableElement, React.HTMLAttributes<HTMLTableElement>>(
  ({ className, ...props }, ref) => (
    <div className="relative w-full overflow-auto">
      <table ref={ref} className={cn("w-full caption-bottom text-sm", className)} {...props} />
    </div>
  ),
);

const TableHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <thead ref={ref} className={cn("[&_tr]:border-b", className)} {...props} />
));

const TableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tbody ref={ref} className={cn("[&_tr:last-child]:border-0", className)} {...props} />
));

const TableRow = React.forwardRef<HTMLTableRowElement, React.HTMLAttributes<HTMLTableRowElement>>(
  ({ className, ...props }, ref) => (
    <tr ref={ref}
      className={cn("border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted", className)}
      {...props} />
  ),
);

const TableHead = React.forwardRef<
  HTMLTableCellElement,
  React.ThHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <th ref={ref}
    className={cn("h-10 px-4 text-left align-middle text-xs font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0", className)}
    {...props} />
));

const TableCell = React.forwardRef<
  HTMLTableCellElement,
  React.TdHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <td ref={ref} className={cn("h-12 px-4 align-middle [&:has([role=checkbox])]:pr-0", className)} {...props} />
));
```

Tokens: header row `h-10` (40px), `text-xs font-medium
text-muted-foreground` (12px/500); body row `h-12` (48px); cell padding
`px-4` (16px); row hover `hover:bg-muted/50`; selected row
`data-[state=selected]:bg-muted`. Numeric cells add `text-right tabular-nums`.
The table wrapper is `overflow-auto` so the sticky header (L3) works.

**Accessibility contract:** Real `<table>` semantics — `<th scope="col">`
on headers (add `scope` explicitly; the recipe's `TableHead` should receive
`scope="col"` at the call site), `<caption>` for the table's purpose when
the heading is not adjacent, `aria-sort` on sortable headers, row selection
via a checkbox cell with `aria-label="Select row"`. A table built from
`<div>`s has none of this and fails the gate (DECISIONS D9, self-check check 3).

**Bad vs Good**

```tsx
// BAD — div table: no table semantics, no th, no scope, proportional
// figures, status as coloured text, rows at three different heights.
<div className="space-y-2">
  {invoices.map((inv) => (
    <div key={inv.id} className="flex items-center justify-between rounded-xl bg-white p-5 shadow">
      <span className="font-bold">{inv.customer}</span>
      <span>${inv.amount}</span>
      <span className="text-green-600">Paid</span>
    </div>
  ))}
</div>

// GOOD — real table, scoped headers, tabular numbers, badge status,
// one action menu per row.
<Table>
  <TableCaption className="sr-only">Invoices, sorted by date, newest first</TableCaption>
  <TableHeader>
    <TableRow>
      <TableHead scope="col">Invoice</TableHead>
      <TableHead scope="col">Customer</TableHead>
      <TableHead scope="col" className="text-right">Amount</TableHead>
      <TableHead scope="col">Status</TableHead>
      <TableHead scope="col"><span className="sr-only">Actions</span></TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow>
      <TableCell className="font-medium tabular-nums">INV-2041</TableCell>
      <TableCell>Acme Corp</TableCell>
      <TableCell className="text-right tabular-nums">$1,240.00</TableCell>
      <TableCell><Badge variant="success">Paid</Badge></TableCell>
      <TableCell><RowMenu /></TableCell>
    </TableRow>
  </TableBody>
</Table>
```

---

## C11 — Anchored overlay: CSS anchor positioning with a real fallback

**Source:** MDN anchor-positioning documentation (mdn/content,
read 2026-12-13 — facts extracted, prose not copied) and
web.dev's Learn CSS anchor-positioning course. Support: core
anchor positioning Chrome/Edge 125, Safari 26, Firefox 147 —
Baseline newly available since January 2026. The core is ready
as progressive enhancement; older Safari/iOS and Firefox are
common enough that a usable fallback is mandatory. Sub-features
(`position-visibility`, anchored container queries) are uneven
and are not load-bearing here. Old syntax from 2023–24
tutorials — `inset-area`, `position-try-options`, `@try`,
`flip-x`/`flip-y` — is obsolete; code containing it fails
review on sight.

**When to use:** Tooltips, menus, popovers and combobox lists
that must escape clipping, follow a trigger, or flip near
viewport edges — where the alternative is JavaScript
measurement. Behaviour still comes from the primitive
(C3–C6): anchor positioning replaces the positioning math,
never the focus trap, roving tabindex, or Escape handling.

**When NOT to use:** A tooltip that lives inside a
`position: relative` row and never flips or escapes clipping.
Ordinary absolute positioning is cheaper and more compatible;
anchor positioning must earn its complexity.

**Contract**

- The positioned element is `position: absolute` or
  `position: fixed`. `position-anchor` does not make a static
  element float.
- `position-anchor` is always explicit. Browsers have differed
  on its initial value across versions; implicit anchoring is
  not a contract (the popover-invoker case included — explicit
  naming is clearer in reusable components).
- `position-area` for ordinary placement (`bottom span-right`
  and the 3×3 model); `anchor()` only for precise edge
  geometry. Logical keywords (`block-end`, `inline-start`)
  wherever direction matters — RTL survives them.
- **Ordered fallbacks, always.** Minimum useful list for a
  corner-capable tooltip/menu:
  `position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline;`
  The combined flip is essential: without it, a corner element
  may fit nowhere and return to the overflowing primary
  position. `@position-try` only when a flip is insufficient,
  list kept short and ordered — first fit wins, none fitting
  returns to primary.
- **Cap size independently of flipping:**
  `max-inline-size: min(22rem, calc(100vw - 2rem))` for
  tooltips and small menus, component-specific caps for larger
  panels. Flipping cannot rescue an element wider than the
  viewport.
- `anchor-size(width)` for trigger-matched widths (a dropdown
  at least as wide as its button) instead of JS measurement.
- `anchor()` takes a fallback value wherever the anchor may
  not exist; a missing anchor otherwise invalidates the
  declaration and strands the element unpositioned.
- **DOM order:** the anchor is laid out before the positioned
  element; a `display: none` anchor does not count.
- **Repeated instances scope their names.** In lists and
  tables, identical anchor names bind to the wrong trigger:
  unique name per instance, or `anchor-scope` on the component
  root. A reusable component never assumes one instance per
  page.
- **Feature-test the whole core, not one property:**
  `@supports (anchor-name: --a) and (position-area: bottom) and (position-try-fallbacks: flip-block)`.
  Chrome 125–127 shipped anchor positioning before all current
  property names existed; testing `anchor-name` alone passes
  browsers that then ignore the placement.
- **The fallback is real.** Outside the `@supports` block:
  relative/absolute placement for simple tooltips, a centred
  popover/menu presentation for complex overlays.
  "Unpositioned at page origin" is not a fallback.
- **Scroll containers are tested explicitly.** Fallback
  selection keys off containing-block/viewport overflow; a
  fixed tooltip can overflow the visible part of a scrolling
  list without flipping while it remains inside the viewport.
  Anchored overlays inside scrollable panels, drawers and
  tables are part of the render check, not an afterthought.
- `position-visibility: anchor-visible` is optional garnish;
  the overlay stays usable if the declaration is ignored.

**Bad vs Good**

```css
/* BAD — obsolete property names, implicit anchor, no fallbacks,
   no size cap, no @supports gate: in a corner it overflows, in
   an older browser it sits at the page origin. */
.tooltip { position: absolute; inset-area: top; }
```

```css
/* GOOD — explicit anchor, logical placement, ordered flips
   including the combined flip, capped size, triple gate, and a
   working absolute fallback outside it. */
.tooltip {
  position: absolute;
  inset-block-end: calc(100% + 8px);
  inset-inline-start: 50%;
  translate: -50% 0;
  max-inline-size: min(22rem, calc(100vw - 2rem));
}
@supports (anchor-name: --a) and (position-area: bottom)
  and (position-try-fallbacks: flip-block) {
  .tooltip {
    position-anchor: --tip-trigger;
    position-area: block-start;
    inset: auto;
    translate: none;
    position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline;
  }
}
```

---

## Component checklist (before handover)

1. Every interactive component composes a Radix primitive (or Base UI where
   noted) — a hand-rolled overlay fails verification (DECISIONS D9, check 3).
2. Variants are `cva` data with `defaultVariants`; no class string is pasted
   in more than one place; consumer `className` passes through `cn()`.
3. `asChild` is used for Radix polymorphism; `render` for Base UI; never
   both, never the wrong one, in one file.
4. Focus ring is `focus-visible:ring-2 ring-ring ring-offset-2` on every
   interactive element; `outline-none` never appears without it.
5. State is styled from the primitive's data attributes (`data-state`,
   `data-highlighted`, `data-disabled`, `data-side`) — never from mirrored
   React state.
6. Every form control has a visible label, `aria-describedby` and
   `aria-invalid` wiring; every dialog has a `Title`; every icon-only
   button has an `aria-label`. Form behaviour (validation timing,
   error summary, input discipline) follows `patterns/forms.md`.
7. Anchored overlays follow C11: explicit `position-anchor`, ordered
   flip fallbacks including the combined flip, capped size, triple
   `@supports` gate, and a working non-anchor fallback; no obsolete
   `inset-area` / `@try` syntax anywhere.
