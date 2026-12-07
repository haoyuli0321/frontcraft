import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { stations } from "./data";
import { formatHeight, tideNow } from "./lib/tide";
import { ForceReducedContext, useDemoReducedMotion } from "./lib/motion";
import { Button } from "./components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";
import { TideVisual } from "./components/TideVisual";
import { CountUp } from "./components/CountUp";
import { InteractionDemos } from "./components/Demos";

const BUDGET_ROWS: Array<{
  element: string;
  preset: string;
  duration: string;
  properties: string;
  reduced: string;
}> = [
  {
    element: "Button press (M1)",
    preset: "snappy · 400 / 30",
    duration: "spring, about 0.2s",
    properties: "scale 0.96 only",
    reduced: "No scale; background change remains",
  },
  {
    element: "Dialog (M2)",
    preset: "smooth · 200 / 20",
    duration: "0.2s in, 0.15s out",
    properties: "opacity, y 16 → 0, scale 0.98",
    reduced: "Opacity fade only",
  },
  {
    element: "List stagger (M3)",
    preset: "stagger 0.06, start 0.10",
    duration: "total 0.46s, 7 items",
    properties: "opacity, y 12 → 0",
    reduced: "One 0.2s fade, no stagger",
  },
  {
    element: "Scroll reveal (M4)",
    preset: "tween · easeOut",
    duration: "0.4s",
    properties: "opacity, y 24 → 0",
    reduced: "Content present, 0.2s fade",
  },
  {
    element: "Shared element (M5)",
    preset: "smooth · 200 / 20",
    duration: "spring, about 0.4s",
    properties: "transform only (FLIP)",
    reduced: "0.2s opacity fade",
  },
  {
    element: "Count-up (M6)",
    preset: "tween · easeOut",
    duration: "0.6s, once (M6 exception)",
    properties: "text content only",
    reduced: "Final value at once",
  },
  {
    element: "Spotlight (M7)",
    preset: "CSS variables --x / --y",
    duration: "no animation",
    properties: "gradient position",
    reduced: "Static, centred",
  },
  {
    element: "Marquee (M8)",
    preset: "CSS keyframes",
    duration: "30s loop",
    properties: "translateX -50%",
    reduced: "Static list",
  },
  {
    element: "Glass controls (M9)",
    preset: "snappy · 400 / 30",
    duration: "press 0.24s in, 0.42s out; label 0.25s",
    properties: "scale 0.97, press light, blur-fade label",
    reduced: "Static glass; instant label swap",
  },
  {
    element: "Hero tide visual",
    preset: "tween · easeOut",
    duration: "0.3s fade",
    properties: "opacity only",
    reduced: "Same position, fade only",
  },
];

/** M4 — the page's single scroll reveal: this section, once. */
function MotionBudget() {
  const reduceMotion = useDemoReducedMotion();
  return (
    <motion.section
      id="motion-budget"
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10%" }}
      transition={{ duration: reduceMotion ? 0.2 : 0.4, ease: "easeOut" }}
      className="border-t border-border bg-muted px-6 py-12 md:py-16"
    >
      <div className="mx-auto max-w-7xl">
        <h2 className="font-display text-28 font-semibold tracking-tight text-foreground">
          Motion budget
        </h2>
        <p className="mt-2 max-w-prose text-base leading-7 text-muted-foreground">
          The page documents its own constraints. Every animation above is
          one row of this table — a number, not a taste.
        </p>
        <div className="mt-8 overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full text-sm">
            <caption className="sr-only">
              Motion budgets for every interaction on this page
            </caption>
            <thead>
              <tr className="h-10 border-b text-left text-xs font-medium text-muted-foreground">
                <th scope="col" className="px-4">
                  Element
                </th>
                <th scope="col" className="px-4">
                  Preset / transition
                </th>
                <th scope="col" className="px-4">
                  Duration
                </th>
                <th scope="col" className="px-4">
                  Properties
                </th>
                <th scope="col" className="px-4">
                  Reduced motion
                </th>
              </tr>
            </thead>
            <tbody>
              {BUDGET_ROWS.map((row) => (
                <tr
                  key={row.element}
                  className="h-12 border-b last:border-0 hover:bg-muted/50"
                >
                  <td className="px-4 font-medium">{row.element}</td>
                  <td className="px-4 font-mono text-xs">{row.preset}</td>
                  <td className="px-4 tabular-nums">{row.duration}</td>
                  <td className="px-4">{row.properties}</td>
                  <td className="px-4">{row.reduced}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">
          Hard limits: micro-interactions 0.2–0.5s, exits faster than
          entrances, total stagger at most 0.5s, one orchestrated entrance
          per viewport, transform and opacity only. All tide times and
          walker counts on this page come from the Tidepool demo dataset
          in src/data.ts; no real-world statistics are shown.
        </p>
      </div>
    </motion.section>
  );
}

function Footer() {
  const linkClass =
    "block py-3 text-sm text-muted-foreground hover:text-foreground";
  return (
    <footer className="border-t border-border bg-muted/40">
      <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4 lg:grid-cols-5">
          <div className="col-span-2 lg:col-span-2">
            <p className="font-display text-base font-semibold text-foreground">
              Tidepool
            </p>
            <p className="mt-3 max-w-xs text-sm leading-6 text-muted-foreground">
              Tide times for the walk you are actually on. A fictional
              product built to demonstrate restrained motion.
            </p>
          </div>
          <nav aria-label="Product">
            <h3 className="text-sm font-medium text-foreground">Product</h3>
            <ul className="mt-3">
              <li>
                <a href="#top" className={linkClass}>
                  Today&apos;s tides
                </a>
              </li>
              <li>
                <a href="#interactions" className={linkClass}>
                  Nine interactions
                </a>
              </li>
              <li>
                <a href="#motion-budget" className={linkClass}>
                  Motion budget
                </a>
              </li>
            </ul>
          </nav>
          <nav aria-label="Interactions, first half">
            <h3 className="text-sm font-medium text-foreground">
              Interactions
            </h3>
            <ul className="mt-3">
              <li>
                <a href="#demo-m1" className={linkClass}>
                  M1 · Button press
                </a>
              </li>
              <li>
                <a href="#demo-m2" className={linkClass}>
                  M2 · Dialog
                </a>
              </li>
              <li>
                <a href="#demo-m3" className={linkClass}>
                  M3 · List stagger
                </a>
              </li>
              <li>
                <a href="#demo-m4" className={linkClass}>
                  M4 · Scroll reveal
                </a>
              </li>
            </ul>
          </nav>
          <nav aria-label="Interactions, second half">
            <h3 className="text-sm font-medium text-foreground">More</h3>
            <ul className="mt-3">
              <li>
                <a href="#demo-m5" className={linkClass}>
                  M5 · Card to detail
                </a>
              </li>
              <li>
                <a href="#demo-m6" className={linkClass}>
                  M6 · Count-up
                </a>
              </li>
              <li>
                <a href="#demo-m7" className={linkClass}>
                  M7 · Spotlight
                </a>
              </li>
              <li>
                <a href="#demo-m8" className={linkClass}>
                  M8 · Ticker
                </a>
              </li>
              <li>
                <a href="#demo-m9" className={linkClass}>
                  M9 · Glass controls
                </a>
              </li>
            </ul>
          </nav>
        </div>
        <div className="mt-12 flex flex-col gap-2 border-t border-border pt-6 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
          <p>
            © 2026 Tidepool. All tide times and walker counts are fictional
            demo data.
          </p>
          <a
            href="https://github.com/motiondivision/motion"
            className="inline-block py-3 hover:text-foreground"
          >
            Motion library
          </a>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  const [now, setNow] = useState(() => new Date());
  const [stationId, setStationId] = useState(stations[0].id);
  const [theme, setTheme] = useState<"light" | "dark">(() =>
    window.localStorage.getItem("tidepool-theme") === "dark"
      ? "dark"
      : "light",
  );
  const [forceReduced, setForceReduced] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    window.localStorage.setItem("tidepool-theme", theme);
  }, [theme]);

  const station =
    stations.find((item) => item.id === stationId) ?? stations[0];
  const current = tideNow(station, now);

  return (
    <ForceReducedContext.Provider value={forceReduced}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-3 focus:text-sm focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-4 px-6">
          <a
            href="#top"
            className="inline-flex min-h-11 items-center font-display text-base font-semibold text-foreground"
          >
            Tidepool
          </a>
          <nav
            aria-label="Primary"
            className="ml-auto hidden items-center gap-6 md:flex"
          >
            <a
              href="#interactions"
              className="inline-block py-3 text-sm text-muted-foreground hover:text-foreground"
            >
              Interactions
            </a>
            <a
              href="#motion-budget"
              className="inline-block py-3 text-sm text-muted-foreground hover:text-foreground"
            >
              Motion budget
            </a>
          </nav>
          <div className="ml-auto flex items-center gap-2 md:ml-0">
            <Button
              variant="outline"
              size="sm"
              aria-pressed={forceReduced}
              onClick={() => setForceReduced((value) => !value)}
            >
              Reduce motion: {forceReduced ? "On" : "Off"}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              aria-pressed={theme === "dark"}
              onClick={() =>
                setTheme((value) => (value === "dark" ? "light" : "dark"))
              }
            >
              {theme === "dark" ? "Light mode" : "Dark mode"}
            </Button>
          </div>
        </div>
      </header>

      <main id="main">
        <section id="top" className="border-b border-border px-6 py-16 md:py-24">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 md:grid-cols-2">
            <div>
              <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
                Tidepool
              </p>
              <h1 className="mt-4 font-display text-4xl font-semibold leading-none tracking-tight text-foreground md:text-5xl">
                Tide times for the walk you are actually on.
              </h1>
              <p className="mt-6 max-w-prose text-lg leading-7 text-muted-foreground">
                Tidepool reads the tide table for your stretch of coast and
                tells you when the sand is walkable, when the water turns,
                and when to head back — no generic harbour times.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Button asChild size="lg">
                  <a href="#interactions">See today&apos;s tides</a>
                </Button>
                <a
                  href="#motion-budget"
                  className="inline-block py-3 text-sm font-medium text-primary underline-offset-4 hover:underline"
                >
                  How the motion budget works
                </a>
              </div>
              <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-2 border-t border-border pt-6 text-sm">
                <div>
                  <dt className="text-muted-foreground">
                    Current height at {station.name}
                  </dt>
                  <dd className="mt-1 text-4xl font-semibold leading-10 text-foreground">
                    <CountUp value={current.heightM} format={formatHeight} />
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Tide</dt>
                  <dd className="mt-1 text-base font-medium text-foreground">
                    {current.direction} · next {current.nextTurn.kind.toLowerCase()}{" "}
                    {current.nextTurn.time}
                  </dd>
                </div>
              </dl>
            </div>
            <div className="min-w-0 rounded-lg border border-border bg-card p-6">
              <Tabs value={stationId} onValueChange={setStationId}>
                <TabsList
                  aria-label="Tide station"
                  className="max-w-full justify-start overflow-x-auto"
                >
                  {stations.map((item) => (
                    <TabsTrigger key={item.id} value={item.id}>
                      {item.name}
                    </TabsTrigger>
                  ))}
                </TabsList>
                {stations.map((item) => {
                  const itemNow = tideNow(item, now);
                  return (
                    <TabsContent key={item.id} value={item.id}>
                      <p className="text-sm leading-6 text-muted-foreground">
                        {item.area} · {item.walkersToday} walkers today ·
                        next {itemNow.nextTurn.kind.toLowerCase()} at{" "}
                        {itemNow.nextTurn.time} (
                        {formatHeight(itemNow.nextTurn.heightM)}).
                      </p>
                    </TabsContent>
                  );
                })}
              </Tabs>
              <div className="mt-4">
                <TideVisual station={station} now={now} />
              </div>
            </div>
          </div>
        </section>

        <InteractionDemos now={now} />
        <MotionBudget />
      </main>

      <Footer />
    </ForceReducedContext.Provider>
  );
}
