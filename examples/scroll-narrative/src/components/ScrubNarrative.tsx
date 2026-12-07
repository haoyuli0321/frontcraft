// Scrub narrative — architecture A (one continuous forward long take,
// no connectors) rendered with DOM layers and CSS transforms only.
// No video file is generated or loaded: the pinned stage, the camera
// keyframes, and the beat copy are driven by the scrub engine in
// lib/scrub.ts, with the parameter table from
// patterns/scroll-narrative.md. The choreography recipe demonstrated
// here is the pinned chapter (§8.1 of the pattern): a tall track, a
// sticky pane, and steps that consume slices of the track — generalised
// from three steps to six beats, and driven by the scrub engine instead
// of animation-timeline so the page has one scroll driver, not two.
//
// Reduced motion: no scrub runs. The section renders as a normal
// stacked list with the scene shown once in its finished state
// (pole fully extended, closing camera). That is the still rule.

import { useEffect, useRef, useState } from "react";
import { BEATS, type Beat } from "../data";
import {
  beatAt,
  beatOpacity,
  cameraAt,
  smoothToward,
  trackHeightVh,
  type Camera,
} from "../lib/scrub";

const CAMERAS: Camera[] = BEATS.map((b) => b.camera);

// How far the pole has extended at a global progress value: collapsed
// at the first beat, fully extended by the third (the lock beat).
function shaftAt(progress: number): number {
  return Math.min(1, Math.max(0, (progress * BEATS.length - 0.5) / 2));
}

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

function PoleScene({
  sceneRef,
  farRef,
  nearRef,
  midRef,
  lowRef,
}: {
  sceneRef: React.RefObject<HTMLDivElement | null>;
  farRef: React.RefObject<SVGGElement | null>;
  nearRef: React.RefObject<SVGGElement | null>;
  midRef: React.RefObject<SVGGElement | null>;
  lowRef: React.RefObject<SVGGElement | null>;
}) {
  return (
    <div ref={sceneRef} className="h-full w-full will-change-transform">
      <svg
        viewBox="0 0 600 600"
        role="img"
        aria-label="Trail ridge with the Traverse pole: folded at the start, fully extended by the lock beat"
        className="h-full w-full"
      >
        {/* Sun ring, far ridge, near ridge: parallax layers. */}
        <circle
          cx="480"
          cy="110"
          r="44"
          fill="none"
          strokeWidth="2"
          className="stroke-ring"
        />
        <g ref={farRef}>
          <path
            d="M0 380 L110 260 L210 350 L320 240 L430 360 L520 290 L600 350 L600 600 L0 600 Z"
            className="fill-muted"
          />
        </g>
        <g ref={nearRef}>
          <path
            d="M0 460 L140 360 L260 440 L380 340 L500 450 L600 390 L600 600 L0 600 Z"
            className="fill-accent"
          />
        </g>
        {/* Trail: a dashed line climbing the near ridge. */}
        <path
          d="M60 560 C180 500 240 470 300 430 S420 380 540 330"
          fill="none"
          strokeWidth="3"
          strokeDasharray="10 8"
          className="stroke-primary"
        />
        {/* The pole: grip, then two shaft sections that extend
            downward as the scrub advances (scaleY from the top). */}
        <g>
          <rect x="288" y="96" width="24" height="72" rx="8" className="fill-primary" />
          <rect x="296" y="168" width="8" height="72" className="fill-foreground" />
          <g
            ref={midRef}
            style={{ transformBox: "fill-box", transformOrigin: "top" }}
          >
            <rect x="297" y="240" width="6" height="120" className="fill-foreground" />
          </g>
          <g
            ref={lowRef}
            style={{ transformBox: "fill-box", transformOrigin: "top" }}
          >
            <rect x="298" y="360" width="4" height="120" className="fill-foreground" />
            <path d="M292 480 L306 480 L300 498 Z" className="fill-foreground" />
          </g>
        </g>
        {/* Ground line. */}
        <line x1="0" y1="560" x2="600" y2="560" strokeWidth="2" className="stroke-border" />
      </svg>
    </div>
  );
}

function BeatCopy({ beat }: { beat: Beat }) {
  return (
    <>
      <p className="text-xs font-medium tracking-kicker text-muted-foreground">
        {beat.eyebrow}
      </p>
      <h2 className="mt-4 font-display text-4xl font-semibold leading-none tracking-display text-foreground">
        {beat.title}
      </h2>
      <p className="mt-4 max-w-prose text-base leading-6 text-muted-foreground">
        {beat.body}
      </p>
      {beat.tags.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Specifications">
          {beat.tags.map((tag) => (
            <li
              key={tag}
              className="inline-flex h-6 items-center rounded-full bg-muted px-2 text-xs font-medium text-muted-foreground"
            >
              {tag}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function ScrubNarrative() {
  const [reducedMotion, setReducedMotion] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const sectionRef = useRef<HTMLElement | null>(null);
  const sceneRef = useRef<HTMLDivElement | null>(null);
  const farRef = useRef<SVGGElement | null>(null);
  const nearRef = useRef<SVGGElement | null>(null);
  const midRef = useRef<SVGGElement | null>(null);
  const lowRef = useRef<SVGGElement | null>(null);
  const copyRefs = useRef<Array<HTMLElement | null>>([]);
  const dotRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const statusRef = useRef<HTMLParagraphElement | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReducedMotion(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const section = sectionRef.current;
    if (!section) return;

    let displayed = 0;
    let target = 0;
    let raf = 0;
    let running = false;

    const apply = () => {
      const camera = cameraAt(displayed, CAMERAS);
      const shaft = shaftAt(displayed);
      if (sceneRef.current) {
        sceneRef.current.style.transform = `translate(${camera.x}%, ${camera.y}%) scale(${camera.scale}) rotate(${camera.rotate}deg)`;
      }
      if (farRef.current) {
        farRef.current.style.transform = `translateX(${displayed * -24}px)`;
      }
      if (nearRef.current) {
        nearRef.current.style.transform = `translateX(${displayed * -56}px)`;
      }
      if (midRef.current) {
        midRef.current.style.transform = `scaleY(${clamp01(shaft * 2)})`;
      }
      if (lowRef.current) {
        lowRef.current.style.transform = `scaleY(${clamp01(shaft * 2 - 1)})`;
      }
      copyRefs.current.forEach((el, i) => {
        if (!el) return;
        const opacity = beatOpacity(displayed, i, BEATS.length);
        el.style.opacity = String(opacity);
        el.style.transform = `translateY(${(1 - opacity) * 8}px)`;
      });
      const { index } = beatAt(displayed, BEATS.length);
      dotRefs.current.forEach((dot, i) => {
        if (!dot) return;
        const active = i === index;
        if (active) {
          dot.setAttribute("aria-current", "true");
        } else {
          dot.removeAttribute("aria-current");
        }
        // The active dot's fill lives in the token file
        // (.beat-dot-active), not in an arbitrary variant.
        dot.classList.toggle("beat-dot-active", active);
      });
      if (statusRef.current) {
        statusRef.current.textContent = `Beat ${index + 1} of ${BEATS.length}: ${BEATS[index].title}`;
      }
    };

    const tick = () => {
      displayed = smoothToward(displayed, target);
      if (Math.abs(target - displayed) < 0.0005) {
        displayed = target;
      }
      apply();
      if (displayed !== target) {
        raf = requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    const measure = () => {
      const rect = section.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      target = total > 0 ? clamp01(-rect.top / total) : 0;
      if (!running) {
        running = true;
        raf = requestAnimationFrame(tick);
      }
    };

    // One passive scroll listener: it only records the target. The
    // rAF loop owns every write, and seeks are coalesced by the 0.18
    // smoothing step — no new seek is queued while one is settling.
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
      cancelAnimationFrame(raf);
    };
  }, [reducedMotion]);

  const jumpToBeat = (index: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const top =
      section.getBoundingClientRect().top +
      window.scrollY +
      (index / BEATS.length) *
        (section.getBoundingClientRect().height - window.innerHeight);
    window.scrollTo({ top, behavior: "auto" });
  };

  // Still state: the finished composition, no scrub, no sticky pin.
  // Every beat reads in order; the pole is shown fully extended.
  if (reducedMotion) {
    return (
      <section aria-label="The Traverse, in six moves" className="border-t border-border px-6 py-12 md:py-16">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-medium tracking-kicker text-muted-foreground">
            The story, at rest
          </p>
          <h2 className="mt-4 font-display text-4xl font-semibold leading-none tracking-display text-foreground">
            The Traverse, in six moves
          </h2>
          <figure className="mt-8">
            <div className="mx-auto aspect-square max-w-xl">
              <PoleScene
                sceneRef={sceneRef}
                farRef={farRef}
                nearRef={nearRef}
                midRef={midRef}
                lowRef={lowRef}
              />
            </div>
            <figcaption className="mt-2 text-xs text-muted-foreground">
              The Traverse pole fully extended on the trail ridge — the
              finished composition of the scrub narrative.
            </figcaption>
          </figure>
          <ol className="mt-8 divide-y divide-border border-y border-border">
            {BEATS.map((beat) => (
              <li key={beat.title} className="py-6">
                <article>
                  <BeatCopy beat={beat} />
                </article>
              </li>
            ))}
          </ol>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      aria-label="The Traverse, in six moves"
      className="border-t border-border"
      style={{ height: `${trackHeightVh(BEATS.length)}vh` }}
    >
      <div className="sticky top-0 h-dvh overflow-hidden">
        <div className="relative mx-auto h-full max-w-7xl px-6 lg:px-8">
          {/* Scene: the camera layer. Full stage width on a phone, top
              three fifths only, so the copy below it never sits over
              the trail line; right 7/12 on desktop, beside the copy
              column. Overflow is clipped so a zoomed camera never
              bleeds over the copy column. */}
          <div className="absolute inset-x-6 top-0 h-3/5 overflow-hidden md:inset-y-0 md:right-8 md:left-5/12 md:h-auto">
            <PoleScene
              sceneRef={sceneRef}
              farRef={farRef}
              nearRef={nearRef}
              midRef={midRef}
              lowRef={lowRef}
            />
          </div>
          {/* Copy: pinned-chapter steps, one slice of the track each.
              The articles stack in one grid cell; the rAF loop drives
              their opacity and translateY only. */}
          <div className="absolute inset-x-6 bottom-28 grid items-end md:inset-x-0 md:top-0 md:bottom-0 md:left-6 md:w-5/12 md:items-center">
            {BEATS.map((beat, i) => (
              <article
                key={beat.title}
                ref={(el) => {
                  copyRefs.current[i] = el;
                }}
                className="col-start-1 row-start-1"
                style={{ opacity: i === 0 ? 1 : 0 }}
              >
                <BeatCopy beat={beat} />
              </article>
            ))}
          </div>
        </div>
        {/* Beat navigation: real buttons that scroll to each beat. */}
        <div className="absolute inset-x-0 bottom-6 flex flex-col items-center gap-2">
          <p
            ref={statusRef}
            aria-live="off"
            className="text-xs text-muted-foreground"
          >
            Beat 1 of 6: Fits the side pocket
          </p>
          <div className="flex items-center gap-2" role="group" aria-label="Jump to a beat">
            {BEATS.map((beat, i) => (
              <button
                key={beat.title}
                ref={(el) => {
                  dotRefs.current[i] = el;
                }}
                type="button"
                aria-label={`Go to beat ${i + 1}: ${beat.title}`}
                onClick={() => jumpToBeat(i)}
                className="flex min-h-11 min-w-11 items-center justify-center rounded-md text-sm font-medium text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
