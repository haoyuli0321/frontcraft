# frontcraft — Layout Patterns

> Reusable layout recipes distilled from real top-tier open-source projects.
> Each recipe names its source, gives exact grid/space/type numbers, and states
> when it is the wrong choice. All spacing is Tailwind v4 scale tokens
> (`--spacing: 0.25rem`, 4px base, 8px rhythm — research §3.2). All type is
> from the Tailwind default scale (research §3.1): at most 3 sizes per screen,
> at most 2 families. Breakpoints: `sm` 640, `md` 768, `lg` 1024, `xl` 1280,
> `2xl` 1536px. Contrast is computed, never asserted: 4.5:1 normal text,
> 3:1 large/non-text (WCAG 2.2, research §3.3).
>
> How to use: copy the Good form, change only the tokens that belong to your
> project. If a recipe does not cover the job, read `rules/design-tokens.md`
> before inventing a layout — do not invent one from scratch while a pattern
> exists (`AGENTS.md` §3).

---

## L1 — Editorial hero: asymmetric grid, one hero moment

**Source:** [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill)
(dealt compositions, one design system per build, one hero entrance per page)
and [shadcn/ui](https://github.com/shadcn-ui/ui) docs layout conventions.

**When to use:** A landing or marketing page whose job is one idea: product
name, one claim, one action. The hero is the only oversized moment on the
page; everything after it steps down to `text-base`/`text-lg`.

**When NOT to use:** Product UI (dashboard, settings, tables) — a hero grid
there is decoration that steals the first viewport from the work. Also never
use it when there are two competing claims; two hero moments means zero.

**Recipe**

| Token | Value |
|---|---|
| Container | `mx-auto max-w-7xl px-6 lg:px-8` (1280px cap, 24px/32px side padding) |
| Grid | `grid grid-cols-12 gap-6 lg:gap-8` |
| Copy column | `col-span-12 lg:col-span-7` |
| Visual column | `col-span-12 lg:col-span-5` (one image or product shot, `aspect-[4/3]`, `rounded-lg`) |
| Eyebrow | `text-sm font-medium tracking-wide text-muted-foreground` — one short line, never ALL-CAPS |
| Display type | `text-5xl md:text-6xl lg:text-7xl font-semibold tracking-tighter leading-none` (48/60/72px, `-0.03em`, line-height 1) |
| Standfirst | `mt-6 max-w-prose text-lg leading-7 text-muted-foreground` (18px/28px) |
| CTA row | `mt-8 flex items-center gap-3` — one primary Button + one text link, never two equal buttons |
| Vertical rhythm | Hero `py-16 lg:py-24` (64/96px); next section starts `pt-16` |
| Motion | One entrance only: `opacity 0→1, y 16→0`, 0.4s, stagger 0.06s — see `motion-recipes.md` M4 |

**Bad vs Good**

```tsx
// BAD — centred card-grid hero: two equal CTAs, three sizes of display type,
// a gradient wash, and the visual is a decorative blob, not the product.
<section className="bg-gradient-to-br from-purple-600 to-blue-500 py-20 text-center">
  <span className="text-xs uppercase tracking-widest">✨ NEW ✨</span>
  <h1 className="text-6xl font-black">The Future of Work</h1>
  <h2 className="mt-2 text-4xl font-bold">Now with AI superpowers</h2>
  <p className="mx-auto mt-4 max-w-md text-xl">Everything you need, all in one place.</p>
  <div className="mt-8 flex justify-center gap-4">
    <button className="rounded-full bg-white px-8 py-4 text-lg font-bold text-purple-700">Get started</button>
    <button className="rounded-full bg-white/20 px-8 py-4 text-lg font-bold text-white">Learn more</button>
  </div>
</section>

// GOOD — asymmetric 12-col grid, one display size, one claim, one primary CTA,
// the product shot is the visual.
<section className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-24">
  <div className="grid grid-cols-12 gap-6 lg:gap-8">
    <div className="col-span-12 lg:col-span-7">
      <p className="text-sm font-medium text-muted-foreground">Invoicing for freelancers</p>
      <h1 className="mt-4 text-5xl font-semibold tracking-tighter leading-none md:text-6xl lg:text-7xl">
        Send an invoice in 40 seconds.
      </h1>
      <p className="mt-6 max-w-prose text-lg leading-7 text-muted-foreground">
        One page, one rate, one button. No setup, no subscription, no
        accounting degree required.
      </p>
      <div className="mt-8 flex items-center gap-3">
        <Button size="lg">Create your first invoice</Button>
        <a href="/pricing" className="text-sm font-medium underline underline-offset-4">
          See pricing
        </a>
      </div>
    </div>
    <div className="col-span-12 lg:col-span-5">
      <img src="/invoice-hero.png" alt="A completed invoice ready to send"
        className="aspect-[4/3] w-full rounded-lg border object-cover" />
    </div>
  </div>
</section>
```

---

## L2 — Dashboard shell: sidebar + topbar + content

**Source:** [primer/react](https://github.com/primer/react) — the dense-product
reference: 14px product type, 1px borders as structure, almost nothing floats
(research §3.5).

**When to use:** Any authenticated product surface: console, admin, app
shell. Density is a feature here, not a failure to "let it breathe".

**When NOT to use:** Marketing pages (no sidebar, see L1), and pages whose
content is a single form or document (use L4 or L6 — a sidebar with one item
is chrome with nothing to navigate).

**Recipe**

| Token | Value |
|---|---|
| Shell | `grid h-screen grid-cols-[240px_1fr]` (`w-60` sidebar, 240px); below `lg`, sidebar becomes an overlay drawer, never a squeezed 120px rail |
| Sidebar | `border-r bg-muted/40`, nav sections `px-3 py-4`, section label `px-3 pb-2 text-xs font-medium text-muted-foreground`, nav item `flex h-9 items-center gap-2 rounded-md px-3 text-sm` (36px rows, 14px type) |
| Topbar | `flex h-14 items-center gap-4 border-b px-6` (56px); page title `text-base font-semibold`; actions right-aligned with `ml-auto` |
| Content | `overflow-y-auto p-6` (24px padding), inner max width `max-w-7xl` only when the page is a report; tables and forms use full width |
| Page header (inside content) | Title `text-xl font-semibold` (20px), description `mt-1 text-sm text-muted-foreground`, action row `mt-4` |
| Gaps | Section gaps `gap-6` (24px); card-internal gaps `gap-4` (16px); dense rows `gap-2` (8px) |
| Borders, not shadows | Cards: `rounded-lg border bg-card` — no shadow at rest. Shadow `shadow-lg` is reserved for overlays only (research §3.3) |
| Type | Product type `text-sm` (14px) everywhere; `text-base` (16px) only for the page title; `text-xs` (12px) only for metadata/timestamps |
| Colour | Blue reserved for links and primary actions; green/red/yellow reserved for status, never for brand wash (Primer rule, research §3.5) |

**Bad vs Good**

```tsx
// BAD — the "SaaS-card kit": a hero-sized heading inside a dashboard, every
// panel a floating shadowed card, 3 different type sizes, sidebar 320px wide.
<div className="flex">
  <aside className="w-80 bg-white p-8 shadow-xl">
    <h1 className="text-3xl font-black">Dashboard</h1>
    <nav className="mt-10 space-y-4 text-lg">
      <a href="/overview" className="block">Overview</a>
      <a href="/invoices" className="block">Invoices</a>
      <a href="/settings" className="block">Settings</a>
    </nav>
  </aside>
  <main className="flex-1 bg-slate-100 p-10">
    <h2 className="text-4xl font-bold">Welcome back! 👋</h2>
    <div className="mt-8 grid grid-cols-3 gap-8">
      <div className="rounded-2xl bg-white p-8 shadow-lg">
        <p className="text-lg font-bold">Revenue</p>
        <p className="mt-2 text-3xl">$12,480</p>
      </div>
      {/* every panel floats, nothing aligns to a border */}
    </div>
  </main>
</div>

// GOOD — 240px sidebar, 56px topbar, 14px type, 1px borders, no resting shadows.
<div className="grid h-screen grid-cols-[240px_1fr]">
  <aside className="border-r bg-muted/40">
    <nav className="px-3 py-4" aria-label="Primary">
      <p className="px-3 pb-2 text-xs font-medium text-muted-foreground">Workspace</p>
      <a href="/overview" aria-current="page"
        className="flex h-9 items-center gap-2 rounded-md bg-accent px-3 text-sm font-medium">
        Overview
      </a>
      <a href="/invoices" className="flex h-9 items-center gap-2 rounded-md px-3 text-sm">
        Invoices
      </a>
    </nav>
  </aside>
  <div className="flex min-w-0 flex-col">
    <header className="flex h-14 shrink-0 items-center gap-4 border-b px-6">
      <h1 className="text-base font-semibold">Overview</h1>
      <div className="ml-auto flex items-center gap-2">
        <Button size="sm">New invoice</Button>
      </div>
    </header>
    <main className="overflow-y-auto p-6">
      <section className="rounded-lg border bg-card p-4">
        <h2 className="text-sm font-medium">Revenue this month</h2>
        <p className="mt-2 text-2xl font-semibold tabular-nums">$12,480</p>
      </section>
    </main>
  </div>
</div>
```

---

## L3 — Data-table page: sticky header, filters row, pagination footer

**Source:** [primer/react](https://github.com/primer/react) — tables and
definition lists as first-class layout; motion is almost entirely state
change (research §3.5).

**When to use:** Any page whose job is scanning, sorting, filtering and
acting on rows: invoices, users, orders, logs.

**When NOT to use:** Fewer than ~8 rows with no filtering — that is a list,
not a table; use a definition list (L4) or simple rows. Never use a card grid
for tabular data: cards hide the columns that make scanning possible.

**Recipe**

| Token | Value |
|---|---|
| Page frame | Dashboard shell (L2); content `p-6`, table card `rounded-lg border bg-card` |
| Header block | Title `text-xl font-semibold`, description `text-sm text-muted-foreground`, `mb-4` |
| Filters row | `flex h-10 items-center gap-2 px-4 border-b` (40px): search input `h-9 w-64`, Select for status, one filter button; never more than 4 controls in the row |
| Table | `w-full text-sm`; header row `h-10 border-b text-xs font-medium text-muted-foreground` (12px labels, 40px); body rows `h-12 border-b last:border-0` (48px); cell padding `px-4`; row hover `hover:bg-muted/50` |
| Sticky header | `thead th { position: sticky; top: 0; background: var(--card); z-index: 10 }` — inside a scroll container `max-h-[calc(100vh-280px)] overflow-auto` so the header sticks while the page chrome stays put |
| Numeric columns | `text-right tabular-nums` — tabular figures are mandatory, proportional figures in a column are a scanning bug |
| Status column | Badge, status-only colour (see `components.md` C9); one status per row, never two badges in one cell |
| Row actions | Last column `w-10`, icon button (`h-8 w-8`) opening a DropdownMenu — never an inline row of 3 text buttons |
| Pagination footer | `flex h-12 items-center justify-between px-4 border-t text-sm text-muted-foreground` (48px): left "Showing 1–25 of 312", right prev/next buttons + page-size Select (`h-8`) |
| Empty state | See L7 — the empty table is a layout, not a missing table |

**Bad vs Good**

```tsx
// BAD — cards pretending to be a table: no columns to scan, amounts in
// proportional figures, status as coloured text, no pagination.
<div className="grid grid-cols-3 gap-6">
  {invoices.map((inv) => (
    <div key={inv.id} className="rounded-2xl bg-white p-6 shadow-lg">
      <p className="text-lg font-bold">{inv.customer}</p>
      <p className="text-green-600">Paid</p>
      <p className="text-2xl">${inv.amount}</p>
      <button className="mt-4 rounded-full bg-blue-600 px-4 py-2 text-white">View</button>
    </div>
  ))}
</div>

// GOOD — sticky header, filters row, tabular numbers, badge status,
// pagination footer. Full table markup in components.md C10.
<div className="rounded-lg border bg-card">
  <div className="flex h-10 items-center gap-2 border-b px-4">
    <Input placeholder="Search invoices…" className="h-9 w-64" />
    <Select>
      <SelectTrigger className="h-9 w-40"><SelectValue placeholder="All statuses" /></SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All statuses</SelectItem>
        <SelectItem value="paid">Paid</SelectItem>
        <SelectItem value="overdue">Overdue</SelectItem>
      </SelectContent>
    </Select>
    <span className="ml-auto text-sm text-muted-foreground">312 invoices</span>
  </div>
  <div className="max-h-[calc(100vh-280px)] overflow-auto">
    <table className="w-full text-sm">
      <thead>
        <tr className="h-10 border-b text-left text-xs font-medium text-muted-foreground">
          <th className="sticky top-0 z-10 bg-card px-4">Invoice</th>
          <th className="sticky top-0 z-10 bg-card px-4">Customer</th>
          <th className="sticky top-0 z-10 bg-card px-4 text-right">Amount</th>
          <th className="sticky top-0 z-10 bg-card px-4">Status</th>
          <th className="sticky top-0 z-10 w-10 bg-card px-4"><span className="sr-only">Actions</span></th>
        </tr>
      </thead>
      <tbody>
        <tr className="h-12 border-b last:border-0 hover:bg-muted/50">
          <td className="px-4 font-medium tabular-nums">INV-2041</td>
          <td className="px-4">Acme Corp</td>
          <td className="px-4 text-right tabular-nums">$1,240.00</td>
          <td className="px-4"><Badge variant="success">Paid</Badge></td>
          <td className="px-4"><RowMenu /></td>
        </tr>
      </tbody>
    </table>
  </div>
  <div className="flex h-12 items-center justify-between border-t px-4 text-sm text-muted-foreground">
    <p>Showing 1–25 of 312</p>
    <div className="flex items-center gap-2">
      <Button variant="outline" size="sm" disabled>Previous</Button>
      <Button variant="outline" size="sm">Next</Button>
    </div>
  </div>
</div>
```

---

## L4 — Settings page: sectioned definition lists

**Source:** [primer/react](https://github.com/primer/react) — definition lists
as first-class layout; GitHub's own settings pages are the reference
implementation (research §3.5).

**When to use:** Any page that edits configuration: profile, billing, team,
notifications, API keys. The user reads a label, reads the current value,
edits it — that is a definition list, not a card.

**When NOT to use:** Do not use the card-grid layout for settings. A grid of
identical cards hides which setting is which, breaks the label/value scan
line, and forces every setting into the same box regardless of its control.
Also do not use it for a single setting — one section with one row is a form
page, not a settings page.

**Recipe**

| Token | Value |
|---|---|
| Page frame | Dashboard shell (L2); content column `max-w-3xl` (768px) — settings are read, not scanned, so the measure stays narrow |
| Section | `border-b py-6 first:pt-0 last:border-b-0`; section title `text-base font-semibold`, description `mt-1 text-sm text-muted-foreground`, `mb-4` |
| Definition list | `<dl>`; each row `grid grid-cols-[240px_1fr] gap-4 border-t py-4 first:border-t-0 first:pt-0` — label column fixed 240px, control column flexible; below `md`, stack to one column (`grid-cols-1 gap-1`) |
| Label (`<dt>`) | `text-sm font-medium`; hint text under it `mt-1 text-sm text-muted-foreground` |
| Value/control (`<dd>`) | The control itself (Input `h-10`, Select, Switch) + a save affordance; never a second nested card |
| Save pattern | One `Save changes` button per section, `mt-4`, aligned to the control column — not one global save at the page bottom and not a save button per row |
| Destructive section | Last section, `border border-destructive/30 rounded-lg p-4` with title `text-destructive`; the only bordered box on the page, which is exactly why it reads as dangerous |
| Type | Labels `text-sm font-medium` (14px/500); values `text-sm`; section titles `text-base font-semibold` (16px/600) |
| Spacing | Rows `py-4` (16px); sections `py-6` (24px); page `p-6` |

**Bad vs Good**

```tsx
// BAD — card-grid settings: every setting in an identical shadowed card,
// label and control stacked with no scan line, three save buttons.
<div className="grid grid-cols-2 gap-6 p-6">
  <div className="rounded-2xl bg-white p-6 shadow-lg">
    <h3 className="text-lg font-bold">Display name</h3>
    <input className="mt-4 w-full rounded-lg border p-3" defaultValue="Ada" />
    <button className="mt-4 rounded-full bg-blue-600 px-4 py-2 text-white">Save</button>
  </div>
  <div className="rounded-2xl bg-white p-6 shadow-lg">
    <h3 className="text-lg font-bold">Email</h3>
    <input className="mt-4 w-full rounded-lg border p-3" defaultValue="ada@example.com" />
    <button className="mt-4 rounded-full bg-blue-600 px-4 py-2 text-white">Save</button>
  </div>
  {/* plus six more identical cards, one per setting */}
</div>

// GOOD — sectioned definition list: fixed 240px label column, one save per section.
<main className="max-w-3xl p-6">
  <section className="border-b py-6 first:pt-0">
    <h2 className="text-base font-semibold">Profile</h2>
    <p className="mt-1 text-sm text-muted-foreground">How your name appears to your team.</p>
    <dl className="mt-4">
      <div className="grid grid-cols-[240px_1fr] gap-4 border-t py-4 first:border-t-0 first:pt-0">
        <dt className="text-sm font-medium">
          Display name
          <p className="mt-1 font-normal text-muted-foreground">Shown on invoices and receipts.</p>
        </dt>
        <dd><Input defaultValue="Ada Lovelace" /></dd>
      </div>
      <div className="grid grid-cols-[240px_1fr] gap-4 border-t py-4">
        <dt className="text-sm font-medium">Email</dt>
        <dd><Input type="email" defaultValue="ada@example.com" /></dd>
      </div>
    </dl>
    <div className="mt-4 flex justify-end"><Button>Save changes</Button></div>
  </section>
</main>
```

---

## L5 — Pricing: comparison table, not 3 identical cards

**Source:** [shadcn/ui](https://github.com/shadcn-ui/ui) — semantic token
pairs and the `Table` primitive composition; comparison-table structure
follows the Primer table discipline (research §3.5): columns you can scan.

**When to use:** Any page where the buyer must compare plans feature by
feature. The comparison *is* the content — hiding it inside three cards
forces the buyer to hold the differences in memory.

**When NOT to use:** A single plan, or a page whose only job is "buy now"
(one plan = one price block, not a table with one column). Also never use
three identical cards with a "Most popular" badge as the whole page: identical
cards with different prices and no visible feature comparison are the
card-grid failure applied to money.

**Recipe**

| Token | Value |
|---|---|
| Page frame | Marketing container `mx-auto max-w-5xl px-6 py-16` (1024px cap); header centred only here — title `text-3xl font-semibold tracking-tight` (30px), standfirst `mt-3 text-lg text-muted-foreground` |
| Billing toggle | Centred `mt-6`, a Tabs control (see `components.md` C7): Monthly / Annual (−20%), `h-9` |
| Table | `w-full text-sm mt-10`; first column (feature) `text-left font-normal text-muted-foreground w-[40%]`; plan columns `text-center w-[20%]` each; header row: plan name `text-base font-semibold`, price `mt-1 text-3xl font-semibold tabular-nums` (30px), price note `text-xs text-muted-foreground` |
| Feature rows | `h-11 border-t` (44px); a check is a real check icon (`h-4 w-4 text-primary`, with `sr-only` "Included"), a missing feature is an em-dash `—` in `text-muted-foreground`, never a red ✗ — absence is not an error |
| Featured plan column | `bg-muted/40` background on that column's cells only (both header and body), plus a `rounded-t-lg` top edge — the highlight is a column, not a raised card |
| CTA row | Last row, `border-t`, one Button per plan column: featured plan `variant="default"`, others `variant="outline"`; `h-10 w-full` |
| Footnote | `mt-6 text-center text-sm text-muted-foreground`: "Prices exclude tax. Cancel anytime." — one line, no fine-print block |
| Mobile | Below `md`, the table becomes a stacked list: each plan is a section with its own feature list; do not shrink the table to 320px and scroll it sideways as the primary experience |

**Bad vs Good**

```tsx
// BAD — three identical cards: the buyer must compare prices by eye and
// cannot see which plan has which feature. The middle card is "popular"
// because it is bigger, not because it is better.
<div className="grid grid-cols-3 gap-8">
  {["Starter $9", "Pro $29", "Team $79"].map((p) => (
    <div key={p} className="rounded-2xl bg-white p-8 shadow-xl">
      <h3 className="text-2xl font-bold">{p}</h3>
      <ul className="mt-6 space-y-3 text-lg">
        <li>25 invoices per month</li>
        <li>Basic templates</li>
        <li>Email support</li>
      </ul>
      <button className="mt-8 w-full rounded-full bg-blue-600 py-3 text-white">Choose</button>
    </div>
  ))}
</div>

// GOOD — comparison table: features down the left, plans across the top,
// one highlighted column, checks are icons, absence is an em-dash.
<table className="mt-10 w-full text-sm">
  <thead>
    <tr className="border-b">
      <th className="w-[40%] pb-4 text-left font-normal text-muted-foreground">Compare plans</th>
      <th className="w-[20%] pb-4 text-center">
        <p className="text-base font-semibold">Starter</p>
        <p className="mt-1 text-3xl font-semibold tabular-nums">$9</p>
        <p className="text-xs font-normal text-muted-foreground">per month</p>
      </th>
      <th className="w-[20%] bg-muted/40 pb-4 text-center">
        <p className="text-base font-semibold">Pro</p>
        <p className="mt-1 text-3xl font-semibold tabular-nums">$29</p>
        <p className="text-xs font-normal text-muted-foreground">per month</p>
      </th>
      <th className="w-[20%] pb-4 text-center">
        <p className="text-base font-semibold">Team</p>
        <p className="mt-1 text-3xl font-semibold tabular-nums">$79</p>
        <p className="text-xs font-normal text-muted-foreground">per month</p>
      </th>
    </tr>
  </thead>
  <tbody>
    <tr className="h-11 border-t">
      <td className="text-muted-foreground">Invoices per month</td>
      <td className="text-center tabular-nums">25</td>
      <td className="bg-muted/40 text-center tabular-nums">Unlimited</td>
      <td className="text-center tabular-nums">Unlimited</td>
    </tr>
    <tr className="h-11 border-t">
      <td className="text-muted-foreground">Custom branding</td>
      <td className="text-center text-muted-foreground">—</td>
      <td className="bg-muted/40 text-center"><Check className="mx-auto h-4 w-4" /><span className="sr-only">Included</span></td>
      <td className="text-center"><Check className="mx-auto h-4 w-4" /><span className="sr-only">Included</span></td>
    </tr>
    <tr className="h-11 border-t">
      <td />
      <td className="pt-4"><Button variant="outline" className="h-10 w-full">Choose Starter</Button></td>
      <td className="bg-muted/40 pt-4"><Button className="h-10 w-full">Choose Pro</Button></td>
      <td className="pt-4"><Button variant="outline" className="h-10 w-full">Choose Team</Button></td>
    </tr>
  </tbody>
</table>
```

---

## L6 — Docs / content page: prose measure 45–75ch, side nav

**Source:** [shadcn/ui](https://github.com/shadcn-ui/ui) documentation site
layout (sidebar + prose content, `max-w-prose` measure) and the type rules in
research §3.1 (body line-length 45–75 characters; `max-w-prose` = 65ch).

**When to use:** Documentation, guides, changelogs, long-form content —
any page read top to bottom.

**When NOT to use:** Product UI (use L2/L3/L4), and marketing pages (use
L1 — a docs grid on a landing page reads as a manual, not a pitch).

**Recipe**

| Token | Value |
|---|---|
| Shell | `mx-auto max-w-7xl px-6 lg:px-8`; inner grid `lg:grid lg:grid-cols-[240px_1fr] lg:gap-10` |
| Side nav | `hidden lg:block`, `sticky top-16 self-start`, width 240px (`w-60`); section label `px-3 pb-2 text-xs font-medium text-muted-foreground`; link `block rounded-md px-3 py-1.5 text-sm` (28px rows); active link `bg-accent font-medium text-foreground`, others `text-muted-foreground hover:text-foreground`; nav scrolls independently (`max-h-[calc(100vh-4rem)] overflow-y-auto`) |
| Content column | `min-w-0 max-w-3xl py-8 lg:py-10` — 768px cap so the measure never exceeds the prose rule |
| Prose measure | Body `max-w-prose` (65ch); `text-base leading-7` (16px/28px); paragraphs `mt-4` apart; never set a width in px on a paragraph |
| Headings | Page title `text-3xl font-semibold tracking-tight` (30px); `h2` `mt-10 border-b pb-2 text-2xl font-semibold tracking-tight` (24px, with a 1px rule under it); `h3` `mt-8 text-xl font-semibold` (20px); `h4` `mt-6 text-base font-semibold` (16px) |
| Code | Inline code `rounded bg-muted px-1.5 py-0.5 font-mono text-sm`; blocks `rounded-lg border bg-muted/40 p-4 font-mono text-sm leading-6 overflow-x-auto` |
| On-this-page | Optional right rail `hidden xl:block w-52` with `text-xs` anchor links — only when the page has 4+ `h2` sections |
| Prev/next footer | `mt-12 flex justify-between border-t pt-6`: previous link left, next link right, both `text-sm font-medium` with a `text-xs text-muted-foreground` label above the title |

**Bad vs Good**

```tsx
// BAD — full-width prose at 1440px: ~140 characters per line, no side nav,
// headings at four different sizes, code blocks with no border.
<main className="p-10">
  <h1 className="text-5xl font-black">Getting started</h1>
  <p className="mt-6 text-lg leading-8">
    Install the package, import the components, and ship your first page
    today. The whole library is unstyled primitives, so you own the CSS and
    the design system stays yours from the first line of code to the last.
  </p>
  <pre className="mt-6 bg-slate-900 p-6 text-white">npm install acme</pre>
</main>

// GOOD — 240px sticky nav, 65ch prose, stepped heading sizes, bordered code.
<div className="mx-auto max-w-7xl px-6 lg:px-8">
  <div className="lg:grid lg:grid-cols-[240px_1fr] lg:gap-10">
    <aside className="sticky top-16 hidden max-h-[calc(100vh-4rem)] self-start overflow-y-auto py-8 lg:block">
      <nav aria-label="Documentation">
        <p className="px-3 pb-2 text-xs font-medium text-muted-foreground">Getting started</p>
        <a href="#install" aria-current="page" className="block rounded-md bg-accent px-3 py-1.5 text-sm font-medium">Installation</a>
        <a href="#usage" className="block rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground">Usage</a>
      </nav>
    </aside>
    <main className="min-w-0 max-w-3xl py-8 lg:py-10">
      <h1 className="text-3xl font-semibold tracking-tight">Installation</h1>
      <p className="mt-4 max-w-prose text-base leading-7">
        Install the package and import the components. The whole library is
        unstyled primitives — you own the CSS.
      </p>
      <h2 className="mt-10 border-b pb-2 text-2xl font-semibold tracking-tight">Prerequisites</h2>
      <p className="mt-4 max-w-prose text-base leading-7">Node 18 or later.</p>
      <pre className="mt-4 overflow-x-auto rounded-lg border bg-muted/40 p-4 font-mono text-sm leading-6"><code>npm install acme</code></pre>
    </main>
  </div>
</div>
```

---

## L7 — Empty / error / loading states as layout, not afterthoughts

**Source:** [primer/react](https://github.com/primer/react) (`EmptyState`
component discipline) and [shadcn/ui](https://github.com/shadcn-ui/ui)
skeleton conventions — a state is a first-class screen with the same grid as
the content it replaces.

**When to use:** Every list, table, search result and detail view has four
states — loading, empty, error, populated — and each is designed as a layout
with the same container, padding and measure as the populated state.

**When NOT to use:** Never as a bare `div` with centred grey text and no
action, and never as a full-page spinner that replaces the shell: the shell
(sidebar, topbar) stays, the content area changes state. A loading state that
removes the navigation is a layout bug, not a loading state.

**Recipe**

| Token | Value |
|---|---|
| Container | Same as the populated content: `p-6` inside the dashboard shell (L2) or `mx-auto max-w-7xl px-6` on marketing pages; the state never changes the page grid |
| Empty state | `flex min-h-[320px] flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-6 py-12 text-center`; icon `h-10 w-10 text-muted-foreground` (40px, muted, never coloured); title `text-base font-semibold`; description `max-w-sm text-sm text-muted-foreground` (384px cap); one primary action Button `mt-2` |
| Error state | Same frame as empty, but title names the failure (`text-base font-semibold`), description states what happened and what to do next, action is `Retry` (primary) + a secondary link to support; status colour red appears exactly once — in the icon or the title, never both |
| Loading state | Skeleton that mirrors the real layout: same rows, same heights — table rows `h-12`, title `h-6 w-48`, lines `h-4 w-full`; skeleton blocks `animate-pulse rounded-md bg-muted`; no spinner in the middle of an otherwise empty page |
| Search with no results | Title quotes the query: `No results for "acme"`; description offers one concrete next step ("Try a different spelling, or clear the filters"); action is `Clear filters`, not a generic button |
| Measure | Descriptions capped `max-w-sm` (384px); never full-width grey text |
| Motion | None on state transitions except a 0.2s opacity fade (see `motion-recipes.md` M2) — a state change is not an entrance |

**Bad vs Good**

```tsx
// BAD — the afterthought: grey text in a bare div, no action, no measure,
// and a full-page spinner that kills the shell.
{loading ? (
  <div className="flex h-screen items-center justify-center">
    <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-600" />
  </div>
) : invoices.length === 0 ? (
  <p className="p-10 text-center text-gray-400">No invoices yet.</p>
) : (
  <Table />
)}

// GOOD — shell stays, state fills the same content area, one action,
// skeleton mirrors the table it replaces.
{loading ? (
  <div className="space-y-2 rounded-lg border p-4" aria-label="Loading invoices">
    <div className="h-10 w-64 animate-pulse rounded-md bg-muted" />
    {Array.from({ length: 5 }).map((_, i) => (
      <div key={i} className="h-12 animate-pulse rounded-md bg-muted" />
    ))}
  </div>
) : invoices.length === 0 ? (
  <div className="flex min-h-[320px] flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-6 py-12 text-center">
    <Inbox className="h-10 w-10 text-muted-foreground" aria-hidden="true" />
    <h2 className="text-base font-semibold">No invoices yet</h2>
    <p className="max-w-sm text-sm text-muted-foreground">
      Invoices you create will appear here. Create your first one to get started.
    </p>
    <Button className="mt-2">Create invoice</Button>
  </div>
) : error ? (
  <div className="flex min-h-[320px] flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-6 py-12 text-center" role="alert">
    <CircleAlert className="h-10 w-10 text-destructive" aria-hidden="true" />
    <h2 className="text-base font-semibold">Invoices could not be loaded</h2>
    <p className="max-w-sm text-sm text-muted-foreground">
      The server returned an error. Your data is safe — try again in a moment.
    </p>
    <Button className="mt-2" onClick={retry}>Retry</Button>
  </div>
) : (
  <Table />
)}
```

---

## L8 — Footer as sitemap

**Source:** [shadcn/ui](https://github.com/shadcn-ui/ui) site footer and
[Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) (equal
left/right edges, one design system per build).

**When to use:** Every marketing or docs page. The footer is the sitemap:
the four or five column groups a lost visitor scans when the nav has failed
them.

**When NOT to use:** Product UI (L2) — an app shell has no footer; the
sidebar is the navigation. Also never use it as a second hero: no newsletter
form the size of a section, no oversized logo, no gradient.

**Recipe**

| Token | Value |
|---|---|
| Frame | `border-t bg-muted/40`; inner `mx-auto max-w-7xl px-6 py-12 lg:px-8` (48px vertical) |
| Grid | `grid grid-cols-2 gap-8 md:grid-cols-4 lg:grid-cols-5` — first column (brand) spans 2 on `lg` (`lg:col-span-2`), the rest are link columns |
| Brand column | Logo/wordmark `text-base font-semibold`; one-sentence description `mt-3 max-w-xs text-sm text-muted-foreground` (320px cap); nothing else |
| Link columns | Heading `text-sm font-medium` (14px/500, never ALL-CAPS); links `mt-3 space-y-2`, each `block text-sm text-muted-foreground hover:text-foreground` (14px, 28px rows) |
| Bottom bar | `mt-12 flex flex-col gap-2 border-t pt-6 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between`: left "© 2026 Acme Inc."; right a row of 2–3 legal links (`gap-6`) |
| Columns | 4–5 groups maximum, 4–7 links each; a column with 12 links is a dump, not a sitemap |
| Type | Headings 14px/500; links 14px; bottom bar 14px — the footer has exactly one type size |

**Bad vs Good**

```tsx
// BAD — footer as second hero: giant newsletter block, centred everything,
// 3 columns of 12 links, social icons as emoji.
<footer className="bg-gradient-to-r from-purple-600 to-blue-600 px-6 py-24 text-center text-white">
  <h2 className="text-4xl font-black">Join 50,000 subscribers! 🚀</h2>
  <input className="mt-6 rounded-full px-6 py-4 text-lg" placeholder="Your email" />
  <div className="mt-16 grid grid-cols-3 gap-8 text-left">
    <nav aria-label="Product"><h3 className="font-semibold">Product</h3></nav>
    <nav aria-label="Resources"><h3 className="font-semibold">Resources</h3></nav>
    <nav aria-label="Company"><h3 className="font-semibold">Company</h3></nav>
  </div>
</footer>

// GOOD — sitemap footer: brand column + 4 link columns, 14px throughout,
// bottom bar with copyright and legal links.
<footer className="border-t bg-muted/40">
  <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
    <div className="grid grid-cols-2 gap-8 md:grid-cols-4 lg:grid-cols-5">
      <div className="col-span-2 lg:col-span-2">
        <p className="text-base font-semibold">Acme</p>
        <p className="mt-3 max-w-xs text-sm text-muted-foreground">
          Invoicing for freelancers. One page, one rate, one button.
        </p>
      </div>
      <nav aria-label="Product">
        <h3 className="text-sm font-medium">Product</h3>
        <ul className="mt-3 space-y-2">
          <li><a href="/pricing" className="text-sm text-muted-foreground hover:text-foreground">Pricing</a></li>
          <li><a href="/changelog" className="text-sm text-muted-foreground hover:text-foreground">Changelog</a></li>
        </ul>
      </nav>
      <nav aria-label="Resources">
        <h3 className="text-sm font-medium">Resources</h3>
        <ul className="mt-3 space-y-2">
          <li><a href="/docs" className="text-sm text-muted-foreground hover:text-foreground">Documentation</a></li>
          <li><a href="/guides" className="text-sm text-muted-foreground hover:text-foreground">Guides</a></li>
        </ul>
      </nav>
      <nav aria-label="Company">
        <h3 className="text-sm font-medium">Company</h3>
        <ul className="mt-3 space-y-2">
          <li><a href="/about" className="text-sm text-muted-foreground hover:text-foreground">About</a></li>
          <li><a href="/contact" className="text-sm text-muted-foreground hover:text-foreground">Contact</a></li>
        </ul>
      </nav>
    </div>
    <div className="mt-12 flex flex-col gap-2 border-t pt-6 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
      <p>© 2026 Acme Inc.</p>
      <div className="flex gap-6">
        <a href="/privacy" className="hover:text-foreground">Privacy</a>
        <a href="/terms" className="hover:text-foreground">Terms</a>
      </div>
    </div>
  </div>
</footer>
```

---

## L9 — Strict mode: one section per screen (landing pages, opt-in)

**When to use:** a landing page whose brief asks for the strict
one-section-per-screen look. This is an opt-in mode, not the default:
frontcraft sections are content-height by default, and this mode never
overrides that on a page that did not ask for it.

**Recipe**

| Token | Value |
|---|---|
| Section box | Every section is exactly 1 or 2 screens: height `calc(var(--h, 1) * 100svh)`, `--h` is 1 or 2. Never a third screen, never a height set by script, never `min-height` alone. |
| Content window (1440 by 900) | Content height 495–708 px = 1 screen; 1320–1608 px = 2 screens; 708–1320 px has no legal height: cut to 708, split into two sections (each 495 px or more with its own h2), or use a two-group section (each group at most 708 px, the second group with no h2). Under 360 px: merge into the section above, or add the picture it lacks. |
| Content window (390) | One screen holds 464–700 px minus the phone bar; two hold 1268–1544 px minus the bar; between, use a phone two-group section or cut the phone copy. |
| Tablet (768 by 1024) | Content up to 832 px = 1 screen; 832–1130 px: cut to one screen; 1130–1856 px: two screens there. |
| Fill | Content fill 0.55 or more; the gap to the next content is then at least 2 times padding (192 px; 144 px plus the bar on a phone). A short block is merged or given its picture, never centred alone in an empty screen. No strip sections. |
| Alignment | The one h2 is the first content, top-aligned (120 px under the section top, 96 px on a phone). Never centre content vertically; never a second h2. |
| Close and footer | Close and footer are one section (`footer.closing`, one screen): exactly two children, row 1 the close and row 2 the links and the legal row. No separate closing band. |
| Hero | Exactly the first screen (100 svh), content ends by y 836 at 1440 by 900. |
| Separation | By a full-width ground change or space only: no rules, shadows, or inner hairlines between or inside sections. |

**Grid (strict mode numbers, 1440):** wrap width `min(100% - 2 * gut,
1280 px)` (place: 1200 px); 12 columns, 24 px gutter; column starts
80, 189, 297, 406, 515, 623, 732, 841, 949, 1058, 1167, 1275; spans
3 = 302, 4 = 410, 5 = 519, 6 = 628, 7 = 737. Split line k = 5, 6, or 7
(x 623, 732, or 841); pick one split pair before building and use it on
every split. Pictures 628, 410, or 302 px wide, one ratio per row (4:5,
4:3, 3:2, 1:1); no photograph taller than 708 px outside the hero.
Every block starts on the left line or a column start; every block that
ends on the right ends on a column end.

**Type (strict mode numbers, 1440/390):** h1 72/38, h2 48/30, h3 and
quotes 28/24, lead and card titles 20/18, body 16, small 14, labels
13/500, stat 38/28. Each level at least 1.3 times the next from 1024 px
(1.2 times below); nothing under 13 px; lines at most 62 characters.
Weights 400/500 only, 600 for the nav mark initial tile only; never 700
or 800. At most 4 font files. Never Inter, Roboto, Open Sans, Lato,
Montserrat, Poppins, Space Grotesk, Plus Jakarta Sans, or the system
look.

**When NOT to use:** any page with a table, a form, a console, or
content whose height the brief cannot cut; any page where the strict
heights would force copy to be cut to fit the screen instead of the
screen fitting the copy. A section that cannot reach 495 px of real
content is a merged block, not a strict-mode section.

---

## RTL and logical properties

**When to use:** any page that must mirror for a right-to-left language
(Arabic, Hebrew, Persian, Urdu), and any component that will be reused
in such a page. Write direction-dependent layout as leading and
trailing from the start; retrofitting physical left and right is the
failure this section prevents.

**Recipe**

| Physical (do not use) | Logical (use) |
|---|---|
| `margin-left` | `margin-inline-start` |
| `padding-right` | `padding-inline-end` |
| `left: 0` | `inset-inline-start: 0` |
| `text-align: left` | `text-align: start` |
| `border-right` | `border-inline-end` |
| `float: left` | `float: inline-start` |
| `border-top-left-radius` | `border-start-start-radius` |

In Tailwind: `ms-4 pe-6 text-start`, never `ml-4 pr-6 text-left`.
Reserve physical left and right for physical geometry such as
safe-area insets. Flex rows and grid columns follow the inline
direction, so they mirror under `dir="rtl"` on their own; physical
values inside them do not mirror, and neither do `translateX`,
`background-position`, or anything hand-positioned with `left` and
`right` — those need a `[dir="rtl"]` override. Where arrangement
encodes progression (star ratings, step indicators, progress bars),
the sequence mirrors in RTL: stars fill from the leading edge, which is
the right in RTL. Digit order inside numbers never reverses.

**RTL levels.** Tag each pattern and preset with one level, using the
Pro Max meanings: `full` (direction-agnostic: the layout survives
mirroring unchanged); `partial` (mirrors cleanly, but individual
components and motion need adjustment); `caveats` (the style encodes
reading direction: kinetic typography, left-to-right timelines,
code/terminal surfaces, maps and seat ordering). A page that must ship
in RTL takes `full` patterns only, unless the `partial` adjustments are
named in the plan.

**Adaptivity numbers taken from the same source:** group spacing is at
least 2 times the spacing within a group (8 px inside means 16 px or
more between groups); borderless controls leave 24 px between visible
glyphs, bordered or filled controls 12 px between each other; hidden
content needs a visible cue (the next item peeking 16–32 px past the
scroll edge, or a disclosure control); full-width buttons in a content
layout are inset about 16 px inline on mobile; `scroll-padding-block-start`
is set to the sticky header's height so anchored targets never land
under it; `minmax(0, 1fr)` on grid tracks and `min-width: 0` on flex
children that hold long text; `width: 100%`, never `100vw` (it includes
the scrollbar); full-height mobile panes use `100dvh`, never `100vh`;
breakpoints come from the content, not device presets, and container
queries are preferred for component-level adaptation; translated strings
grow, so size text containers with `max-width` and `min-height`, never a
fixed width or height, and test with pseudo-localisation and one
long-string locale such as German.

---

## Layout checklist (before handover)

1. Every padding, margin, gap and size is a scale token (`--spacing` × N);
   arbitrary values ≤ 3 per page, each with a justifying comment (research §3.2).
2. At most 3 type sizes on the screen; display type uses `tracking-tighter`
   only at 28px and above.
3. Prose measures 45–75ch; product type is 14px; tables use `tabular-nums`.
4. Borders structure dense pages; shadows appear only on overlays.
5. Empty, error and loading states exist for every list and table — designed,
   not improvised.
6. Screenshot the layout at 1440 / 1024 / 768 / 390px; the `lg` collapse
   points (sidebar → drawer, table → stacked list) are verified, not assumed.
7. Strict mode (L9) is opt-in only: a page that did not ask for it keeps
   content-height sections. RTL pages use logical properties only
   (`ms-`, `pe-`, `text-start`) and take `full` patterns unless the
   `partial` adjustments are named in the plan.
