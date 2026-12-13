import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Button } from "./components/ui/button";
import ScrubNarrative from "./components/ScrubNarrative";
import { itemVariants, listVariants, springs } from "./lib/motion";

// Northline — scroll-narrative example.
// One product, one audience, one primary action: Order the Traverse.
// Sections, each with a different layout signature:
// hero (left-aligned copy, one primary button + text link) → scrub
// narrative (the page's single Hero effect: six beats in a pinned
// stage, patterns/scroll-narrative.md) → spec (definition list) →
// close (single action) → footer (sitemap).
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
            Northline
          </a>
          <nav aria-label="Primary" className="ml-auto hidden items-center gap-6 md:flex">
            <a href="#story" className="block py-3 text-sm text-muted-foreground hover:text-foreground">
              The story
            </a>
            <a href="#spec" className="block py-3 text-sm text-muted-foreground hover:text-foreground">
              Spec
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
            <a href="#story" onClick={() => setNavOpen(false)} className="flex min-h-11 items-center text-sm text-muted-foreground hover:text-foreground">
              The story
            </a>
            <a href="#spec" onClick={() => setNavOpen(false)} className="flex min-h-11 items-center text-sm text-muted-foreground hover:text-foreground">
              Spec
            </a>
          </nav>
        )}
      </header>

      <main id="main">
        {/* Hero — the page's only orchestrated entrance. */}
        <section id="top" className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-24">
          <motion.div
            variants={listVariants}
            initial="hidden"
            animate="show"
            className="max-w-3xl"
          >
            <motion.p
              variants={itemVariants}
              className="text-xs font-medium uppercase tracking-kicker text-muted-foreground"
            >
              Northline · Traverse pole
            </motion.p>
            <motion.h1
              variants={itemVariants}
              className="mt-4 font-display text-5xl font-semibold leading-none tracking-display text-foreground md:text-6xl"
            >
              One pole for the whole climb.
            </motion.h1>
            <motion.p
              variants={itemVariants}
              className="mt-6 max-w-prose text-lg leading-7 text-muted-foreground"
            >
              The Traverse folds flat for the approach, locks with one
              click for the climb, and carries you from the trailhead to
              the summit. Scroll through the six moves below to see it
              open.
            </motion.p>
            <motion.div variants={itemVariants} className="mt-8 flex flex-wrap items-center gap-4">
              <motion.div
                whileTap={{ scale: 0.97 }}
                transition={springs.snappy}
                className="inline-flex"
              >
                <Button asChild size="lg">
                  <a href="/order">Order the Traverse</a>
                </Button>
              </motion.div>
              <a
                href="#story"
                className="inline-flex items-center py-3 text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                See the six moves
              </a>
            </motion.div>
          </motion.div>
        </section>

        {/* Scrub narrative — the page's single Hero effect. */}
        <div id="story">
          <ScrubNarrative />
        </div>

        {/* Spec — a calm section between the narrative and the close.
            Definition list, not a card grid. */}
        <section id="spec" className="border-t border-border bg-muted px-6 py-12 md:py-16">
          <div className="mx-auto max-w-7xl lg:px-8">
            <h2 className="font-display text-28 font-semibold text-foreground">
              Spec
            </h2>
            <p className="mt-2 max-w-prose text-base leading-7 text-muted-foreground">
              The Traverse specification, as shipped with every pole.
            </p>
            <dl className="mt-8 divide-y divide-border border-y border-border">
              {[
                { k: "Folded length", v: "38 cm — fits a pack side pocket" },
                { k: "Weight", v: "210 g per pole" },
                { k: "Sections", v: "3, locking with an audible click" },
                { k: "Grip", v: "Cork, shaped for a full hand" },
                { k: "Tip", v: "Carbide, for rock and root" },
                { k: "Price", v: "$86, trail case included" },
              ].map((row) => (
                <div key={row.k} className="grid gap-1 py-4 md:grid-cols-12">
                  <dt className="text-sm font-medium text-foreground md:col-span-2">{row.k}</dt>
                  <dd className="text-sm text-muted-foreground md:col-span-10">{row.v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Close — one line, one action. */}
        <section className="px-6 py-12 md:py-16">
          <div className="mx-auto max-w-7xl lg:px-8">
            <h2 className="font-display text-28 font-semibold text-foreground">
              Take the Traverse
            </h2>
            <p className="mt-2 max-w-prose text-base leading-7 text-muted-foreground">
              One pole, six moves, and the whole climb.
            </p>
            <div className="mt-6">
              <Button asChild size="lg">
                <a href="/order">Order the Traverse — $86</a>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border px-6 py-8">
        <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-3 lg:px-8">
          <div>
            <p className="font-display text-lg font-semibold tracking-tight">Northline</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Folding poles for steep ground.
            </p>
          </div>
          <nav aria-label="Product">
            <p className="text-sm font-medium text-foreground">Product</p>
            <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
              <li><a href="#story" className="block py-3 hover:text-foreground">The story</a></li>
              <li><a href="#spec" className="block py-3 hover:text-foreground">Spec</a></li>
              <li><a href="/order" className="block py-3 hover:text-foreground">Order</a></li>
            </ul>
          </nav>
          <div>
            <p className="text-sm font-medium text-foreground">About this page</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              A demonstration of the scroll-narrative pattern: one
              scrubbed story, six beats, no video file. The pole, the
              ridge, and the numbers are the fictional product&apos;s
              own specification.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
