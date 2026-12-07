# Podmetrics — podcast analytics dashboard

A single-page SaaS dashboard for Podmetrics, a podcast analytics tool.
It shows one fictional show, "The Long Listen": episode list, listener
trends, and revenue — all computed from a small demo dataset in
`src/data.ts`. No backend, no routing, no real data.

This copy is the Dark Technical treatment arm (`rules/aesthetic-presets.md`
§3): near-black surfaces, a near-white primary, and one restrained green
data colour. Same components, views, and data as the white treatment in
`../podcast-dashboard/` — only the theme is different; see `CHECKS.md`
for the recomputed dark contrast table.

## Run it

```bash
npm install
npm run dev        # development server
npm run build      # production build (tsc + vite)
npm run preview    # serve the production build
```

## What is inside

- **Overview** — summary figures (total plays, listeners, average
  completion, total revenue), a line/area chart of listeners per day
  with a 7/30/90-day range control, top episodes, and revenue by month.
- **Episodes** — searchable, filterable episode table with loading
  skeleton, empty state, error state, and pagination. Row menus offer
  View details, Copy link, and Delete (with a confirm dialog). "New
  episode" opens a validated form dialog that adds a draft or
  scheduled episode.
- **Revenue** — revenue summary and a per-episode table including
  revenue per 1,000 plays.
- **Settings** — show details, notifications, and payout preferences
  in definition lists. Each section saves separately and only when
  changed; settings persist to localStorage. The danger zone at the
  bottom resets the demo data (with a confirm dialog).

The shell is an L2 app shell: topbar with global search, sidebar
with an unpublished-episode badge, icon rail between `md` and `lg`,
and a mobile drawer below `md`. The account menu offers "Go to
Settings" and "Reset demo data".

## Demo hooks

- `?table=error` — loads the Episodes view in its error state, so the
  Retry control can be exercised without editing code.

## Data

All figures are fictional demo data. Episode plays, listeners,
completion, and revenue are the dataset's own numbers; totals,
averages, and revenue per 1,000 plays are computed in code, not
hard-coded. The sidebar footnote and each view's subheading say so.

## Notes

- Stack: React 19, TypeScript (strict), Vite, Tailwind CSS v4,
  Radix primitives (dialog, dropdown-menu, select, switch, tabs),
  Motion for the toast and dialog entrance.
- Self-check results are in `CHECKS.md`; the build plan is in `PLAN.md`.
