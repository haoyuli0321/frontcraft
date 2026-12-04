# Podmetrics — dashboard plan

## The user's job

A podcaster opens Podmetrics to answer one question: which episodes are
earning listeners and revenue, and which need attention. Every section
serves that job; a section that does not is deleted.

## Data model (src/data.ts — demo data, labelled as such)

- **Episode:** id, title, published date, plays, listeners, completion
  percent (null before release), revenue in cents, status
  (`published` | `scheduled` | `draft`). 8 episodes, 6 published.
- **Daily listeners:** 14 numbers, one per day, ending 2026-12-04.
- **Settings:** show name, public slug, email digest (boolean), new
  subscriber alerts (boolean), payout currency, payout schedule.
- Every count and total on the page is computed from this dataset
  (totals, weighted average completion, revenue per 1,000 plays).
  Nothing is a hard-coded claim about the real world.

## Shell (patterns L2)

Topbar 48px (`h-12`) + sidebar 240px (`w-60`) + content `p-4`, sections
stacked with 24px gaps. Below `lg` the sidebar becomes an icon rail;
below `md` it becomes a drawer (Radix Dialog). Tables scroll inside
their container; the page never scrolls sideways.

## Views

- **Overview:** summary definition list (total plays, total listeners,
  weighted average completion, total revenue — all computed), listeners
  bar chart (14 days, SVG, one blue accent), top-5 episodes table,
  revenue-by-month definition list.
- **Episodes:** filters row (search + status Select + count), the
  episodes table (6 columns, sticky header, row hover, tabular numbers,
  status badges as text + colour, row DropdownMenu actions), pagination
  "1–8 of 8", loading skeleton on refresh, empty state on no search
  match, error state (reachable via the documented `?table=error` demo
  hook) with a Retry button. "New episode" opens a Radix Dialog form
  that adds a draft/scheduled episode.
- **Revenue:** summary definition list (total, by month, average per
  published episode) and a revenue table with revenue per 1,000 plays.
- **Settings:** sectioned definition lists (L4) — Show, Notifications,
  Payouts — one Save button per section, disabled until something
  changes; danger zone last, with a confirmation Dialog before the
  demo data is reset.

## Tokens (named values, not invented hex)

Copied from the shipped saas-console example (same Primer discipline):
white background, near-black foreground, blue `--primary`
oklch(0.45 0.15 262) for links and primary actions only, status tints
as token pairs (`--success` / `--warning` / `--destructive-soft` /
`--neutral-soft`), `--muted-foreground` oklch(0.52 0 0) and `--input`
oklch(0.65 0 0) darkened until they compute to 4.5:1 / 3:1.
Type: 12/14/20px only, weights 400/500/600, no 700 anywhere.
Radius: one family from `--radius: 0.375rem`. Elevation: none resting,
`shadow-lg` overlays only. Light theme only (same recorded reason as
the example: an internal console shipped in one verified theme).

## Motion

State change only, zero hero effects (data-dense screen, D6): dialog
opens on the `smooth` spring preset, toast fades 0.2s with
`AnimatePresence` for exit, row hover is a CSS `transition-colors`
0.2s. No scroll reveals, no staggered entrances, no count-ups.
`<MotionConfig reducedMotion="user">` at the root.
