import { Carousel, type Slide } from "./components/Carousel";

// Meridian Press — a fictional letterpress studio. The numbers below
// are the studio's own list, dated 2026-12-07 in the facts section
// and in the footer: four prints, editions of 25–60, $45.00–$140.00.
// No customers, no testimonials, no claims about the real world.
const SLIDES: Slide[] = [
  {
    title: "First Light",
    technique: "Linocut, two colours",
    edition: 40,
    price: 85,
    figureClass: "bg-card text-foreground",
    motifClass: "bg-primary",
    note: "Two colours, pulled by hand on the studio's 1962 press.",
  },
  {
    title: "Low Tide",
    technique: "Woodcut, three colours",
    edition: 30,
    price: 120,
    figureClass: "bg-muted text-foreground",
    motifClass: "bg-accent",
    note: "Three blocks, one for each tide mark.",
  },
  {
    title: "Field Notes",
    technique: "Letterpress, one colour",
    edition: 60,
    price: 45,
    figureClass: "bg-primary text-primary-foreground",
    motifClass: "bg-primary-foreground",
    note: "Set in 12-point type, printed on 300 gsm cotton.",
  },
  {
    title: "Night Shift",
    technique: "Screenprint, two colours",
    edition: 25,
    price: 140,
    figureClass: "bg-accent text-accent-foreground",
    motifClass: "bg-accent-foreground",
    note: "Two passes, dried overnight between colours.",
  },
];

export default function App() {
  return (
    <div className="min-h-dvh bg-background font-sans text-foreground">
      <a
        href="#series"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:text-primary-foreground"
      >
        Skip to the winter series
      </a>

      <header className="border-b border-border">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <p className="font-display text-22 font-semibold leading-7">
            Meridian Press
          </p>
          <nav aria-label="Main" className="flex items-center gap-1">
            <a
              href="#series"
              className="flex min-h-11 items-center rounded-md px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Series
            </a>
            <a
              href="#facts"
              className="flex min-h-11 items-center rounded-md px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Facts
            </a>
            <a
              href="#visit"
              className="flex min-h-11 items-center rounded-md px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Visit
            </a>
          </nav>
        </div>
      </header>

      <main>
        <section className="px-6 py-16 md:py-24">
          <div className="mx-auto max-w-5xl">
            <p className="text-xs font-medium uppercase tracking-kicker text-muted-foreground">
              Meridian Press
            </p>
            <h1 className="mt-4 max-w-3xl font-display text-4xl font-semibold leading-10 tracking-display md:text-6xl md:leading-16">
              Four prints from the winter series
            </h1>
            <p className="mt-4 max-w-prose text-base leading-7 text-muted-foreground">
              One series, four prints, each pulled by hand in the
              studio.
            </p>
            <div className="mt-8 flex items-center gap-4">
              <a
                href="/order"
                className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Order the winter series
              </a>
              <a
                href="#facts"
                className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                See the facts
              </a>
            </div>
          </div>
        </section>

        <section id="series" className="border-t border-border px-6 py-12 md:py-16">
          <div className="mx-auto max-w-5xl">
            <h2 className="font-display text-28 font-semibold leading-9">
              Winter series
            </h2>
            <p className="mt-2 text-base leading-7 text-muted-foreground">
              Four prints, one slide at a time. The buttons, the dots,
              the arrow keys, and a drag all move it; autoplay stays
              off until Play is pressed.
            </p>
            <div className="mt-8">
              <Carousel slides={SLIDES} label="Winter series" />
            </div>
            <p className="mt-4 text-xs leading-5 text-muted-foreground">
              The studio&apos;s own list, 2026-12-07. Editions and
              prices are the winter series list; no print is
              reprinted once its edition sells out.
            </p>
          </div>
        </section>

        <section
          id="facts"
          className="border-t border-border bg-muted px-6 py-12 md:py-16"
        >
          <div className="mx-auto max-w-5xl">
            <h2 className="font-display text-28 font-semibold leading-9">
              The series, in brief
            </h2>
            <dl className="mt-8 divide-y divide-border border-y border-border">
              <div className="grid gap-1 py-4 md:grid-cols-facts">
                <dt className="text-sm font-medium text-foreground">Paper</dt>
                <dd className="text-sm leading-6 text-muted-foreground">
                  300 gsm cotton, one sheet per print.
                </dd>
              </div>
              <div className="grid gap-1 py-4 md:grid-cols-facts">
                <dt className="text-sm font-medium text-foreground">Ink</dt>
                <dd className="text-sm leading-6 text-muted-foreground">
                  One to three colours per print, mixed in the studio.
                </dd>
              </div>
              <div className="grid gap-1 py-4 md:grid-cols-facts">
                <dt className="text-sm font-medium text-foreground">
                  Edition
                </dt>
                <dd className="text-sm leading-6 text-muted-foreground">
                  25 to 60 per print, numbered by hand.
                </dd>
              </div>
              <div className="grid gap-1 py-4 md:grid-cols-facts">
                <dt className="text-sm font-medium text-foreground">
                  Printed
                </dt>
                <dd className="text-sm leading-6 text-muted-foreground">
                  December 2026, Meridian Press studio.
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <section id="visit" className="px-6 py-8 md:py-12">
          <div className="mx-auto max-w-5xl">
            <h2 className="font-display text-28 font-semibold leading-9">
              Visit the press
            </h2>
            <p className="mt-2 max-w-prose text-base leading-7 text-muted-foreground">
              14 Press Lane, Northgate. Open Thursday to Saturday,
              10:00 to 18:00.{" "}
              <a
                href="mailto:studio@meridianpress.example"
                className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Write to the studio
              </a>
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-border px-6 py-8">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-muted-foreground">
            © 2026 Meridian Press
          </p>
          <p className="text-sm text-muted-foreground">
            Printed in the studio.
          </p>
        </div>
      </footer>
    </div>
  );
}
