---
name: saas-dashboard
description: Use when building a high-density SaaS dashboard, console, settings page, or admin screen — Primer-density layout with 14px product type, 1px borders as structure, tables and forms as first-class layout.
---

# SaaS Dashboard

Build a high-density product console: a dashboard, settings page, admin
screen, or data table. Density is a feature here, not a failure to "let
it breathe". The reference system is GitHub Primer: 14 px product type,
weight 400 → 600 as the hierarchy mechanism, 1 px borders as structure,
blue reserved for links and primary actions, green/red/yellow reserved
for status, tables and definition lists as first-class layout.

## Scenario

A person who uses this product daily opens the page to find one fact,
change one setting, or act on one row — and does it without hunting.
The page is dense on purpose: more information per viewport, less
decoration, zero hero effects. If the brief describes a marketing page,
a hero, or a conversion funnel, stop and load `landing-page` instead.

## Inputs — know these before step 1

1. **The user's job.** One sentence: what the person does on this page
   (e.g. "review failed payments and retry them"). Every section must
   serve that job; a section that does not is deleted.
2. **Data model.** The entities shown (users, invoices, runs, settings)
   and their fields. Real field names, not invented ones. If the brief
   gives no data, define exactly 5–8 fields per entity and record them
   in the plan — never invent rows of fake data to fill a table.
3. **States.** For every table and form: what loading, empty, error and
   success look like. These are real states with real UI, not blank
   space.
4. **Actions.** The 1–3 actions per row or per section the user actually
   takes (retry, edit, delete, export). Each action has a destination
   or a handler; a button with no handler is a failed check.
5. **Token file.** Core token discipline is in `rules/core.md`; read
   `rules/design-tokens.md` §8 (starter) when setting up tokens, and
   the project's `tokens.css` / `components.json` if one exists,
   before writing any markup. Detect the Tailwind major version first: v3 = space-separated
   HSL + `hsl(var(--…))`; v4 = OKLCH + `@theme inline`. The two never
   mix.
6. **Colour system.** One system only: Radix Colors 12-step roles or
   shadcn semantic pairs. Record the choice in the token file. Status
   colours come from the system (green = success, red = error,
   yellow = warning); no other colour carries meaning.

## Token requirements

- **Type:** base 14 px (`text-sm`), line-height 20 px. Hierarchy from
  weight and colour, not size: body 400, section titles 600, page
  title 20 px / 600 maximum. At most 3 type sizes on one screen
  (12 / 14 / 20 px). One family (system sans) plus one mono for
  code/data. 700 weight does not appear on a dashboard.
- **Spacing:** 4 px base, 8 px rhythm, tight: row padding 8 px
  (`py-2`), cell padding 8–12 px (`px-2` / `px-3`), section gaps
  24 px, page padding 16 px (`p-4`) on desktop, 12 px on mobile.
- **Borders as structure:** 1 px borders (`border`, step 6 / `border`
  token) separate every region. Shadows are for overlays only
  (dialogs, menus, toasts) — a card with a soft shadow and no border
  is a different design system. No nested cards.
- **Colour discipline:** blue is for links and primary actions only.
  Green, red and yellow are for status only — never for brand wash,
  decoration, or a second accent. Grey is the default; colour that
  does not mean *action* or *status* must justify itself or be
  removed.
- **Radius:** one radius family, default 6 px. Pills only for labels
  (status badges), never for buttons.
- **Effect budget (D6):** 0 hero effects on data-dense screens. Motion
  is state change only: a row or button fills on hover, a dialog
  opens, a toast appears. No scroll reveals, no staggered entrances.
- **Preset:** Precision SaaS (`rules/presets/precision-saas.md`); a
  dark console uses Dark Technical (`rules/presets/dark-technical.md`)
  instead. The preset fixes the
  token values, the 14 px type, and the border-structured shell —
  record the choice in the plan before writing tokens.

## Shell layout

The shell is fixed before any content is written:

```
┌──────────────────────────────────────────────────────┐
│ Topbar: 48px (h-12), 1px bottom border               │
├──────────┬───────────────────────────────────────────┤
│ Sidebar  │ Content: max-w-none, p-4, gap-6 (24px)    │
│ 240px    │ Page title 20px/600, then sections        │
│ (w-60)   │ stacked with 24px gaps                    │
│ 1px      │                                           │
│ right    │                                           │
│ border   │                                           │
└──────────┴───────────────────────────────────────────┘
```

- **Topbar:** `h-12`, 1 px bottom border, contains: product name or
  logo (14 px / 600), global search (if the brief asks for it), and
  the user menu (a primitive Menu, never hand-rolled). No other
  content in the topbar.
- **Sidebar:** `w-60` (240 px), 1 px right border, navigation only:
  section labels (12 px / 600, uppercase is allowed here — navigation
  labels are the one place it is), links (14 px / 400, active link
  600 + `bg-muted` fill). No cards, no widgets, no stats in the
  sidebar.
- **Content:** `p-4` (16 px), sections stacked with `gap-6` (24 px).
  Page title: 20 px / 600, one line, followed by at most one line of
  14 px description. Content grid: `grid gap-6` for sections;
  two-column content (`grid-cols-[1fr_320px]`) only when a secondary
  column has a real job (e.g. a summary panel next to a form).
- **Responsive:** below 1024 px the sidebar collapses to icons or a
  top-level menu; below 768 px the sidebar becomes a drawer (a
  primitive Dialog/Drawer, never hand-rolled). Content padding drops
  to 12 px. Tables scroll horizontally inside their container
  (`overflow-x-auto`) — the page itself never scrolls sideways.

## Data tables

Tables are first-class layout, not a component dropped into a card.

- **Structure:** `<table>` with a sticky header (`sticky top-0
  bg-background`), header row 12 px / 600, `border-b`, row height
  40 px (`h-10`), row hover fill (`hover:bg-muted`, no colour change),
  1 px row separators (`border-b`), no vertical borders, no zebra
  striping unless the table has more than 20 rows.
- **Alignment:** text left, numbers right (`text-right`, tabular
  figures via `tabular-nums`), dates in one fixed format per table
  (e.g. `2026-12-04 15:17`), status as a badge in the leftmost
  status column or the rightmost actions column — one place, not both.
- **Columns:** at most 6 columns. Every column has a header; a column
  without a header is a failed check. Sortable columns show the sort
  direction in the header (`↑`/`↓` is allowed; an emoji is not).
- **States are real states:**
  - Loading: skeleton rows (3–5 rows, `animate-pulse` on grey blocks
    only, no shimmer gradient) — never a spinner in place of the table.
  - Empty: one row spanning all columns: "No invoices yet." + one
    action link ("Create your first invoice"). Never an empty table
    with no message.
  - Error: one row spanning all columns: the error in 14 px + a
    "Retry" button that re-runs the fetch. Never a blank table.
  - Zero results after filtering: "No results for 'query'." + a
    "Clear filters" action.
- **Pagination:** below the table, right-aligned: "1–25 of 142" +
  Previous/Next buttons (disabled state visible, `disabled:opacity-50`).
  Page size is fixed at 25 rows unless the brief states otherwise.

## Charts & numbers

Normative spec: `rules/design-tokens.md` §9. This section is how to
apply it on a console; §9 is the authority — if the two disagree,
§9 wins.

- **Trend data gets a line/area chart as the main chart.** A time
  series (listeners per day, revenue per month) is drawn as a line
  (1.5–2 px stroke, one `--chart-*` colour) or an area (same line
  plus a ≤ 12% opacity fill). A thick, saturated bar chart is not
  the main chart for trend data: bars wider than half their slot,
  in a saturated colour, read as a form, not as a trend. Bars are
  for categorical or discrete comparisons only (≤ ~8 categories,
  bar ≤ 50% of slot, 0-based axis per S21, every bar value-labelled).
- **Multi-chart combinations:** one main chart (line/area) plus one
  auxiliary distribution — a proportional bar list (a `<dl>` whose
  rows carry a thin proportional bar plus the value in text) or a
  small categorical bar chart — plus computed prose. The auxiliary
  element must show a different cut of the data (distribution,
  share, ranking). A second chart repeating the main chart's series
  is decoration; delete it. At most 3 series per chart, each labelled.
- **Chart colour:** series colours only from `--chart-1`…`--chart-5`,
  and a colour used as a line/marker must compute to ≥ 3:1 against
  the chart background (§9.2 table — light `--chart-4`/`--chart-5`
  and dark `--chart-1` fail as lines and are fill-only). Gridlines
  are 1 px `--border`; axis labels 12 px `--muted-foreground`.
- **Every KPI carries trend context.** A KPI value plus one of: a
  delta against a named period (`+12.4% vs prior 14 days` — sign,
  value, and period, all three), a sparkline (miniature line, same
  series colour, no axes), or one sentence of context. A bare
  number with a label is a failed check.
- **Number formatting:** every rendered number goes through the one
  shared formatter in the data module — integers with
  `new Intl.NumberFormat("en-US")`, currency with
  `new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })`.
  Currency renders as `$1,907.00`, never `$1907.00`. Amounts are
  stored as integer cents in the data model and formatted at the
  render site; a formatted string in the data file is a failed
  check. Never hand-build money with `` `$${(cents / 100).toFixed(2)}` ``.

```ts
// data.ts — the single shared formatter (see examples/saas-console/src/data.ts)
export function formatUsd(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}
export function formatNumber(n: number): string {
  return new Intl.NumberFormat("en-US").format(n);
}
```

- **Comparison charts on a console follow the honesty rules.**
  A slopegraph (change between exactly two states), a dumbbell
  (before/after on one shared scale), and a waterfall (a start
  total bridged to an end total) are allowed as auxiliary charts
  alongside the main line chart, with the rules in
  `rules/design-tokens.md` §9.5 and `patterns/diagrams.md` §7–§9:
  slopegraph axes share one domain and focus is stroke weight,
  never colour; dumbbell dots share one scale, r=6, connector ink
  at 0.55, minimum 16px gap, no moved points, no imputed rows;
  waterfall totals anchor, bridges float on the exact running
  totals, carry lines at the running-total level, the walk
  reconciles exactly and the equation is printed. Every figure
  carries a visible data table and a source line naming the
  dataset and the period — a chart without its table is not
  shippable on a console. Full worked example:
  `examples/diagrams/`.

## Forms

- **Field wiring (mandatory):** every input has a visible `<label>`
  linked by `id`, a description linked by `aria-describedby`, and
  `aria-invalid="true"` set when the field has an error. Use the
  primitive's `Field` / `Fieldset` / `Form` parts (Base UI) or the
  equivalent wiring by hand — the wiring itself is the requirement,
  and the self-check greps for it.
- **Never placeholder-as-label.** Placeholder text is an example value
  (`e.g. acme`), never the field's name. A field with no visible label
  is a failed check.
- **Layout:** labels above inputs, one field per row for text inputs,
  two fields per row only for genuinely paired values (start/end date,
  min/max). Field gap 16 px (`gap-4`), section gap 24 px. Input
  height 36 px (`h-9`), 14 px text, 1 px border, focus ring 2 px
  from the `--ring` token with 2 px offset (`ring-ring`, never
  `outline: none` without a replacement).
- **Errors:** error text is 12 px, red (status red only), placed
  directly under the field, linked by `aria-describedby`. The field
  border turns red only when `aria-invalid="true"`. Timing follows
  the `patterns/forms.md` state machine: validate on submit, then
  inline — a currently-invalid field re-validates as the reader
  types so the error clears early; a valid field re-validates only
  after change and blur. Never on first render, never on keystroke
  before the first failed submit. Error summary at ≥ 3 errors
  (focus moves to it, items link to fields, wording identical to
  the inline messages); below that, focus the first invalid field.
  Full contract — input discipline, required marking, password/OTP,
  file upload, destructive friction: `patterns/forms.md`.
- **Buttons:** one primary submit button per form (`h-9 px-4`),
  secondary actions as text links or ghost buttons. A form with two
  filled buttons is a failed check.

## Status communication

- **Status colour only for status.** Green = success / healthy /
  active; red = error / failed / blocked; yellow = warning / pending /
  degraded. Grey = neutral / inactive / draft. No other colour carries
  meaning on the page.
- **Status is text + colour, never colour alone.** Every status badge
  reads "Active", "Failed", "Pending" — a coloured dot with no label
  is a failed check. Badges are pills (`rounded-full`) with 12 px /
  500 text and a tinted background (step 3) + step 11 text; never a
  solid-colour badge.
- **No colour wash.** No section background tinted green/red/yellow to
  "feel" like its status. The status lives in the badge and in the
  row's status column — nowhere else.
- **Counts are real.** A count shown anywhere ("142 invoices", "3
  failed") is computed from the data on the page. A fabricated count
  is a failed check.

## Settings pages

Settings are sectioned definition lists, not card grids.

- **Structure:** one page, sections stacked with 24 px gaps, each
  section headed by a 14 px / 600 title + one line of 14 px
  description. Inside a section, settings are rows in a definition
  list (`<dl>`): term on the left (the setting name, 14 px / 500),
  value or control on the right (14 px / 400). 1 px separators
  between rows. No cards, no card grid, no two-column card layout.
- **Controls:** a toggle (Switch primitive) for booleans, a Select
  primitive for enumerations, a text input for values. Each row's
  control is right-aligned. A "Save" button appears once per section,
  bottom-right, and is disabled until something changes.
- **Danger zone:** one section at the bottom, titled "Danger zone",
  with a 1 px red border (`border-destructive`). Destructive actions
  (delete, revoke) are red text buttons, never filled red buttons,
  and open a confirmation Dialog primitive before executing.

## Build order

1. **Tokens** — write the token file first; record the colour system
   choice; verify every text/background pair computes to ≥ 4.5:1.
2. **Shell** — topbar (48 px) + sidebar (240 px) + content grid
   (`p-4`, `gap-6`). Verify the shell at 1440 / 1024 / 768 / 390 px
   before adding content.
3. **Primary table or form** — the page's main job, with loading,
   empty and error states built in the same pass. No state is added
   later.
4. **Secondary sections** — summary panels, filters, secondary tables,
   in order of the user's job. Delete any section that does not serve
   the job.
5. **Status and actions** — badges, row actions, pagination, form
   submit wiring. Verify every action has a handler.
6. **Settings (if any)** — definition-list sections, danger zone last.
7. **Self-check** — run `skills/self-check/SKILL.md` in full. Fix
   rounds: max 3, then stop and report.

## Checks (run before claiming done)

1. Product type is 14 px; no type size above 20 px on the page; weight
   700 appears 0 times.
2. Every region is separated by a 1 px border; `shadow` appears only
   on overlays (dialog, menu, toast). Count of shadowed cards is 0.
3. Blue appears only on links and primary actions; green/red/yellow
   appear only on status. Search the page for a colour that means
   neither and remove it.
4. Table: sticky header, row hover fill, numbers right-aligned with
   `tabular-nums`, ≤ 6 columns, every column headed, loading/empty/
   error states each render.
5. Form: every input has a visible label + `id` + `aria-describedby` +
   `aria-invalid` on error; count of placeholder-as-label is 0.
6. Every status is text + colour; count of colour-only status
   indicators is 0.
7. Settings: definition lists, not card grids; danger zone is the
   last section with a red border and a confirmation dialog.
8. Effect count is 0. No scroll reveals, no staggered entrances.
9. Arbitrary Tailwind values: ≤ 3 per page.
10. Charts & numbers: the main trend chart is a line/area chart (no
    thick saturated bar chart as the main chart); every KPI carries
    trend context (named-period delta, sparkline, or one sentence);
    every rendered number uses the shared `Intl.NumberFormat`
    formatter (currency `$1,907.00`, integers `224,070`); 0
    hand-built money strings at call sites.
11. Comparison charts (slopegraph / dumbbell / waterfall) follow
    §9.5: shared domains/scales, focal by weight, no moved or
    imputed points, waterfall reconciles exactly with the equation
    printed; every figure has a visible data table and a source
    line.

## Failure modes

| Symptom | Cause | Fix |
|---|---|---|
| Page looks like a landing page | Hero spacing, display type, card grid | Reset to 14 px type, 16 px page padding, 1 px borders, tables as layout |
| "Let it breathe" whitespace | Marketing spacing applied to a console | Cut section gaps to 24 px, row padding to 8 px, page padding to 16 px |
| Colourful page with no meaning | Colour used as decoration | Remove every colour that is not blue-for-action or a status colour |
| Table with no empty state | States added "later" (never) | Build loading/empty/error in the same pass as the table (step 3) |
| Form fields with only placeholders | Placeholder-as-label | Add a visible label above every input and wire `id` + `aria-describedby` |
| Settings as a grid of cards | Card-grid-everything | Rebuild as sectioned definition lists with 1 px row separators |
| Status shown as a coloured dot | Colour-only status | Add the status word to every badge ("Active", "Failed", "Pending") |
| Thick saturated bars as the main trend chart | Bars used for a time series | Replace with a line/area chart (design-tokens §9.1); bars only for categorical comparisons, 0-based (S21) |
| `$1907.00` with no thousands separator | Money hand-built with `toFixed(2)` | Use the shared `Intl.NumberFormat` currency formatter (`formatUsd`) at the render site |

## Bad vs Good — data table

Bad:

```tsx
<div className="rounded-2xl bg-white p-6 shadow-lg">
  <h2 className="text-2xl font-bold">Invoices</h2>
  <div className="mt-4 grid gap-4">
    {invoices.map((inv) => (
      <div key={inv.id} className="rounded-xl border p-4 shadow-sm">
        <p className="font-semibold">{inv.id}</p>
        <p className="text-gray-500">{inv.amount}</p>
        <span className="inline-block h-2 w-2 rounded-full bg-green-500" />
      </div>
    ))}
  </div>
</div>
```

Why it fails: a table rendered as a card grid; `shadow-lg` on a card
(shadows are overlays-only); 24 px heading on a console; amount is a
string, not a right-aligned number; status is a colour-only dot with
no text; no header row, no loading/empty/error states, no pagination.

Good:

```tsx
// formatUsd is the shared Intl.NumberFormat currency formatter from
// the data module (rules/design-tokens.md §9.4); amounts are stored
// as integer cents and formatted at the render site.
<section>
  <h2 className="text-sm font-semibold text-foreground">Invoices</h2>
  <div className="mt-4 overflow-x-auto rounded-md border">
    <table className="w-full text-sm">
      <thead>
        <tr className="sticky top-0 border-b bg-background text-left text-xs font-semibold text-muted-foreground">
          <th className="h-10 px-3">Invoice</th>
          <th className="h-10 px-3">Customer</th>
          <th className="h-10 px-3 text-right tabular-nums">Amount</th>
          <th className="h-10 px-3">Status</th>
          <th className="h-10 px-3"><span className="sr-only">Actions</span></th>
        </tr>
      </thead>
      <tbody>
        {invoices.map((inv) => (
          <tr key={inv.id} className="border-b hover:bg-muted">
            <td className="h-10 px-3 font-medium">{inv.id}</td>
            <td className="h-10 px-3">{inv.customer}</td>
            <td className="h-10 px-3 text-right tabular-nums">{formatUsd(inv.amountCents)}</td>
            <td className="h-10 px-3">
              <span className="inline-flex rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">
                Paid
              </span>
            </td>
            <td className="h-10 px-3 text-right">
              <button className="text-sm font-medium text-primary hover:underline">View</button>
            </td>
          </tr>
        ))}
        {invoices.length === 0 && (
          <tr>
            <td colSpan={5} className="h-16 px-3 text-center text-muted-foreground">
              No invoices yet. <a href="/invoices/new" className="font-medium text-primary hover:underline">Create your first invoice</a>
            </td>
          </tr>
        )}
      </tbody>
    </table>
  </div>
  <div className="mt-3 flex items-center justify-end gap-3 text-sm text-muted-foreground">
    <span>1–25 of 142</span>
    <button className="rounded-md border px-3 py-1 disabled:opacity-50" disabled>Previous</button>
    <button className="rounded-md border px-3 py-1">Next</button>
  </div>
</section>
```

Why it passes: real `<table>` with a sticky header; 14 px type, 12 px
header, 40 px rows; 1 px border as structure, no shadow; numbers
right-aligned with `tabular-nums` and formatted with the shared
`Intl.NumberFormat` currency formatter (`$1,907.00`, never
`$1907.00`); status is text + colour ("Paid");
row hover is a fill, not a colour change; empty state is a real row
with an action; pagination shows the range and a disabled Previous.
