# Podmetrics — Podcast Analytics Dashboard

A SaaS dashboard for Podmetrics, a fictional podcast analytics tool, showing the
show "The Long Listen". Built by the Podmetrics web team as a single-page React app.

## What's on the page

- Dark sidebar navigation (collapses to a hamburger menu on mobile) with a host profile
- Header with a 7 / 30 / 90-day date-range switcher that updates the headline stats
- Four stat cards: unique listeners, total downloads, revenue, average rating
- Listeners-over-time line chart (SVG) and downloads-by-day-of-week bar chart
- Top episodes table with publish date, length, downloads, completion bars, and revenue,
  sortable by downloads or completion rate
- Platform split, revenue breakdown, and a recent-activity feed
- Footer noting the demo data

All episodes, listeners, and revenue figures are sample demo data for illustration.

## Tech

React 19 + TypeScript (strict) + Vite + Tailwind CSS v4. No backend, no routing.
Charts are hand-built SVG/CSS — no charting library, no external images.

## Run it

```bash
npm install
npm run dev      # development server
npm run build    # typecheck + production build into dist/
```

To preview the production build:

```bash
npm run preview
```
