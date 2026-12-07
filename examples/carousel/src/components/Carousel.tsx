import { useCallback, useEffect, useRef, useState } from "react";
import {
  motion,
  useAnimationControls,
  useReducedMotion,
} from "motion/react";
import { springs } from "../lib/motion";

// One slide: a figure (a flat colour field with a display numeral and
// the print's title) and a caption naming the subject. The numbers are
// the studio's own list, dated 2026-12-07 in the page's facts section.
export type Slide = {
  title: string;
  technique: string;
  edition: number;
  price: number;
  // Token background + foreground pair for the figure, e.g.
  // "bg-card text-foreground". The pair is recorded per slide so the
  // contrast is the token pair, computed once (see CHECKS.md §4).
  figureClass: string;
  // Flat disc motif in the middle of the figure: one solid token
  // surface, the print's single graphic element. It is decorative
  // (aria-hidden) — the slide's content is the numeral, the title,
  // and the caption below. Its centre sits at one third of the
  // figure height: dead centre would touch the title on a narrow
  // (16/9, short) figure.
  motifClass: string;
  note: string;
};

// patterns/carousel.md §5: autoplay interval ≥ 5s.
const AUTOPLAY_MS = 5000;

// The page's one shared money formatter (§2.10): $85.00, never $85.
const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function ChevronLeftIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="currentColor"
    >
      <rect x="3" y="2" width="3.5" height="12" rx="1" />
      <rect x="9.5" y="2" width="3.5" height="12" rx="1" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="currentColor"
    >
      <path d="M4 2.5v11c0 .8.9 1.3 1.6.9l8-5.5c.6-.4.6-1.4 0-1.8l-8-5.5C4.9 1.2 4 1.7 4 2.5Z" />
    </svg>
  );
}

export function Carousel({
  slides,
  label,
}: {
  slides: Slide[];
  label: string;
}) {
  const reduceMotion = useReducedMotion();
  const controls = useAnimationControls();
  const viewportRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [index, setIndex] = useState(0);
  const [autoplay, setAutoplay] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const count = slides.length;

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  // Manual navigation clamps at the ends (prev is disabled on the
  // first slide, next on the last); autoplay wraps (S31). Manual
  // navigation also stops autoplay until Play is pressed again.
  const go = useCallback(
    (next: number) => {
      setIndex(Math.min(Math.max(next, 0), count - 1));
      setAutoplay(false);
    },
    [count],
  );

  // One step, one spring. Under reduced motion the switch is instant.
  useEffect(() => {
    controls.start({
      x: -index * width,
      transition: reduceMotion ? { duration: 0 } : springs.smooth,
    });
  }, [index, width, controls, reduceMotion]);

  // Autoplay: off by default; paused on hover, focus-within, drag,
  // hidden tab, and reduced motion. The timer never starts by itself.
  useEffect(() => {
    if (!autoplay || reduceMotion || hovering || focused || dragging)
      return;
    const t = window.setInterval(() => {
      if (document.hidden) return;
      setIndex((i) => (i + 1) % count);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(t);
  }, [autoplay, reduceMotion, hovering, focused, dragging, count]);

  // Focus-within tracking: onBlur fires on every focus change inside
  // the carousel, so only clear when focus actually leaves the section.
  const handleBlur = (e: React.FocusEvent) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setFocused(false);
    }
  };

  return (
    <section
      aria-label={label}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocus={() => setFocused(true)}
      onBlur={handleBlur}
      // Keyboard support lives on the section, not the viewport:
      // the viewport holds only slides (no focusable element), and
      // the keys must work from the controls, which are siblings
      // of the viewport. On the viewport the handler never fired
      // (caught by a CDP key test: ArrowRight from the Next button
      // stayed on the slide; after this move it advances).
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(index - 1);
        if (e.key === "ArrowRight") go(index + 1);
        if (e.key === "Home") go(0);
        if (e.key === "End") go(count - 1);
      }}
    >
      <div
        ref={viewportRef}
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
        className="overflow-hidden"
      >
        <motion.div
          animate={controls}
          drag={reduceMotion ? false : "x"}
          dragConstraints={{
            left:
              index === count - 1 ? -index * width : -(index + 1) * width,
            right: index === 0 ? 0 : -(index - 1) * width,
          }}
          dragMomentum={false}
          dragElastic={0.05}
          onDragStart={() => setDragging(true)}
          onDragEnd={(_event, info) => {
            setDragging(false);
            if (info.offset.x < -width / 2 && index < count - 1) {
              go(index + 1);
            } else if (info.offset.x > width / 2 && index > 0) {
              go(index - 1);
            } else {
              controls.start({
                x: -index * width,
                transition: reduceMotion ? { duration: 0 } : springs.smooth,
              });
            }
          }}
          className="flex gap-6"
        >
          {slides.map((s, i) => (
            <article
              key={s.title}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}: ${s.title}`}
              inert={i !== index}
              className="carousel-slide overflow-hidden rounded-lg border bg-card"
            >
              <div
                className={`carousel-figure relative flex flex-col justify-between overflow-hidden p-6 ${s.figureClass}`}
              >
                <div
                  aria-hidden="true"
                  className={`absolute left-1/2 top-1/3 aspect-square w-1/4 -translate-x-1/2 -translate-y-1/2 rounded-full ${s.motifClass}`}
                />
                <p className="relative font-display text-5xl font-semibold leading-none tracking-display">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="relative font-display text-28 font-semibold leading-9">
                  {s.title}
                </h3>
              </div>
              <div className="border-t border-border p-4">
                <p className="text-sm leading-6 text-foreground">
                  {s.technique} · Edition of {s.edition}
                </p>
                <p className="mt-1 font-mono text-sm leading-6 text-foreground">
                  {money.format(s.price)}
                </p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  {s.note}
                </p>
              </div>
            </article>
          ))}
        </motion.div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-label="Previous slide"
          disabled={index === 0}
          onClick={() => go(index - 1)}
          className="flex h-11 w-11 items-center justify-center rounded-md border border-border bg-background text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50"
        >
          <ChevronLeftIcon />
        </button>
        <button
          type="button"
          aria-label="Next slide"
          disabled={index === count - 1}
          onClick={() => go(index + 1)}
          className="flex h-11 w-11 items-center justify-center rounded-md border border-border bg-background text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50"
        >
          <ChevronRightIcon />
        </button>
        {slides.map((s, i) => (
          <button
            key={s.title}
            type="button"
            aria-label={`Go to slide ${i + 1}: ${s.title}`}
            aria-current={i === index || undefined}
            onClick={() => go(i)}
            className="flex h-11 w-11 items-center justify-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full ${i === index ? "bg-primary" : "bg-border"}`}
            />
          </button>
        ))}
        <p aria-live="polite" className="ml-1 text-sm text-muted-foreground">
          {index + 1} of {count}
        </p>
        {!reduceMotion && (
          <button
            type="button"
            aria-label={autoplay ? "Pause autoplay" : "Play autoplay"}
            aria-pressed={autoplay}
            onClick={() => setAutoplay((v) => !v)}
            className="ml-auto flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {/* 32px solid disc (M15). The disc sits in the control row
                with the other controls; a carousel with no control row
                falls back to the M15 placement, 12px from the
                bottom-right of the media. The button itself is 44px
                so the tap target passes check 9. */}
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
              {autoplay ? <PauseIcon /> : <PlayIcon />}
            </span>
          </button>
        )}
      </div>
    </section>
  );
}
