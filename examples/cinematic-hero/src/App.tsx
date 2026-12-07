import { useEffect, useRef, useState } from "react";

/* Dune & Tide — a small inn on the north shore, demonstrated as a
   cinematic hero (patterns/cinematic-hero.md). The Hero's motion is
   a procedural canvas seascape: flat bands, a sun disc, three wave
   lines, no video file, no audio track. The canvas proves the
   checkable part of the contract — the still twin, the pause
   control, the reduced-motion still, the one-effect budget. What it
   does not prove (real video compression, a video file's transfer
   size) is stated in CHECKS.md. */

type HeroMode = "motion" | "paused" | "still";

type SeaPalette = {
  sky: string;
  sun: string;
  deep: string;
  foam: string;
  sand: string;
};

/* Canvas colours come from the token file's --sea-* properties, read with
   getComputedStyle. No colour literals live in this file. */
function readSeaPalette(): SeaPalette {
  const styles = getComputedStyle(document.documentElement);
  const read = (name: string) => styles.getPropertyValue(name).trim();
  return {
    sky: read("--sea-sky"),
    sun: read("--sea-sun"),
    deep: read("--sea-deep"),
    foam: read("--sea-foam"),
    sand: read("--sea-sand"),
  };
}

/* One frame of the seascape at time t (milliseconds). Flat bands
   only — a picture of a sky is not a gradient wash (S01). */
function drawSeascape(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  palette: SeaPalette,
) {
  const horizon = h * 0.4;
  const shore = h * 0.82;

  ctx.fillStyle = palette.sky;
  ctx.fillRect(0, 0, w, horizon);

  /* Low sun, 06:40. */
  ctx.fillStyle = palette.sun;
  ctx.beginPath();
  ctx.arc(w * 0.56, h * 0.3, w * 0.07, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = palette.deep;
  ctx.fillRect(0, horizon, w, shore - horizon);

  /* Light on the water under the sun, drifting with the swell. */
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = palette.sun;
  const lightX = w * 0.5 + Math.sin(t * 0.0006) * w * 0.01;
  ctx.fillRect(lightX, horizon, w * 0.12, shore - horizon);
  ctx.globalAlpha = 1;

  /* Three wave lines, each one sine out of phase with the others. */
  ctx.strokeStyle = palette.foam;
  ctx.lineWidth = Math.max(2, w * 0.003);
  const waveYs = [0.5, 0.62, 0.74];
  waveYs.forEach((frac, i) => {
    const baseY = h * frac;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 8) {
      const y =
        baseY + Math.sin(x * 0.02 + t * 0.001 + i * 1.7) * h * 0.012;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  });

  ctx.fillStyle = palette.sand;
  ctx.fillRect(0, shore, w, h - shore);
}

function SeascapeCanvas({ mode }: { mode: HeroMode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phaseRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const palette = readSeaPalette();
    let raf = 0;
    let last = 0;

    const render = (t: number) => {
      const dpr = window.devicePixelRatio || 1;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (width === 0 || height === 0) return;
      if (
        canvas.width !== Math.round(width * dpr) ||
        canvas.height !== Math.round(height * dpr)
      ) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawSeascape(ctx, width, height, t, palette);
    };

    const onResize = () => render(mode === "still" ? 0 : phaseRef.current);
    window.addEventListener("resize", onResize);

    if (mode === "motion") {
      const loop = (now: number) => {
        if (last === 0) last = now;
        phaseRef.current += now - last;
        last = now;
        render(phaseRef.current);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    } else if (mode === "still") {
      /* The still twin is frame 0 of the same scene. */
      phaseRef.current = 0;
      render(0);
    }
    /* Paused: draw nothing, the last frame stays on the canvas. */

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [mode]);

  return (
    <canvas
      ref={canvasRef}
      className="aspect-4/3 w-full"
      role="img"
      aria-label="A procedural seascape: a low sun over a calm sea, three wave lines, sand in the foreground. No footage."
    />
  );
}

const ROOMS: [string, string, string, string][] = [
  ["Dune Room", "2", "Garden side", "$140.00"],
  ["Tide Room", "2", "Sea side", "$180.00"],
  ["Family Room", "4", "Two beds", "$220.00"],
];

export default function App() {
  const [mode, setMode] = useState<HeroMode>("motion");
  const [reduced, setReduced] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  /* Under reduced motion the hero is the still frame and the
     controls are not rendered: there is nothing to pause. */
  const effectiveMode: HeroMode = reduced ? "still" : mode;
  const running = effectiveMode === "motion";

  return (
    <div className="min-h-dvh bg-background font-sans text-foreground">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:text-primary-foreground"
      >
        Skip to the main content
      </a>
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <p className="font-display text-22 font-semibold">
            Dune &amp; Tide
          </p>
          <nav aria-label="Sections">
            <ul className="flex flex-wrap gap-1">
              {[
                ["Rooms", "#rooms"],
                ["Visit", "#visit"],
              ].map(([label, href]) => (
                <li key={href}>
                  <a
                    href={href}
                    className="rounded-md px-3 py-3 text-sm text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <main id="main">
        <section
          className="mx-auto grid max-w-5xl md:grid-cols-2"
          aria-labelledby="page-title"
        >
          <div className="bg-background px-4 py-16 sm:px-6 md:py-24">
            <p className="text-xs font-medium uppercase tracking-kicker text-muted-foreground">
              North shore
            </p>
            <h1
              id="page-title"
              className="mt-4 font-display text-4xl font-semibold leading-none tracking-display text-foreground md:text-5xl"
            >
              A small inn on the north shore
            </h1>
            <p className="mt-4 max-w-prose text-base leading-6 text-muted-foreground">
              Twelve rooms above a working beach. The sea is the view,
              and the tide sets the hours: boats leave at first light,
              the kitchen closes at nine.
            </p>
            <p className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href="/book"
                className="inline-flex min-h-11 items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Book a room
              </a>
              <a
                href="#rooms"
                className="inline-flex min-h-11 items-center rounded-md px-3 py-2 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                See the rates
              </a>
            </p>
          </div>
          <figure className="px-4 pb-8 sm:px-6 md:px-0 md:pb-0">
            <div className="relative">
              <SeascapeCanvas mode={effectiveMode} />
              {!reduced && (
                <button
                  type="button"
                  onClick={() =>
                    setMode((m) => (m === "motion" ? "paused" : "motion"))
                  }
                  aria-label={running ? "Pause motion" : "Play motion"}
                  aria-pressed={!running}
                  className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {/* 32px solid disc, 12px from the bottom-right of the
                      media (patterns/cinematic-hero.md §4). The button
                      itself is 44px so the tap target passes check 9. */}
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    {running ? (
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <rect x="3" y="2" width="3.5" height="12" />
                        <rect x="9.5" y="2" width="3.5" height="12" />
                      </svg>
                    ) : (
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path d="M4 2.5v11l9-5.5-9-5.5Z" />
                      </svg>
                    )}
                  </span>
                </button>
              )}
            </div>
            <figcaption className="mt-2 text-xs leading-4 text-muted-foreground">
              North shore, 06:40, 2026-12-07. Procedural scene; no
              footage.
              {reduced && " Motion off — showing the still frame."}
            </figcaption>
            {!reduced && (
              <p className="mt-2">
                <button
                  type="button"
                  onClick={() =>
                    setMode((m) => (m === "still" ? "motion" : "still"))
                  }
                  className="inline-flex min-h-11 items-center rounded-md border border-border bg-card px-3 py-2 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {mode === "still"
                    ? "Resume the motion"
                    : "Show the still frame"}
                </button>
              </p>
            )}
          </figure>
        </section>

        <section
          id="rooms"
          className="mx-auto max-w-5xl px-4 py-12 sm:px-6 md:py-16"
          aria-labelledby="rooms-title"
        >
          <h2
            id="rooms-title"
            className="font-display text-28 font-semibold"
          >
            Rooms
          </h2>
          <p className="mt-3 max-w-prose text-base leading-6 text-muted-foreground">
            Three rooms, each with its own side of the house. Rates
            are the inn&apos;s own list, 2026-12-07, per night.
          </p>
          <table className="mt-6 w-full border-t border-border text-left text-sm">
            <caption className="sr-only">
              Rooms with sleeps, side, and rate per night
            </caption>
            <thead>
              <tr className="border-b border-border text-xs font-semibold text-muted-foreground">
                <th scope="col" className="py-3 pr-2 font-medium">
                  Room
                </th>
                <th scope="col" className="py-3 pr-2 font-medium tabular-nums">
                  Sleeps
                </th>
                <th scope="col" className="py-3 pr-2 font-medium">
                  Side
                </th>
                <th scope="col" className="py-3 text-right font-medium tabular-nums">
                  Night
                </th>
              </tr>
            </thead>
            <tbody>
              {ROOMS.map(([room, sleeps, side, night]) => (
                <tr key={room} className="border-b border-border">
                  <td className="py-3 pr-2 font-medium">{room}</td>
                  <td className="py-3 pr-2 tabular-nums">{sleeps}</td>
                  <td className="py-3 pr-2 text-muted-foreground">{side}</td>
                  <td className="py-3 text-right font-mono text-xs tabular-nums">
                    {night}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section
          id="visit"
          className="mx-auto max-w-5xl px-4 py-12 sm:px-6 md:py-16"
          aria-labelledby="visit-title"
        >
          <h2
            id="visit-title"
            className="font-display text-28 font-semibold"
          >
            Visit
          </h2>
          <div className="mt-6 grid gap-8 sm:grid-cols-2">
            <div>
              <h3 className="text-base font-semibold">Getting here</h3>
              <p className="mt-2 max-w-prose text-base leading-6 text-muted-foreground">
                12 Shore Road, North District. The bus from the town
                station stops at the beach gate, a four-minute walk
                from the door.
              </p>
            </div>
            <div>
              <h3 className="text-base font-semibold">Good to know</h3>
              <p className="mt-2 max-w-prose text-base leading-6 text-muted-foreground">
                Check-in from 15:00, check-out by 11:00. Dogs are
                welcome in the Dune Room. The tide table for the week
                is at the desk.
              </p>
            </div>
          </div>
        </section>

        <section
          className="mx-auto max-w-5xl border-t border-border px-4 py-12 sm:px-6 md:py-16"
          aria-labelledby="close-title"
        >
          <h2
            id="close-title"
            className="font-display text-28 font-semibold"
          >
            Book a room
          </h2>
          <p className="mt-3 max-w-prose text-base leading-6 text-muted-foreground">
            Twelve rooms, one shore. Book the room that faces the
            water, and the morning starts with the tide.
          </p>
          <p className="mt-6">
            <a
              href="/book"
              className="inline-flex min-h-11 items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Book a room
            </a>
          </p>
        </section>
      </main>

      <footer className="border-t border-border py-8">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <p className="text-sm leading-5 text-muted-foreground">
            Dune &amp; Tide, 12 Shore Road, North District. Rates are
            the inn&apos;s own list, 2026-12-07.
          </p>
        </div>
      </footer>
    </div>
  );
}
