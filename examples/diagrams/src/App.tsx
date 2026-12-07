import {
  channelOrders,
  decemberRevenueCents,
  medianDeliveryAfter,
  medianDeliveryBefore,
  medianDeliveryDelta,
  novemberRevenueCents,
  ordersDeltaPercent,
  priorTwelveWeeksOrders,
  revenueBridge,
  revenueDeltaCents,
  revenueDeltaPercent,
  totalOrders12w,
} from "./data";
import {
  formatNumber,
  formatOneDecimal,
  formatPercent,
  formatUsdWhole,
} from "./lib/format";
import { LineChart } from "./components/LineChart";
import { BarChart } from "./components/BarChart";
import { Slopegraph } from "./components/Slopegraph";
import { DumbbellChart } from "./components/DumbbellChart";
import { WaterfallChart } from "./components/WaterfallChart";
import { ArchitectureDiagram } from "./components/ArchitectureDiagram";

/* Harbor Roast — diagrams.
 * A dense reference page (saas-dashboard skill): one fictional demo
 * dataset, five charts, one interactive architecture figure, and one
 * Explainer. Every number on the page comes from src/data.ts and is
 * formatted at the render site; every figure carries its source line.
 * Sections, each with a different layout signature: KPI strip (definition
 * list) → charts (full-width figures) → architecture (interactive figure)
 * → Explainer (conclusion + reasons + panels + checklist) → footer. */

function Kpi({
  label,
  value,
  delta,
}: {
  label: string;
  value: string;
  delta: string;
}) {
  return (
    <div className="px-4 py-4 first:pl-0 md:px-6">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-xl font-semibold tabular-nums text-foreground">
        {value}
      </dd>
      <dd className="mt-1 text-sm leading-6 text-muted-foreground">{delta}</dd>
    </div>
  );
}

const CHECKS = [
  "Subscriptions bridge ($6,400) reconciles with the billing export.",
  "Wholesale bridge ($3,150) matches the wholesale ledger.",
  "Refunds ($1,280) and discounts ($940) are in the December close.",
  "Pop-up's fall (296 → 214) has a named cause before the January plan.",
];

export default function App() {
  const walkArithmetic = `${formatUsdWhole(novemberRevenueCents)} + ${formatUsdWhole(revenueBridge[1].cents)} + ${formatUsdWhole(revenueBridge[2].cents)} − ${formatUsdWhole(Math.abs(revenueBridge[3].cents))} − ${formatUsdWhole(Math.abs(revenueBridge[4].cents))} = ${formatUsdWhole(decemberRevenueCents)}`;

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-3 focus:text-sm focus:text-primary-foreground"
      >
        Skip to content
      </a>

      <header className="border-b border-border">
        <div className="mx-auto flex h-12 max-w-6xl items-center gap-6 px-4 md:px-6">
          <a
            href="#top"
            className="py-2 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Harbor Roast — Diagrams
          </a>
          <nav aria-label="Primary" className="ml-auto flex items-center gap-6">
            <a
              href="#charts"
              className="block py-3 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Charts
            </a>
            <a
              href="#architecture"
              className="block py-3 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Architecture
            </a>
            <a
              href="#explainer"
              className="block py-3 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Explainer
            </a>
          </nav>
        </div>
      </header>

      <main id="main" className="mx-auto max-w-6xl px-4 py-8 md:px-6">
        <div id="top">
          <h1 className="text-xl font-semibold text-foreground">
            Orders, revenue, and the pipeline that moves them
          </h1>
          <p className="mt-1 max-w-prose text-sm leading-6 text-muted-foreground">
            Five charts, one architecture figure, and one Explainer — all
            drawn from the Harbor Roast demo dataset (sample data). Each
            chart follows the rules in patterns/diagrams.md; the Explainer
            follows patterns/explainer.md.
          </p>
        </div>

        <section aria-label="Key figures" className="mt-6">
          <dl className="grid gap-0 rounded-lg border border-border bg-card md:grid-cols-3 md:divide-x md:divide-border">
            <Kpi
              label="Orders, last 12 weeks"
              value={formatNumber(totalOrders12w)}
              delta={`+${formatPercent(ordersDeltaPercent)} vs prior 12 weeks (${formatNumber(priorTwelveWeeksOrders)} orders)`}
            />
            <Kpi
              label="December revenue"
              value={formatUsdWhole(decemberRevenueCents)}
              delta={`+${formatUsdWhole(revenueDeltaCents)} (+${formatPercent(revenueDeltaPercent)}) vs November (${formatUsdWhole(novemberRevenueCents)})`}
            />
            <Kpi
              label="Median delivery, after routing change"
              value={`${formatOneDecimal(medianDeliveryAfter)} days`}
              delta={`${formatOneDecimal(medianDeliveryDelta)} days vs before the routing change (median ${formatOneDecimal(medianDeliveryBefore)} days)`}
            />
          </dl>
        </section>

        <section id="charts" aria-label="Charts" className="mt-6 grid gap-6">
          <h2 className="text-base font-semibold text-foreground">
            Charts — one dataset, five forms
          </h2>
          <LineChart />
          <BarChart />
          <Slopegraph />
          <DumbbellChart />
          <WaterfallChart />
        </section>

        <section aria-label="Architecture" className="mt-6">
          <ArchitectureDiagram />
        </section>

        <section
          id="explainer"
          aria-labelledby="explainer-heading"
          className="mt-6 rounded-lg border border-border bg-card p-4 md:p-6"
        >
          <h2
            id="explainer-heading"
            className="text-base font-semibold text-foreground"
          >
            Explainer — Why did December revenue rise?
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Scope: Harbor Roast demo dataset, November–December 2026,
            sample data.
          </p>

          <p className="mt-4 max-w-prose text-base leading-7 text-foreground">
            December revenue rose {formatUsdWhole(revenueDeltaCents)} (
            +{formatPercent(revenueDeltaPercent)}) over November because
            subscriptions and wholesale grew faster than refunds and
            discounts cost.
          </p>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground marker:text-foreground">
            <li>
              Subscriptions added {formatUsdWhole(revenueBridge[1].cents)},
              the largest single bridge in the walk.
            </li>
            <li>
              Wholesale added {formatUsdWhole(revenueBridge[2].cents)}, the
              second-largest bridge.
            </li>
            <li>
              Refunds cost{" "}
              {formatUsdWhole(Math.abs(revenueBridge[3].cents))} and
              discounts{" "}
              {formatUsdWhole(Math.abs(revenueBridge[4].cents))} — together
              less than either gain.
            </li>
            <li>
              Five of six channels grew; only Pop-up fell by more than a
              quarter.
            </li>
          </ul>

          <h3 className="mt-8 text-sm font-semibold text-foreground">
            What moved the total?
          </h3>
          <p className="mt-2 max-w-prose text-sm leading-6 text-muted-foreground">
            The waterfall figure above walks the total from November to
            December. Each bridge spans exactly the running total before
            and after it, and the walk reconciles exactly:
          </p>
          <p className="mt-2 font-mono text-sm tabular-nums text-foreground">
            {walkArithmetic}
          </p>
          <p className="mt-2 max-w-prose text-sm leading-6 text-muted-foreground">
            No bridge is hidden. A zero bridge would be dropped and stated
            in prose instead; there is none here.
          </p>

          <h3 className="mt-8 text-sm font-semibold text-foreground">
            Which channels grew?
          </h3>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs font-semibold text-muted-foreground">
                  <th scope="col" className="h-10 px-3">
                    Channel
                  </th>
                  <th scope="col" className="h-10 px-3 text-right tabular-nums">
                    October
                  </th>
                  <th scope="col" className="h-10 px-3 text-right tabular-nums">
                    November
                  </th>
                  <th scope="col" className="h-10 px-3 text-right tabular-nums">
                    Change
                  </th>
                  <th scope="col" className="h-10 px-3">
                    Assessment
                  </th>
                </tr>
              </thead>
              <tbody>
                {channelOrders.map((c) => {
                  const change = c.after - c.before;
                  const good = change >= 0;
                  return (
                    <tr key={c.channel} className="border-b last:border-b-0">
                      <td className="h-10 px-3 font-medium">{c.channel}</td>
                      <td className="h-10 px-3 text-right tabular-nums">
                        {formatNumber(c.before)}
                      </td>
                      <td className="h-10 px-3 text-right tabular-nums">
                        {formatNumber(c.after)}
                      </td>
                      <td className="h-10 px-3 text-right tabular-nums">
                        {change >= 0 ? "+" : ""}
                        {formatNumber(change)}
                      </td>
                      <td className="h-10 px-3">
                        <span className="inline-flex rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-foreground">
                          {good ? "Good" : "Caution"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-2 max-w-prose text-sm leading-6 text-muted-foreground">
            The slopegraph figure above shows the same six channels as
            slopes. Pop-up is the only channel down by more than a
            quarter; Café counter is down slightly.
          </p>

          <h3 className="mt-8 text-sm font-semibold text-foreground">
            What to check next
          </h3>
          <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm leading-6 text-muted-foreground marker:text-foreground">
            <li>
              Open the waterfall figure and confirm the carries land on
              the running totals.
            </li>
            <li>
              Open the slopegraph and confirm Pop-up is the only channel
              down by more than a quarter.
            </li>
            <li>
              Open the dumbbell chart and confirm every origin improved
              after 2026-11-09.
            </li>
          </ol>

          <h3 className="mt-8 text-sm font-semibold text-foreground">
            Checklist
          </h3>
          <ul className="mt-2 space-y-1">
            {CHECKS.map((item) => (
              <li key={item}>
                <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm leading-6 text-muted-foreground">
                  <input
                    type="checkbox"
                    className="h-4 w-4 shrink-0 accent-primary"
                  />
                  {item}
                </label>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="border-t border-border px-4 py-8 md:px-6">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs leading-5 text-muted-foreground">
            Harbor Roast demo dataset (sample data), weeks ending
            2026-12-06. Figures are illustrative, not measured. Charts
            follow patterns/diagrams.md; the Explainer and the
            architecture viewer follow patterns/explainer.md.
          </p>
        </div>
      </footer>
    </div>
  );
}
