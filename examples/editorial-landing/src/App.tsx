import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Button } from "./components/ui/button";
import { TransectMap } from "./components/TransectMap";
import { itemVariants, listVariants, springs } from "./lib/motion";

// Fieldnotes — editorial landing page.
// One product, one audience, one primary action: Order the starter kit → /order.
// Sections, each with a different layout signature:
// hero (L1 asymmetric 12-col grid) → proof (full-width figure + numbered
// steps) → features (split / full-width visual / numbered list) → compare
// (table) → order (single action) → footer (L8 sitemap).
export default function App() {
  const [navOpen, setNavOpen] = useState(false);
  const navToggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!navOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setNavOpen(false);
        navToggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [navOpen]);

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-3 focus:text-sm focus:text-primary-foreground"
      >
        Skip to content
      </a>

      <header className="border-b border-border">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-6 px-6 lg:px-8">
          <a href="#top" className="py-2 font-display text-lg font-semibold tracking-tight">
            Fieldnotes
          </a>
          <nav aria-label="Primary" className="ml-auto hidden items-center gap-6 md:flex">
            <a href="#how-it-works" className="block py-3 text-sm text-muted-foreground hover:text-foreground">
              How it works
            </a>
            <a href="#kit" className="block py-3 text-sm text-muted-foreground hover:text-foreground">
              The kit
            </a>
            <a href="#compare" className="block py-3 text-sm text-muted-foreground hover:text-foreground">
              Compare
            </a>
          </nav>
          <Button asChild size="sm" className="ml-auto min-h-11 md:ml-0">
            <a href="/order">Order</a>
          </Button>
          <button
            ref={navToggleRef}
            type="button"
            className="inline-flex min-h-11 items-center rounded-md border border-border px-3 text-sm font-medium md:hidden"
            aria-expanded={navOpen}
            aria-controls="site-nav"
            onClick={() => setNavOpen(!navOpen)}
          >
            Menu
          </button>
        </div>
        {navOpen && (
          <nav id="site-nav" aria-label="Primary" className="border-t border-border px-6 md:hidden">
            <a href="#how-it-works" onClick={() => setNavOpen(false)} className="flex min-h-11 items-center text-sm text-muted-foreground hover:text-foreground">
              How it works
            </a>
            <a href="#kit" onClick={() => setNavOpen(false)} className="flex min-h-11 items-center text-sm text-muted-foreground hover:text-foreground">
              The kit
            </a>
            <a href="#compare" onClick={() => setNavOpen(false)} className="flex min-h-11 items-center text-sm text-muted-foreground hover:text-foreground">
              Compare
            </a>
          </nav>
        )}
      </header>

      <main id="main">
        {/* Hero — L1 editorial hero, the page's only orchestrated entrance. */}
        <section id="top" className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-24">
          <motion.div
            variants={listVariants}
            initial="hidden"
            animate="show"
            className="grid grid-cols-12 gap-6 lg:gap-8"
          >
            <div className="col-span-12 lg:col-span-7">
              <motion.p
                variants={itemVariants}
                className="text-xs font-medium uppercase tracking-kicker text-muted-foreground"
              >
                Fieldnotes · Trail survey
              </motion.p>
              <motion.h1
                variants={itemVariants}
                className="mt-4 font-display text-5xl font-semibold leading-none tracking-display md:text-6xl lg:text-7xl"
              >
                Notes taken on the trail become the map.
              </motion.h1>
              <motion.p
                variants={itemVariants}
                className="mt-6 max-w-prose text-lg leading-7 text-muted-foreground"
              >
                Fieldnotes is a waterproof paper notebook and a companion
                app. Write a transect by hand on the trail; photograph the
                page and the app turns it into a clean survey map.
              </motion.p>
              <motion.div variants={itemVariants} className="mt-8 flex flex-wrap items-center gap-4">
                <motion.div
                  whileTap={{ scale: 0.97 }}
                  transition={springs.snappy}
                  className="inline-flex"
                >
                  <Button asChild size="lg">
                    <a href="/order">Order the starter kit</a>
                  </Button>
                </motion.div>
                <a
                  href="#how-it-works"
                  className="inline-flex items-center py-3 text-sm font-medium text-primary underline-offset-4 hover:underline"
                >
                  See how a transect becomes a map
                </a>
              </motion.div>
              <motion.p variants={itemVariants} className="mt-4 text-sm text-muted-foreground">
                Starter kit $48 — notebook, pencil, app access, field sleeve.
              </motion.p>
            </div>
            <motion.figure
              variants={itemVariants}
              className="col-span-12 lg:col-span-5"
            >
              <div className="rounded-lg border border-border bg-card p-4">
                <TransectMap />
              </div>
              <figcaption className="mt-2 text-xs leading-4 text-muted-foreground">
                Transect 04, Ridge Trail — drawn in the Fieldnotes notebook,
                exported as a survey map.
              </figcaption>
            </motion.figure>
          </motion.div>
        </section>

        {/* Proof — the product itself: a full-width transect page, then how it works. */}
        <section id="proof" className="border-t border-border px-6 py-12 md:py-16">
          <div className="mx-auto max-w-7xl lg:px-2">
            <h2 className="font-display text-28 font-semibold">
              The proof is the page itself.
            </h2>
            <p className="mt-2 max-w-prose text-base leading-6 text-muted-foreground">
              One photographed notebook page becomes a survey map. Five
              stations, their bearings, and the trail line — nothing is
              retyped, nothing is guessed.
            </p>
            <figure className="mt-8">
              <div className="rounded-lg border border-border bg-card p-4 md:p-6">
                <TransectMap detailed />
              </div>
              <figcaption className="mt-2 text-sm leading-5 text-muted-foreground">
                The same page, exported: stations T1–T5 with bearings,
                ground-cover notes, and the trail line, as GeoJSON, SVG,
                and PDF.
              </figcaption>
            </figure>
            <div id="how-it-works" className="mt-12">
              <h3 className="text-22 font-semibold">How it works</h3>
              <ol className="mt-6 space-y-6">
                <li className="flex gap-4">
                  <span className="w-8 shrink-0 font-display text-28 font-semibold text-primary">
                    1
                  </span>
                  <div>
                    <h4 className="text-lg font-semibold leading-7">Write the transect by hand</h4>
                    <p className="mt-1 max-w-prose text-base leading-6 text-muted-foreground">
                      Rule the station boxes, mark bearings in pencil, and
                      note ground cover as you walk. The paper takes pencil
                      and pen in rain.
                    </p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <span className="w-8 shrink-0 font-display text-28 font-semibold text-primary">
                    2
                  </span>
                  <div>
                    <h4 className="text-lg font-semibold leading-7">Photograph the page</h4>
                    <p className="mt-1 max-w-prose text-base leading-6 text-muted-foreground">
                      The app reads the page corners, straightens the photo,
                      and finds the transect line and the station marks.
                    </p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <span className="w-8 shrink-0 font-display text-28 font-semibold text-primary">
                    3
                  </span>
                  <div>
                    <h4 className="text-lg font-semibold leading-7">Export a clean survey map</h4>
                    <p className="mt-1 max-w-prose text-base leading-6 text-muted-foreground">
                      Stations, bearings, and the trail line export as
                      GeoJSON, SVG, and PDF — ready to file with the survey
                      record.
                    </p>
                  </div>
                </li>
              </ol>
            </div>
          </div>
        </section>

        {/* Features — three different signatures: split, full-width visual, numbered list.
            mist ground (S29): the section's muted base carries the wash. */}
        <section id="features" className="ground ground-mist border-t border-border bg-muted px-6 py-12 md:py-16">
          <div className="mx-auto max-w-7xl lg:px-2">
            <div id="specs" className="grid gap-12 md:grid-cols-2">
              <div>
                <h2 className="font-display text-28 font-semibold">
                  Paper that survives the field.
                </h2>
                <p className="mt-4 max-w-prose text-base leading-6 text-muted-foreground">
                  The notebook is stone paper, not coated pulp: water runs
                  off it, pencil stays legible when the page is wet, and the
                  sheet does not tear along the fold when it is folded back
                  in a pocket. The ruling is printed for transect work —
                  station boxes down the margin, a bearing column, and a
                  dot grid that does not fight the drawing.
                </p>
                <p className="mt-4 max-w-prose text-base leading-6 text-muted-foreground">
                  It opens flat to 180 degrees and stays open on a rock or
                  a knee, so both hands are free for the compass and the
                  pencil.
                </p>
              </div>
              <dl>
                <div className="grid gap-1 border-t border-border py-4 first:border-t-0 first:pt-0">
                  <dt className="text-sm font-medium">Paper</dt>
                  <dd className="text-sm leading-5 text-muted-foreground">
                    120 gsm waterproof stone paper
                  </dd>
                </div>
                <div className="grid gap-1 border-t border-border py-4">
                  <dt className="text-sm font-medium">Pages</dt>
                  <dd className="text-sm leading-5 text-muted-foreground">
                    96, numbered 1–96
                  </dd>
                </div>
                <div className="grid gap-1 border-t border-border py-4">
                  <dt className="text-sm font-medium">Page ruling</dt>
                  <dd className="text-sm leading-5 text-muted-foreground">
                    Transect grid with station boxes and a bearing column
                  </dd>
                </div>
                <div className="grid gap-1 border-t border-border py-4">
                  <dt className="text-sm font-medium">Binding</dt>
                  <dd className="text-sm leading-5 text-muted-foreground">
                    Sewn, opens flat to 180°
                  </dd>
                </div>
                <div className="grid gap-1 border-t border-border py-4">
                  <dt className="text-sm font-medium">Size</dt>
                  <dd className="text-sm leading-5 text-muted-foreground">
                    148 × 210 mm (A5)
                  </dd>
                </div>
                <div className="grid gap-1 border-t border-border py-4">
                  <dt className="text-sm font-medium">Cover</dt>
                  <dd className="text-sm leading-5 text-muted-foreground">
                    Waxed canvas, field green
                  </dd>
                </div>
              </dl>
            </div>

            <figure className="mt-12">
              <div className="rounded-lg border border-border bg-card p-6">
                <p className="font-mono text-sm leading-6">
                  ridge-trail-transect-04.geojson
                </p>
                <p className="font-mono text-sm leading-6">
                  ridge-trail-transect-04.svg
                </p>
                <p className="font-mono text-sm leading-6">
                  ridge-trail-transect-04.pdf
                </p>
                <p className="mt-4 border-t border-border pt-4 text-sm leading-5 text-muted-foreground">
                  5 stations · 5 bearings · 1 trail line · 3 ground-cover
                  notes
                </p>
              </div>
              <figcaption className="mt-2 text-sm leading-5 text-muted-foreground">
                One page, three files. The export keeps station numbers,
                bearings, and the trail line — nothing is retyped.
              </figcaption>
            </figure>

            <div id="kit" className="mt-12">
              <h2 className="font-display text-28 font-semibold">
                What is in the starter kit.
              </h2>
              <ol className="mt-6 space-y-6">
                <li className="flex gap-4">
                  <span className="w-8 shrink-0 font-display text-28 font-semibold text-primary">
                    1
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold leading-7">Fieldnotes notebook</h3>
                    <p className="mt-1 max-w-prose text-base leading-6 text-muted-foreground">
                      96 pages, A5, transect ruling, waxed canvas cover.
                    </p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <span className="w-8 shrink-0 font-display text-28 font-semibold text-primary">
                    2
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold leading-7">Field pencil, 2B, with eraser</h3>
                    <p className="mt-1 max-w-prose text-base leading-6 text-muted-foreground">
                      Soft enough to mark wet stone paper, hard enough to
                      hold a line.
                    </p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <span className="w-8 shrink-0 font-display text-28 font-semibold text-primary">
                    3
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold leading-7">Companion app access, one year</h3>
                    <p className="mt-1 max-w-prose text-base leading-6 text-muted-foreground">
                      Photograph pages, export GeoJSON, SVG, and PDF. One
                      year included with the kit.
                    </p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <span className="w-8 shrink-0 font-display text-28 font-semibold text-primary">
                    4
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold leading-7">Waxed canvas field sleeve</h3>
                    <p className="mt-1 max-w-prose text-base leading-6 text-muted-foreground">
                      Holds the notebook and the pencil, clips to a pack
                      strap.
                    </p>
                  </div>
                </li>
              </ol>
              <p className="mt-6 text-base leading-6">
                Starter kit $48. Replacement notebooks $18.
              </p>
            </div>
          </div>
        </section>

        {/* Compare — a table, not a card grid. */}
        <section id="compare" className="border-t border-border px-6 py-12 md:py-16">
          <div className="mx-auto max-w-7xl lg:px-2">
            <h2 className="font-display text-28 font-semibold">
              Fieldnotes, next to a generic waterproof notebook.
            </h2>
            <p className="mt-2 max-w-prose text-base leading-6 text-muted-foreground">
              The generic column describes the usual waterproof notebook
              sold for field work: coated paper, blank or lined pages, no
              companion app.
            </p>
            <div className="mt-8 overflow-auto rounded-lg border border-border bg-card">
              <table className="w-full text-sm">
                <caption className="sr-only">
                  Comparison of the Fieldnotes notebook system with a generic
                  waterproof notebook
                </caption>
                <thead>
                  <tr className="h-10 border-b border-border text-left text-xs font-medium text-muted-foreground">
                    <th scope="col" className="px-4">Attribute</th>
                    <th scope="col" className="px-4">Fieldnotes</th>
                    <th scope="col" className="px-4">Generic waterproof notebook</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="h-12 border-b border-border last:border-0">
                    <td className="px-4 font-medium">Paper</td>
                    <td className="px-4">120 gsm waterproof stone paper</td>
                    <td className="px-4 text-muted-foreground">Coated paper; weight varies by brand</td>
                  </tr>
                  <tr className="h-12 border-b border-border last:border-0">
                    <td className="px-4 font-medium">Pages</td>
                    <td className="px-4">96, numbered 1–96</td>
                    <td className="px-4 text-muted-foreground">Usually 48–96, often unnumbered</td>
                  </tr>
                  <tr className="h-12 border-b border-border last:border-0">
                    <td className="px-4 font-medium">Page ruling</td>
                    <td className="px-4">Transect grid, station boxes, bearing column</td>
                    <td className="px-4 text-muted-foreground">Blank or lined</td>
                  </tr>
                  <tr className="h-12 border-b border-border last:border-0">
                    <td className="px-4 font-medium">Binding</td>
                    <td className="px-4">Sewn, opens flat to 180°</td>
                    <td className="px-4 text-muted-foreground">Stapled or spiral</td>
                  </tr>
                  <tr className="h-12 border-b border-border last:border-0">
                    <td className="px-4 font-medium">Companion app</td>
                    <td className="px-4">Included — photo to GeoJSON, SVG, PDF</td>
                    <td className="px-4 text-muted-foreground">None included</td>
                  </tr>
                  <tr className="h-12 border-b border-border last:border-0">
                    <td className="px-4 font-medium">Starter price</td>
                    <td className="px-4 tabular-nums">$48 for the kit</td>
                    <td className="px-4 text-muted-foreground tabular-nums">$12–$30 for the notebook alone</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Order — one action, stated once more with its price.
            arcs ground (S29): the page's one centred section — heading
            and button over rings that rise from the bottom edge. The
            section keeps its own padding; the ground's min-height is the
            only height it adds. */}
        <section id="order" className="ground ground-arcs border-t border-border px-6 py-12 md:py-16">
          <div className="mx-auto max-w-7xl text-center lg:px-2">
            <h2 className="font-display text-28 font-semibold">Order the starter kit.</h2>
            <p className="mx-auto mt-2 max-w-prose text-base leading-6 text-muted-foreground">
              One notebook, one pencil, one year of the app, and the field
              sleeve. $48, shipping included in the contiguous United
              States.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <motion.div
                whileTap={{ scale: 0.97 }}
                transition={springs.snappy}
                className="inline-flex"
              >
                <Button asChild size="lg">
                  <a href="/order">Order the starter kit — $48</a>
                </Button>
              </motion.div>
              <a
                href="#compare"
                className="inline-flex items-center py-3 text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                Compare it first
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-muted/40">
        <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4 lg:grid-cols-5">
            <div className="col-span-2 lg:col-span-2">
              <p className="text-base font-semibold">Fieldnotes</p>
              <p className="mt-3 max-w-xs text-sm leading-5 text-muted-foreground">
                A print-first field notebook system for trail surveyors:
                waterproof paper notebooks and an app that turns handwritten
                transect notes into clean survey maps.
              </p>
            </div>
            <nav aria-label="Product">
              <h3 className="text-sm font-medium">Product</h3>
              <ul className="mt-3 space-y-2">
                <li>
                  <a href="#features" className="block py-3 text-sm text-muted-foreground hover:text-foreground">
                    The notebook
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="block py-3 text-sm text-muted-foreground hover:text-foreground">
                    How it works
                  </a>
                </li>
                <li>
                  <a href="#compare" className="block py-3 text-sm text-muted-foreground hover:text-foreground">
                    Compare
                  </a>
                </li>
                <li>
                  <a href="/order" className="block py-3 text-sm text-muted-foreground hover:text-foreground">
                    Order the starter kit
                  </a>
                </li>
              </ul>
            </nav>
            <nav aria-label="Resources">
              <h3 className="text-sm font-medium">Resources</h3>
              <ul className="mt-3 space-y-2">
                <li>
                  <a href="#proof" className="block py-3 text-sm text-muted-foreground hover:text-foreground">
                    The transect map
                  </a>
                </li>
                <li>
                  <a href="#specs" className="block py-3 text-sm text-muted-foreground hover:text-foreground">
                    Paper specification
                  </a>
                </li>
                <li>
                  <a href="#kit" className="block py-3 text-sm text-muted-foreground hover:text-foreground">
                    Starter kit contents
                  </a>
                </li>
              </ul>
            </nav>
            <nav aria-label="Company">
              <h3 className="text-sm font-medium">Company</h3>
              <ul className="mt-3 space-y-2">
                <li>
                  <a href="#top" className="block py-3 text-sm text-muted-foreground hover:text-foreground">
                    Fieldnotes
                  </a>
                </li>
                <li>
                  <a href="#kit" className="block py-3 text-sm text-muted-foreground hover:text-foreground">
                    The starter kit
                  </a>
                </li>
                <li>
                  <a href="/order" className="block py-3 text-sm text-muted-foreground hover:text-foreground">
                    Order
                  </a>
                </li>
              </ul>
            </nav>
          </div>
          <div className="mt-12 flex flex-col gap-2 border-t border-border pt-6 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
            <p>© 2026 Fieldnotes.</p>
            <div className="flex gap-6">
              <a href="/order" className="inline-block py-3 hover:text-foreground">
                Order the starter kit
              </a>
              <a href="#top" className="inline-block py-3 hover:text-foreground">
                Back to top
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
