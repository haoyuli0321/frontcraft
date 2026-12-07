import { AnimatePresence, motion } from "motion/react";
import {
  Children,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { overlayVariants } from "../lib/motion";

// DeckStage — the deck-stage controller (patterns/deck-stage.md §6).
// Fixed 1920x1080 stage, scaled as a whole; class-based switching;
// keyboard navigation; controls overlay; speaker-notes broadcast;
// slidechange CustomEvent; ?slide= persistence; noscale capture mode.
const DESIGN_W = 1920;
const DESIGN_H = 1080;
const OVERLAY_HIDE_MS = 1800;

type Reason = "init" | "keyboard" | "click" | "tap" | "api";

function readInitialIndex(total: number): number {
  const raw = new URLSearchParams(window.location.search).get("slide");
  const n = raw === null ? Number.NaN : Number.parseInt(raw, 10);
  if (Number.isNaN(n)) return 0;
  return Math.min(Math.max(n - 1, 0), Math.max(total - 1, 0));
}

export function DeckStage({
  children,
  noscale = false,
}: {
  children: ReactNode;
  noscale?: boolean;
}) {
  const slides = Children.toArray(children);
  const total = slides.length;
  const [index, setIndex] = useState(() => readInitialIndex(total));
  const [scale, setScale] = useState({ factor: 1, x: 0, y: 0 });
  const [overlayVisible, setOverlayVisible] = useState(true);
  const stageRef = useRef<HTMLDivElement>(null);
  const hideTimer = useRef<number | null>(null);
  const navRef = useRef<{ reason: Reason; previous: number }>({
    reason: "init",
    previous: -1,
  });

  const showOverlay = useCallback(() => {
    setOverlayVisible(true);
    if (hideTimer.current !== null) window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => {
      setOverlayVisible(false);
    }, OVERLAY_HIDE_MS);
  }, []);

  // Scale the whole stage to fit the viewport (patterns/deck-stage.md §2).
  useEffect(() => {
    if (noscale) return;
    const fit = () => {
      const factor = Math.min(
        window.innerWidth / DESIGN_W,
        window.innerHeight / DESIGN_H,
      );
      setScale({
        factor,
        x: (window.innerWidth - DESIGN_W * factor) / 2,
        y: (window.innerHeight - DESIGN_H * factor) / 2,
      });
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [noscale]);

  // Broadcast every navigation: postMessage for notes renderers, and a
  // slidechange CustomEvent (bubbles, composed) with the full detail.
  useEffect(() => {
    const { reason, previous } = navRef.current;
    window.postMessage({ slideIndexChanged: index }, "*");
    stageRef.current?.dispatchEvent(
      new CustomEvent("slidechange", {
        detail: {
          index,
          previousIndex: previous,
          total,
          slide: stageRef.current?.querySelector(
            `[data-deck-slide="${index}"]`,
          ),
          previousSlide:
            previous >= 0
              ? stageRef.current?.querySelector(
                  `[data-deck-slide="${previous}"]`,
                )
              : null,
          reason,
        },
        bubbles: true,
        composed: true,
      }),
    );
  }, [index, total]);

  const goTo = useCallback(
    (next: number, reason: Reason) => {
      const clamped = Math.min(Math.max(next, 0), total - 1);
      if (clamped === index) {
        showOverlay();
        return;
      }
      navRef.current = { reason, previous: index };
      setIndex(clamped);
      try {
        window.history.replaceState(null, "", `?slide=${clamped + 1}`);
      } catch {
        // History is unavailable (for example in a sandboxed embed):
        // navigation still works, only persistence is lost.
      }
      showOverlay();
    },
    [index, total, showOverlay],
  );

  // Keyboard navigation (patterns/deck-stage.md §6). Ignored while typing.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (
        t &&
        (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))
      )
        return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key;
      if (key === "ArrowRight" || key === "PageDown" || key === " " || key === "Spacebar") {
        goTo(index + 1, "keyboard");
      } else if (key === "ArrowLeft" || key === "PageUp") {
        goTo(index - 1, "keyboard");
      } else if (key === "Home") {
        goTo(0, "keyboard");
      } else if (key === "End") {
        goTo(total - 1, "keyboard");
      } else if (key === "r" || key === "R") {
        goTo(0, "keyboard");
      } else if (/^[0-9]$/.test(key)) {
        const n = key === "0" ? 9 : Number.parseInt(key, 10) - 1;
        if (n < total) goTo(n, "keyboard");
      } else {
        return;
      }
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goTo, index, total]);

  // Overlay: visible on mount and on pointer movement, fades after idle.
  useEffect(() => {
    showOverlay();
    const onMove = () => showOverlay();
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMove);
      if (hideTimer.current !== null) window.clearTimeout(hideTimer.current);
    };
  }, [showOverlay]);

  const transform = noscale
    ? "none"
    : `translate(${scale.x}px, ${scale.y}px) scale(${scale.factor})`;

  return (
    <div className="deck-viewport">
      <div
        ref={stageRef}
        className="deck-stage"
        role="region"
        aria-label="Presentation deck"
        style={{ transform }}
      >
        {slides.map((slide, i) => (
          <section
            key={i}
            className={`slide${i === index ? " active visible" : ""}`}
            data-deck-slide={i}
            aria-label={`Slide ${i + 1} of ${total}`}
          >
            {slide}
          </section>
        ))}
      </div>

      {/* Tap zones: touch devices only (CSS hides them on fine pointers). */}
      <div
        className="deck-tapzone deck-tapzone--back"
        aria-hidden="true"
        onClick={() => goTo(index - 1, "tap")}
      />
      <div
        className="deck-tapzone deck-tapzone--fwd"
        aria-hidden="true"
        onClick={() => goTo(index + 1, "tap")}
      />

      <div className="deck-controls">
        <AnimatePresence>
          {overlayVisible && (
            <motion.div
              variants={overlayVariants}
              initial="hidden"
              animate="show"
              exit="exit"
              role="toolbar"
              aria-label="Deck controls"
            >
            <div className="flex items-center gap-1 rounded-md bg-primary p-1 text-primary-foreground shadow-lg">
              <button
                type="button"
                className="inline-flex h-11 min-w-11 items-center justify-center rounded-full px-2 text-sm font-medium hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="Previous slide"
                title="Previous (←)"
                onClick={() => goTo(index - 1, "click")}
              >
                <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M10 3 5 8l5 5" />
                </svg>
              </button>
              <span className="min-w-14 px-2 text-center font-mono text-sm tabular-nums" aria-live="polite">
                {index + 1}
                <span className="mx-1 opacity-50">/</span>
                {total}
              </span>
              <button
                type="button"
                className="inline-flex h-11 min-w-11 items-center justify-center rounded-full px-2 text-sm font-medium hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="Next slide"
                title="Next (→)"
                onClick={() => goTo(index + 1, "click")}
              >
                <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 3l5 5-5 5" />
                </svg>
              </button>
              <span className="mx-1 h-4 w-px bg-white/20" aria-hidden="true" />
              <button
                type="button"
                className="inline-flex h-11 items-center gap-2 rounded-md px-3 text-sm font-medium hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="Reset to first slide"
                title="Reset (R)"
                onClick={() => goTo(0, "click")}
              >
                Reset
                <kbd className="inline-flex h-4 min-w-4 items-center justify-center rounded bg-white/15 px-1 font-mono text-xs">
                  R
                </kbd>
              </button>
            </div>
          </motion.div>
        )}
        </AnimatePresence>
      </div>
    </div>
  );
}
