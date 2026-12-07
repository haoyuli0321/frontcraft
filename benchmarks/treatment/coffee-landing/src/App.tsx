import { useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { itemVariants, listVariants, springs } from "./lib/motion";
import { Button } from "./components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./components/ui/dialog";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";
import { RoastSpecCard } from "./components/RoastSpecCard";
import { SubscribeDialog } from "./components/SubscribeDialog";
import { coffees, faqs, formatUsd, plans } from "./data";

/* Northwind Coffee — landing page.
   Layout signatures, one per section (patterns/layouts.md):
   hero L1 asymmetric grid · numbered 3-step list · comparison table ·
   two-column split + definition list · comparison table with Tabs ·
   definition-list FAQ · sitemap footer L8. Zero card grids. */

/* M1 — button press feedback: snappy spring, scale only, 0.97. */
function Pressable({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      whileTap={reduceMotion ? undefined : { scale: 0.97 }}
      transition={springs.snappy}
      className="inline-block"
    >
      {children}
    </motion.div>
  );
}

/* M4 — one scroll reveal, once, on the section directly below the hero. */
function Reveal({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.section
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10%" }}
      transition={{ duration: reduceMotion ? 0.2 : 0.4, ease: "easeOut" }}
      className="border-y border-border bg-muted px-6 py-12 md:py-16"
    >
      {children}
    </motion.section>
  );
}

function CheckIcon({ className = "mx-auto h-4 w-4 text-primary" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

const STEPS = [
  {
    n: "1",
    title: "Roasted Monday",
    body: "Three single-origin coffees, roasted in 12 kg batches at the Portland roastery. Nothing is roasted before Monday, nothing sits in a warehouse.",
  },
  {
    n: "2",
    title: "Shipped Tuesday",
    body: "Your bag leaves the roastery the day after roasting, with the roast date printed on the label. It arrives while the coffee is still at its peak.",
  },
  {
    n: "3",
    title: "Brewed your way",
    body: "Whole bean, or ground to order for your brewer — pour-over, French press, or espresso. The grind is set when you order, not before.",
  },
];

const ROASTS = [
  {
    name: "Light",
    body: "Roasted to first crack. Bright acidity, floral and fruit notes, the origin speaks first. Best as pour-over.",
  },
  {
    name: "Medium",
    body: "Developed past first crack. Balanced sweetness and acidity, caramel and cocoa. The all-rounder — good in any brewer.",
  },
  {
    name: "Dark",
    body: "Roasted into second crack. Low acidity, heavy body, dark chocolate and smoke. Built for French press and milk drinks.",
  },
];

export default function App() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [planId, setPlanId] = useState(plans[1].id);
  const [period, setPeriod] = useState<"monthly" | "biweekly">("monthly");

  function startWith(plan: string) {
    setPlanId(plan);
    setDialogOpen(true);
  }

  /* Mobile navigation — the same four in-page links as the desktop nav,
     in a Radix Dialog (the primitive owns the overlay, Escape, and focus
     return). A link closes the menu and jumps to its section. */
  const MENU_LINKS = [
    { href: "#coffees", label: "Coffees" },
    { href: "#how", label: "How it works" },
    { href: "#plans", label: "Plans" },
    { href: "#faq", label: "FAQ" },
  ];

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:min-h-11 focus:rounded-md focus:bg-background focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:ring-2 focus:ring-ring"
      >
        Skip to content
      </a>

      <header className="border-b border-border">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-6 lg:px-8">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label="Open menu"
            onClick={() => setMenuOpen(true)}
          >
            <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <line x1="4" x2="20" y1="6" y2="6" />
              <line x1="4" x2="20" y1="12" y2="12" />
              <line x1="4" x2="20" y1="18" y2="18" />
            </svg>
          </Button>
          {/* Wordmark padded to a 44px hit area (min-h-11): the text is
              24px tall, the link is 44px. */}
          <a
            href="#top"
            className="inline-flex min-h-11 items-center font-display text-base font-semibold tracking-tight"
          >
            Northwind Coffee
          </a>
          <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
            <a href="#coffees" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              Coffees
            </a>
            <a href="#how" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              How it works
            </a>
            <a href="#plans" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              Plans
            </a>
            <a href="#faq" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              FAQ
            </a>
          </nav>
          <div className="ml-auto">
            <Button size="sm" onClick={() => startWith(plans[1].id)}>
              Subscribe
            </Button>
          </div>
        </div>
      </header>

      {/* Mobile navigation menu (Radix Dialog, below md only). */}
      <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
        <DialogContent className="max-w-72 p-4">
          <DialogHeader>
            <DialogTitle>Menu</DialogTitle>
            <DialogDescription>Sections on this page</DialogDescription>
          </DialogHeader>
          <nav aria-label="Mobile">
            <ul className="space-y-1">
              {MENU_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </DialogContent>
      </Dialog>

      <main id="main-content">
        {/* Hero — L1 asymmetric grid, the only centred-free section with a display heading.
            M3: one orchestrated entrance, 5 items, last starts at 0.34s (budget 0.5s). */}
        <section id="top" className="mx-auto max-w-7xl px-6 py-12 lg:px-8 lg:py-20">
          <motion.div
            variants={listVariants}
            initial="hidden"
            animate="show"
            className="grid grid-cols-12 items-center gap-6 lg:gap-8"
          >
            <div className="col-span-12 lg:col-span-6">
              <motion.p
                variants={itemVariants}
                className="text-sm font-medium tracking-wide text-muted-foreground"
              >
                Roasted in small batches, shipped the week it is roasted
              </motion.p>
              <motion.h1
                variants={itemVariants}
                className="mt-4 font-display text-4xl font-semibold leading-none tracking-display text-foreground md:text-5xl"
              >
                Coffee roasted on Monday, in your cup by Friday.
              </motion.h1>
              <motion.p variants={itemVariants} className="mt-6 max-w-prose text-base leading-7 text-muted-foreground">
                Northwind roasts three single-origin coffees a week in 12 kg batches and ships
                them the day after roasting. One bag, two bags, or three — whole bean or ground
                to order for your brewer.
              </motion.p>
              <motion.div variants={itemVariants} className="mt-8 flex flex-wrap items-center gap-4">
                <Pressable>
                  <Button size="lg" onClick={() => startWith(plans[1].id)}>
                    Start your subscription
                  </Button>
                </Pressable>
                <a
                  href="#coffees"
                  className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  See this month's coffees
                </a>
              </motion.div>
            </div>
            <motion.figure variants={itemVariants} className="col-span-12 max-w-md lg:col-span-6">
              <RoastSpecCard />
              <figcaption className="mt-2 text-sm text-muted-foreground">
                Roast 04 specification — Yirgacheffe, Ethiopia, light roast, 250 g, roasted
                2026-12-01.
              </figcaption>
            </motion.figure>
          </motion.div>
        </section>

        {/* Proof — the product itself: how a bag reaches you. M4 reveal, once. */}
        <Reveal>
          <div id="how" className="mx-auto max-w-7xl scroll-mt-16">
            <h2 className="text-28 font-semibold tracking-tight text-foreground">
              How a bag reaches you
            </h2>
            <ol className="mt-8 grid gap-8 md:grid-cols-3">
              {STEPS.map((step) => (
                <li key={step.n}>
                  <p aria-hidden="true" className="font-display text-28 font-semibold text-primary">
                    {step.n}
                  </p>
                  <h3 className="mt-2 text-base font-semibold text-foreground">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>

        {/* This month's coffees — comparison table, not a card grid. */}
        <section className="mx-auto max-w-7xl px-6 py-8 md:py-12 lg:px-8">
          <div id="coffees" className="scroll-mt-16">
            <h2 className="text-28 font-semibold tracking-tight text-foreground">
              This month's coffees
            </h2>
            <p className="mt-2 max-w-prose text-base leading-7 text-muted-foreground">
              Three single origins, roasted 2026-12-01. Every bag is 250 g and carries its roast
              date on the label.
            </p>
            <div className="mt-8 overflow-x-auto rounded-lg border border-border">
              <Table>
                <TableCaption className="sr-only">
                  The three coffees roasted this month, with origin, altitude, roast level, tasting
                  notes, and price per 250 g bag.
                </TableCaption>
                <TableHeader>
                  <TableRow>
                    <TableHead scope="col" className="text-sm">Coffee</TableHead>
                    <TableHead scope="col" className="text-sm">Origin</TableHead>
                    <TableHead scope="col" className="text-sm">Altitude</TableHead>
                    <TableHead scope="col" className="text-sm">Roast</TableHead>
                    <TableHead scope="col" className="text-sm">Tasting notes</TableHead>
                    <TableHead scope="col" className="text-right text-sm">Price / 250 g</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {coffees.map((coffee) => (
                    <TableRow key={coffee.name}>
                      <TableCell className="font-medium">{coffee.name}</TableCell>
                      <TableCell>{coffee.origin}</TableCell>
                      <TableCell className="tabular-nums">{coffee.altitude}</TableCell>
                      <TableCell>{coffee.roast}</TableCell>
                      <TableCell>{coffee.notes}</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatUsd(coffee.priceCents)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </section>

        {/* Roast and grind — two-column split, text left, definition list right. */}
        <section className="border-t border-border">
          <div id="roast" className="mx-auto grid max-w-7xl scroll-mt-16 gap-12 px-6 py-12 md:grid-cols-2 md:py-16 lg:px-8">
            <div>
              <h2 className="text-28 font-semibold tracking-tight text-foreground">
                Roast and grind, decided by you
              </h2>
              <p className="mt-4 max-w-prose text-base leading-7 text-muted-foreground">
                The same bean tastes different at each roast level, and a grind that suits a
                pour-over chokes an espresso machine. Pick the roast when you order, and tell us
                your brewer — the grind is set for that brewer, that shipment.
              </p>
              <p className="mt-4 max-w-prose text-base leading-7 text-muted-foreground">
                If you are not sure where to start, order the medium roast. It is the roast the
                roastery drinks at home.
              </p>
            </div>
            {/* arbitrary: grid-cols-[120px_1fr] — definition-list label column is a fixed 120px
                per patterns/layouts.md L4 (240px there; 120px here because roast names are
                one word); no scale step expresses a fixed px label column. */}
            <dl className="divide-y divide-border border-y border-border">
              {ROASTS.map((roast) => (
                <div key={roast.name} className="grid gap-1 py-4 md:grid-cols-[120px_1fr]">
                  <dt className="text-sm font-medium text-foreground">{roast.name}</dt>
                  <dd className="text-sm leading-6 text-muted-foreground">{roast.body}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Plans — comparison table (L5) with a billing Tabs toggle.
            Below md the table becomes a stacked list, one plan per section
            (L5 mobile rule) — the table is never shrunk to 320px. */}
        <section className="border-t border-border">
          <div id="plans" className="mx-auto max-w-5xl scroll-mt-16 px-6 py-8 md:py-12">
            <h2 className="text-28 font-semibold tracking-tight text-foreground">Plans</h2>
            <p className="mt-2 max-w-prose text-base leading-7 text-muted-foreground">
              One price per shipment, shipping included. Pause or cancel anytime, with no fee.
            </p>
            <Tabs
              value={period}
              onValueChange={(value) => setPeriod(value as "monthly" | "biweekly")}
              className="mt-6"
            >
              <TabsList aria-label="Shipment frequency">
                <TabsTrigger value="monthly">Monthly</TabsTrigger>
                <TabsTrigger value="biweekly">Every two weeks</TabsTrigger>
              </TabsList>
              <TabsContent value="monthly">
                <p className="mt-4 text-sm text-muted-foreground">
                  One shipment a month. The price below is per shipment — and per month.
                </p>
              </TabsContent>
              <TabsContent value="biweekly">
                <p className="mt-4 text-sm text-muted-foreground">
                  Two shipments a month. The price below is per shipment; your monthly total is
                  twice the shipment price.
                </p>
              </TabsContent>
            </Tabs>
            {/* Stacked plan list below md (L5 mobile rule). */}
            <div className="mt-8 grid gap-8 md:hidden">
              {plans.map((plan) => (
                <div key={plan.id} className="border-t border-border pt-6">
                  <p className="text-base font-semibold text-foreground">{plan.name}</p>
                  <p className="mt-1 font-display text-28 font-semibold tabular-nums text-foreground">
                    {formatUsd(plan.monthlyCents)}
                    <span className="font-sans text-sm font-normal text-muted-foreground">
                      {" "}
                      per shipment
                      {period === "biweekly" && ` · ${formatUsd(plan.monthlyCents * 2)} a month`}
                    </span>
                  </p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{plan.blurb}</p>
                  <ul className="mt-4 space-y-2">
                    {plan.features.map((feature) => (
                      <li key={feature.text} className="flex items-center gap-2 text-sm text-muted-foreground">
                        {feature.included ? (
                          <>
                            <CheckIcon className="h-4 w-4 shrink-0 text-primary" />
                            <span>{feature.text}</span>
                          </>
                        ) : (
                          <>
                            <span aria-hidden="true" className="w-4 text-center">—</span>
                            <span>{feature.text}</span>
                          </>
                        )}
                      </li>
                    ))}
                  </ul>
                  <Button
                    variant={plan.id === "two-bags" ? "default" : "outline"}
                    className="mt-4 h-10 w-full"
                    onClick={() => startWith(plan.id)}
                  >
                    Choose {plan.name}
                  </Button>
                </div>
              ))}
            </div>
            {/* arbitrary: w-[40%] / w-[20%] — plan comparison table column widths from
                patterns/layouts.md L5 (feature column 40%, plan columns 20% each);
                no scale step expresses a 40/20 table split. */}
            <div className="mt-8 hidden overflow-x-auto md:block">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th scope="col" className="w-[40%] pb-4 text-left font-normal text-muted-foreground">
                      Compare plans
                    </th>
                    {plans.map((plan) => (
                      <th
                        key={plan.id}
                        scope="col"
                        className={
                          plan.id === "two-bags"
                            ? "w-[20%] bg-muted pb-4 text-center"
                            : "w-[20%] pb-4 text-center"
                        }
                      >
                        <p className="text-base font-semibold text-foreground">{plan.name}</p>
                        <p className="mt-1 font-display text-28 font-semibold tabular-nums text-foreground">
                          {formatUsd(plan.monthlyCents)}
                        </p>
                        <p className="text-sm font-normal text-muted-foreground">
                          per shipment
                          {period === "biweekly" &&
                            ` · ${formatUsd(plan.monthlyCents * 2)} a month`}
                        </p>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {plans[0].features.map((feature, index) => (
                    <tr key={feature.text} className="h-11 border-t border-border">
                      <td className="text-muted-foreground">{feature.text}</td>
                      {plans.map((plan) => (
                        <td
                          key={plan.id}
                          className={
                            plan.id === "two-bags" ? "bg-muted text-center" : "text-center"
                          }
                        >
                          {plan.features[index].included ? (
                            <>
                              <CheckIcon />
                              <span className="sr-only">Included</span>
                            </>
                          ) : (
                            <span aria-hidden="true" className="text-muted-foreground">—</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr className="border-t border-border">
                    <td />
                    {plans.map((plan) => (
                      <td
                        key={plan.id}
                        className={plan.id === "two-bags" ? "bg-muted pt-4" : "pt-4"}
                      >
                        <Button
                          variant={plan.id === "two-bags" ? "default" : "outline"}
                          className="h-10 w-full"
                          onClick={() => startWith(plan.id)}
                        >
                          Choose {plan.name}
                        </Button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-6 text-sm text-muted-foreground">
              Prices exclude tax. Cancel anytime.
            </p>
          </div>
        </section>

        {/* FAQ — definition list, real questions, short answers. Two-column
            split: heading and intro left, the six questions right. */}
        <section className="mx-auto max-w-7xl px-6 py-12 md:py-16 lg:px-8">
          <div id="faq" className="grid scroll-mt-16 gap-12 md:grid-cols-2">
            <div>
              <h2 className="text-28 font-semibold tracking-tight text-foreground">FAQ</h2>
              <p className="mt-4 max-w-prose text-base leading-7 text-muted-foreground">
                Roast dates, grind, shipping, and pausing — answered from the
                roast schedule and the plan terms on this page.
              </p>
            </div>
            <dl className="divide-y divide-border border-y border-border">
              {faqs.map((faq) => (
                <div key={faq.q} className="py-4">
                  <dt className="text-base font-semibold text-foreground">{faq.q}</dt>
                  <dd className="mt-2 text-sm leading-6 text-muted-foreground">{faq.a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Order — one line, one primary action, one text link, and what
            happens after you subscribe. */}
        <section className="border-t border-border">
          <div className="mx-auto grid max-w-7xl gap-12 px-6 py-12 md:grid-cols-2 lg:px-8">
            <div>
              <h2 className="text-28 font-semibold tracking-tight text-foreground">
                Start with one bag.
              </h2>
              <p className="mt-2 max-w-prose text-base leading-7 text-muted-foreground">
                The One bag plan is {formatUsd(plans[0].monthlyCents)} a shipment. Change coffees, change the grind, or cancel
                — all from your account page.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Pressable>
                  <Button size="lg" onClick={() => startWith(plans[0].id)}>
                    Start your subscription
                  </Button>
                </Pressable>
                <a
                  href="#faq"
                  className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  Read the FAQ first
                </a>
              </div>
            </div>
            <div>
              <h3 className="text-base font-semibold text-foreground">After you subscribe</h3>
              <dl className="mt-4 divide-y divide-border border-y border-border">
                <div className="py-4">
                  <dt className="text-sm font-medium text-foreground">Pick your plan</dt>
                  <dd className="mt-1 text-sm leading-6 text-muted-foreground">
                    One, two, or three 250 g bags per shipment, from{" "}
                    {formatUsd(plans[0].monthlyCents)}.
                  </dd>
                </div>
                <div className="py-4">
                  <dt className="text-sm font-medium text-foreground">Choose each shipment</dt>
                  <dd className="mt-1 text-sm leading-6 text-muted-foreground">
                    Pick from the month's three coffees, whole bean or ground to order for your
                    brewer.
                  </dd>
                </div>
                <div className="py-4">
                  <dt className="text-sm font-medium text-foreground">Pause or cancel anytime</dt>
                  <dd className="mt-1 text-sm leading-6 text-muted-foreground">
                    From your account page, with no fee — a paused subscription keeps your member
                    price.
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </section>
      </main>

      {/* Footer — L8 sitemap. */}
      <footer className="border-t border-border bg-muted">
        <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4 lg:grid-cols-5">
            <div className="col-span-2 lg:col-span-2">
              <p className="text-base font-semibold text-foreground">Northwind Coffee</p>
              <p className="mt-3 max-w-xs text-sm leading-6 text-muted-foreground">
                Three single-origin coffees a week, roasted on Monday in Portland and shipped on
                Tuesday.
              </p>
            </div>
            <nav aria-label="Shop">
              <h3 className="text-sm font-medium text-foreground">Shop</h3>
              <ul className="mt-3 space-y-2">
                <li><a href="#coffees" className="inline-flex min-h-11 items-center text-sm text-muted-foreground hover:text-foreground">This month's coffees</a></li>
                <li><a href="#plans" className="inline-flex min-h-11 items-center text-sm text-muted-foreground hover:text-foreground">Plans</a></li>
                <li><a href="#roast" className="inline-flex min-h-11 items-center text-sm text-muted-foreground hover:text-foreground">Roast and grind</a></li>
              </ul>
            </nav>
            <nav aria-label="How it works">
              <h3 className="text-sm font-medium text-foreground">How it works</h3>
              <ul className="mt-3 space-y-2">
                <li><a href="#how" className="inline-flex min-h-11 items-center text-sm text-muted-foreground hover:text-foreground">Roast to door</a></li>
                <li><a href="#faq" className="inline-flex min-h-11 items-center text-sm text-muted-foreground hover:text-foreground">FAQ</a></li>
              </ul>
            </nav>
            <nav aria-label="Subscribe">
              <h3 className="text-sm font-medium text-foreground">Subscribe</h3>
              <ul className="mt-3 space-y-2">
                <li><a href="#plans" className="inline-flex min-h-11 items-center text-sm text-muted-foreground hover:text-foreground">Compare plans</a></li>
                <li><a href="#top" className="inline-flex min-h-11 items-center text-sm text-muted-foreground hover:text-foreground">Back to top</a></li>
              </ul>
            </nav>
          </div>
          <div className="mt-12 flex flex-col gap-2 border-t border-border pt-6 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
            <p>© 2026 Northwind Coffee</p>
            <p>All coffees, prices, and dates on this page are fictional demo data.</p>
          </div>
        </div>
      </footer>

      <SubscribeDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        planId={planId}
        onPlanChange={setPlanId}
      />
    </div>
  );
}
