import { DECK_FACTS, formatInt } from "../data";

// Three slides, three densities — the deck's own subject is the deck:
// every number on these slides is a frontcraft repo fact (December 2026),
// stated with its source on slide 2. Slide 1 is speaker-led (one idea),
// slide 2 is reading-first (a table), slide 3 is a mixed close (3 points).

function SlideChrome({ n, total }: { n: number; total: number }) {
  return (
    <div className="absolute bottom-12 right-20">
      <span className="deck-page-number">
        {n} / {total}
      </span>
    </div>
  );
}

function SlideFoot({ children }: { children: React.ReactNode }) {
  return (
    <p className="deck-small absolute bottom-12 left-20 text-muted-foreground">
      {children}
    </p>
  );
}

// Slide 1 — title, speaker-led: one idea, large type, generous space.
export function TitleSlide({ total }: { total: number }) {
  return (
    <div className="flex h-full flex-col justify-center px-20">
      <p className="deck-kicker reveal text-muted-foreground">
        frontcraft · presentation deck
      </p>
      <h1 className="deck-display reveal mt-8 text-foreground">
        One stage.
        <br />
        Every slide{" "}
        <span className="text-deck-signal">the same size.</span>
      </h1>
      <p className="deck-body reveal mt-8 max-w-5xl text-muted-foreground">
        A fixed 1920 by 1080 stage, scaled as a whole. The deck never
        reflows — on a laptop, on a projector, on a phone.
      </p>
      <p className="deck-small reveal mt-12 text-muted-foreground">
        Example deck · December 2026
      </p>
      <SlideChrome n={1} total={total} />
    </div>
  );
}

// Slide 2 — reading-first: a self-contained table, every number sourced.
export function StageNumbersSlide({ total }: { total: number }) {
  return (
    <div className="flex h-full flex-col justify-center px-20">
      <p className="deck-kicker reveal text-muted-foreground">
        02 · The contract
      </p>
      <h2 className="deck-title reveal mt-6 text-foreground">
        The stage, in numbers
      </h2>
      <div className="deck-rule reveal mt-6" aria-hidden="true" />
      <table className="reveal mt-12 w-full border-collapse text-left">
        <caption className="sr-only">
          The fixed-stage contract: stage size, scale formula, density
          caps, entrance timing, and print behaviour
        </caption>
        <thead>
          <tr className="border-b-2 border-border">
            <th className="deck-body py-4 pr-8 font-semibold text-foreground">
              Property
            </th>
            <th className="deck-body py-4 font-semibold text-foreground">
              Value
            </th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-border">
            <td className="deck-body py-4 pr-8 text-foreground">Stage size</td>
            <td className="deck-body py-4 text-muted-foreground">
              1920 × 1080, fixed
            </td>
          </tr>
          <tr className="border-b border-border">
            <td className="deck-body py-4 pr-8 text-foreground">Scale factor</td>
            <td className="deck-body py-4 font-mono text-muted-foreground">
              min(vw / 1920, vh / 1080)
            </td>
          </tr>
          <tr className="border-b border-border">
            <td className="deck-body py-4 pr-8 text-foreground">
              Density caps
            </td>
            <td className="deck-body py-4 text-muted-foreground">
              Speaker-led 1–3 points · reading-first 4–8
            </td>
          </tr>
          <tr className="border-b border-border">
            <td className="deck-body py-4 pr-8 text-foreground">
              Anti-slop rules
            </td>
            <td className="deck-body py-4 text-muted-foreground">
              {formatInt(DECK_FACTS.antiSlopRules)} rules, S01–S28
            </td>
          </tr>
          <tr className="border-b border-border">
            <td className="deck-body py-4 pr-8 text-foreground">
              Safe deck presets
            </td>
            <td className="deck-body py-4 text-muted-foreground">
              {formatInt(DECK_FACTS.safePresets)} presets
            </td>
          </tr>
          <tr>
            <td className="deck-body py-4 pr-8 text-foreground">Print</td>
            <td className="deck-body py-4 text-muted-foreground">
              One slide per page
            </td>
          </tr>
        </tbody>
      </table>
      <SlideFoot>
        Source: patterns/deck-stage.md and
        skills/presentation-deck/SKILL.md, December 2026.
      </SlideFoot>
      <SlideChrome n={2} total={total} />
    </div>
  );
}

// Slide 3 — close, mixed density: three numbered takeaways, one line each.
export function ClosingSlide({ total }: { total: number }) {
  const takeaways = [
    {
      n: "01",
      title: "Same size, every time",
      body: "One 1920 by 1080 canvas. No reflow, no breakpoints inside the stage.",
    },
    {
      n: "02",
      title: "Density is a decision",
      body: "Speaker-led takes 1–3 points; reading-first takes 4–8. Count before adding.",
    },
    {
      n: "03",
      title: "Print is free",
      body: "One slide per page, no export step. The print rules are part of the stage.",
    },
  ];
  return (
    <div className="flex h-full flex-col justify-center px-20">
      <p className="deck-kicker reveal text-muted-foreground">
        03 · Close
      </p>
      <h2 className="deck-title reveal mt-6 text-foreground">
        What the stage buys you
      </h2>
      <div className="deck-rule reveal mt-6" aria-hidden="true" />
      <ol className="mt-12 space-y-10">
        {takeaways.map((t) => (
          <li key={t.n} className="reveal flex items-start gap-8">
            <span className="deck-numeral shrink-0 text-deck-signal" aria-hidden="true">
              {t.n}
            </span>
            <div>
              <h3 className="deck-body font-semibold text-foreground">
                {t.title}
              </h3>
              <p className="deck-body mt-1 text-muted-foreground">{t.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="deck-body reveal mt-12 text-foreground">
        Start with the purpose, pick a density, then pick a style.
      </p>
      <SlideChrome n={3} total={total} />
    </div>
  );
}
