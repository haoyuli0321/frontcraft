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

Dark Technical preset (`rules/aesthetic-presets.md` §3): near-black
background oklch(0.145 0 0), card oklch(0.205 0 0), muted oklch(0.269 0 0),
near-white `--primary` oklch(0.922 0 0) with `--primary-foreground`
oklch(0.205 0 0) — the primary action is a light button on dark, not a
bright colour — dark status tints as token pairs (`--success` /
`--warning` / `--destructive-soft` / `--neutral-soft`, dark tinted
backgrounds with light text), `--muted-foreground` oklch(0.708 0 0),
`--input` oklch(0.556 0 0), main chart series `--chart-2` (dark)
oklch(0.696 0.17 162.48) as the line. `--chart-1` (dark) is never a
line or marker (2.90:1, fails the 3:1 floor). Two dark starter values
failed recomputation and were replaced for computed reasons (see
`CHECKS.md` check 4 and `src/index.css`): `--destructive` and
`--input`. Type: 12/14/22px only, weights 400/500/600, no 700 anywhere.
Radius: one family from `--radius: 0.375rem`. Elevation: none resting,
`shadow-lg` overlays only. Dark theme only (same recorded reason as
the example: an internal console shipped in one verified theme).

## Motion

State change only, zero hero effects (data-dense screen, D6): dialog
opens on the `smooth` spring preset, toast fades 0.2s with
`AnimatePresence` for exit, row hover is a CSS `transition-colors`
0.2s. No scroll reveals, no staggered entrances, no count-ups.
`<MotionConfig reducedMotion="user">` at the root.
