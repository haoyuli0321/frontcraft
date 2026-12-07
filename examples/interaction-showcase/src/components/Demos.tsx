import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, motion, type TargetAndTransition } from "motion/react";
import { stations, walkersTodayTotal, maxTideHeightM, type TideStation } from "../data";
import {
  formatHeight,
  formatMinutes,
  tideNow,
  timeToMinutes,
} from "../lib/tide";
import {
  getItemVariants,
  getListVariants,
  springs,
  useDemoReducedMotion,
} from "../lib/motion";
import { cn } from "../lib/utils";
import { Button } from "./ui/button";
import { TideVisual } from "./TideVisual";
import { Badge } from "./ui/badge";
import {
  Dialog,
  DialogClose,
  DialogCloseButton,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { CountUp } from "./CountUp";
import { formatWhole } from "../lib/utils";

/** The first turn of the given kind after "now" in the station's list. */
function nextTurnOfKind(
  station: TideStation,
  kind: "High" | "Low",
  now: Date,
) {
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  return station.turns.find(
    (turn) =>
      turn.kind === kind &&
      timeToMinutes(turn.time) + (turn.tomorrow ? 1440 : 0) > nowMinutes,
  );
}

function DemoCard({
  id,
  recipe,
  title,
  description,
  children,
  className,
}: {
  id: string;
  recipe: string;
  title: string;
  description: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <article
      id={id}
      className={cn(
        "min-w-0 rounded-lg border border-border bg-card p-6",
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline">{recipe}</Badge>
        <h3 className="text-base font-semibold text-foreground">{title}</h3>
      </div>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
      <div className="mt-4 rounded-md bg-muted p-4">{children}</div>
    </article>
  );
}

/** M1 — button press feedback: snappy spring, scale only. */
function ButtonPressDemo() {
  const [presses, setPresses] = useState(0);
  const reduceMotion = useDemoReducedMotion();
  return (
    <DemoCard
      id="demo-m1"
      recipe="M1"
      title="Button press"
      description="Press confirms with a 4% compression on the snappy spring. Hover only changes the background; the 2% lift is the page's single hover scale."
    >
      <motion.div
        whileTap={reduceMotion ? undefined : { scale: 0.96 }}
        whileHover={reduceMotion ? undefined : { scale: 1.02 }}
        transition={springs.snappy}
        className="inline-block"
      >
        <Button onClick={() => setPresses((count) => count + 1)}>
          Save this walk
        </Button>
      </motion.div>
      <p className="mt-3 text-sm text-muted-foreground" aria-live="polite">
        Pressed {presses} {presses === 1 ? "time" : "times"}.
      </p>
    </DemoCard>
  );
}

/** M2 — dialog entrance with a faster 0.15s exit, on the Radix Dialog. */
function DialogDemo({ now }: { now: Date }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const reduceMotion = useDemoReducedMotion();
  const station = stations[0];
  const current = tideNow(station, now);
  const nextHigh = nextTurnOfKind(station, "High", now);
  const nextLow = nextTurnOfKind(station, "Low", now);

  function handleOpenChange(next: boolean) {
    setDialogOpen(next);
    if (!next) setSaved(false);
  }

  const enter = reduceMotion
    ? { opacity: 0 }
    : { opacity: 0, y: 16, scale: 0.98 };
  const entered = reduceMotion
    ? { opacity: 1 }
    : { opacity: 1, y: 0, scale: 1 };
  const exited: TargetAndTransition = reduceMotion
    ? { opacity: 0, transition: { duration: 0.15, ease: "easeIn" } }
    : {
        opacity: 0,
        y: 8,
        scale: 0.98,
        transition: { duration: 0.15, ease: "easeIn" },
      };

  return (
    <DemoCard
      id="demo-m2"
      recipe="M2"
      title="Dialog entrance"
      description="The dialog enters on the smooth spring and leaves faster, in 0.15s. Radix owns the focus trap, Escape, and focus return."
    >
      <Dialog open={dialogOpen} onOpenChange={handleOpenChange}>
        <DialogTrigger asChild>
          <Button variant="outline">Open walk details</Button>
        </DialogTrigger>
        <AnimatePresence>
          {dialogOpen ? (
            <DialogPortal forceMount key="dialog">
              <DialogOverlay asChild forceMount>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                />
              </DialogOverlay>
              <DialogContent asChild forceMount>
                <motion.div
                  initial={enter}
                  animate={entered}
                  exit={exited}
                  transition={{
                    ...springs.smooth,
                    opacity: { duration: 0.2, ease: "easeOut" },
                  }}
                >
                  <DialogCloseButton />
                  <DialogHeader>
                    <DialogTitle>Walk at {station.name}</DialogTitle>
                    <DialogDescription>
                      The tide is {formatHeight(current.heightM)} and{" "}
                      {current.direction.toLowerCase()}. The next turn is in{" "}
                      {formatMinutes(current.minutesToNext)}.
                    </DialogDescription>
                  </DialogHeader>
                  <dl className="grid gap-2 border-t border-border pt-4 text-sm">
                    <div className="flex justify-between gap-4">
                      <dt className="text-muted-foreground">Next high</dt>
                      <dd className="font-medium tabular-nums">
                        {nextHigh
                          ? `${nextHigh.time} · ${formatHeight(nextHigh.heightM)}`
                          : "—"}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-muted-foreground">Next low</dt>
                      <dd className="font-medium tabular-nums">
                        {nextLow
                          ? `${nextLow.time} · ${formatHeight(nextLow.heightM)}`
                          : "—"}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-muted-foreground">Walkers today</dt>
                      <dd className="font-medium tabular-nums">
                        {station.walkersToday}
                      </dd>
                    </div>
                  </dl>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant="outline">Close</Button>
                    </DialogClose>
                    <Button
                      disabled={saved}
                      onClick={() => setSaved(true)}
                    >
                      {saved ? "Saved to my walks" : "Add to my walks"}
                    </Button>
                  </DialogFooter>
                </motion.div>
              </DialogContent>
            </DialogPortal>
          ) : null}
        </AnimatePresence>
      </Dialog>
      <p className="mt-3 text-sm text-muted-foreground">
        Entrance: smooth spring, y 16 → 0. Exit: 0.15s tween, faster than the
        entrance.
      </p>
    </DemoCard>
  );
}

/** M3 — list stagger: parent-owned variants, total 0.46s, 7 items. */
function ListStaggerDemo() {
  const [runId, setRunId] = useState(0);
  const reduceMotion = useDemoReducedMotion();
  const station = stations[0];
  return (
    <DemoCard
      id="demo-m3"
      recipe="M3"
      title="List stagger"
      description="The next seven tide turns at Harbourmouth Pier enter one sequence: 0.06s apart, first child at 0.10s, last at 0.46s — inside the 0.5s budget."
    >
      <motion.ul
        key={runId}
        variants={getListVariants(reduceMotion)}
        initial="hidden"
        animate="show"
        className="divide-y divide-border"
      >
        {station.turns.map((turn) => (
          <motion.li
            key={`${turn.time}-${turn.kind}`}
            variants={getItemVariants(reduceMotion)}
            className="flex items-center justify-between gap-4 py-2 text-sm"
          >
            <span className="font-mono tabular-nums">
              {turn.time}
              {turn.tomorrow ? " +1d" : ""}
            </span>
            <Badge variant="outline">{turn.kind}</Badge>
            <span className="font-medium tabular-nums">
              {formatHeight(turn.heightM)}
            </span>
          </motion.li>
        ))}
      </motion.ul>
      <Button
        variant="outline"
        size="sm"
        className="mt-4"
        onClick={() => setRunId((id) => id + 1)}
      >
        Replay stagger
      </Button>
    </DemoCard>
  );
}

/** M4 — scroll reveal, once. The reveal itself lives on the motion-budget
 *  section below; this card points at it honestly. */
function ScrollRevealDemo() {
  return (
    <DemoCard
      id="demo-m4"
      recipe="M4"
      title="Scroll reveal, once"
      description="One reveal on the whole page. The motion-budget section below fades in once when it scrolls into view — 0.4s, y 24 → 0 — and never replays on scroll-up."
    >
      <Button asChild variant="outline">
        <a href="#motion-budget">See the reveal below</a>
      </Button>
      <p className="mt-3 text-sm text-muted-foreground">
        Reveal config: whileInView, viewport once, margin -10%. Under
        reduced motion the section is simply present, with a 0.2s opacity
        fade.
      </p>
    </DemoCard>
  );
}

/** M5 — shared-element card to detail, via layoutId. */
function SharedElementDemo({ now }: { now: Date }) {
  const [selected, setSelected] = useState<TideStation | null>(null);
  const reduceMotion = useDemoReducedMotion();
  return (
    <DemoCard
      id="demo-m5"
      recipe="M5"
      title="Card to detail"
      description="Tap a station and its tide bar flies into the detail view on the smooth spring. The bar is one element in both views — never two copies at once."
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {stations.map((station) => {
          const current = tideNow(station, now);
          const isSelected = selected?.id === station.id;
          const barWidth = `${Math.round((current.heightM / maxTideHeightM) * 100)}%`;
          return (
            <button
              key={station.id}
              type="button"
              onClick={() => setSelected(station)}
              aria-pressed={isSelected}
              className="rounded-md border border-border bg-background p-4 text-left transition-colors duration-200 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              {isSelected ? (
                <span
                  className="block h-2 rounded-full bg-muted"
                  aria-hidden="true"
                />
              ) : (
                <motion.span
                  layoutId={
                    reduceMotion ? undefined : `station-bar-${station.id}`
                  }
                  transition={springs.smooth}
                  className="block h-2 rounded-full bg-primary"
                  style={{ width: barWidth }}
                  aria-hidden="true"
                />
              )}
              <span className="mt-2 block text-sm font-medium text-foreground">
                {station.name}
              </span>
              <span className="mt-1 block text-xs text-muted-foreground">
                {formatHeight(current.heightM)} · {current.direction}
              </span>
            </button>
          );
        })}
      </div>
      <AnimatePresence>
        {selected ? (
          <motion.div
            key="detail"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="mt-4 border-t border-border pt-4"
          >
            <motion.span
              layoutId={
                reduceMotion ? undefined : `station-bar-${selected.id}`
              }
              transition={springs.smooth}
              className="block h-2 rounded-full bg-primary"
              style={{
                width: `${Math.round((tideNow(selected, now).heightM / maxTideHeightM) * 100)}%`,
              }}
              aria-hidden="true"
            />
            <h4 className="mt-3 text-base font-semibold text-foreground">
              {selected.name}
            </h4>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              {selected.area} · {selected.walkersToday} walkers today · next{" "}
              {tideNow(selected, now).nextTurn.kind.toLowerCase()} at{" "}
              {tideNow(selected, now).nextTurn.time} (
              {formatHeight(tideNow(selected, now).nextTurn.heightM)}).
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => setSelected(null)}
            >
              Close detail
            </Button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </DemoCard>
  );
}

/** M6 — count-up on a real value from the dataset. */
function CountUpDemo() {
  return (
    <DemoCard
      id="demo-m6"
      recipe="M6"
      title="Count-up, real value"
      description="Walkers counted at the three Tidepool stations today. The number comes from the demo dataset; the counter reveals it once, in 0.6s."
    >
      <p className="text-4xl font-semibold leading-10 text-foreground">
        <CountUp value={walkersTodayTotal} format={formatWhole} />
      </p>
      <p className="mt-2 text-sm text-muted-foreground">
        Walkers today across Harbourmouth Pier, Pebble Cove, and Gull Rock
        Steps. Source: demo dataset, src/data.ts.
      </p>
    </DemoCard>
  );
}

/** M7 — spotlight card: CSS --x / --y variables, one surface only. */
function SpotlightDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useDemoReducedMotion();

  function onMouseMove(event: React.MouseEvent) {
    if (reduceMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--x", `${event.clientX - rect.left}px`);
    ref.current.style.setProperty("--y", `${event.clientY - rect.top}px`);
  }

  const station = stations[0];
  return (
    <DemoCard
      id="demo-m7"
      recipe="M7"
      title="Spotlight card"
      description="One surface on the page follows the pointer with a radial gradient driven by CSS variables — no React state per mouse move. Under reduced motion the light stays centred."
    >
      <div
        ref={ref}
        onMouseMove={onMouseMove}
        style={{ "--x": "50%", "--y": "50%" } as CSSProperties}
        className="group relative overflow-hidden rounded-md bg-background p-4"
      >
        <div
          aria-hidden="true"
          className="spotlight-glow pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
        />
        <div className="relative">
          <p className="text-sm font-medium text-foreground">
            Featured walk: {station.name}
          </p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            The longest stretch of walkable sand on this coast. Check the
            next low water before you set out, and be back before the tide
            turns.
          </p>
          <p className="mt-2 font-mono text-xs text-muted-foreground">
            {station.area} · {station.walkersToday} walkers today
          </p>
        </div>
      </div>
    </DemoCard>
  );
}

/** M8 — marquee ticker: duplicated content, translate -50%, 30s loop. */
function MarqueeDemo() {
  const reduceMotion = useDemoReducedMotion();
  const items = stations.flatMap((station) => {
    const high = station.turns.find((turn) => turn.kind === "High");
    const low = station.turns.find((turn) => turn.kind === "Low");
    return [
      `${station.name} — High ${high ? formatHeight(high.heightM) : ""} at ${high ? high.time : ""}`,
      `${station.name} — Low ${low ? formatHeight(low.heightM) : ""} at ${low ? low.time : ""}`,
    ];
  });
  const track = [...items, ...items];
  return (
    <DemoCard
      id="demo-m8"
      recipe="M8"
      title="Tide-station ticker"
      description="The next turns at all three stations, on a 30s loop. Hover or keyboard focus pauses it; under reduced motion the ticker is static."
      className="md:col-span-2"
    >
      <div
        className="marquee-mask overflow-hidden"
        aria-label="Tide station ticker"
      >
        <div
          className={
            reduceMotion
              ? "flex items-center gap-8"
              : "marquee-track flex w-max items-center gap-8"
          }
        >
          {track.map((item, index) => (
            <span
              key={`${item}-${index}`}
              aria-hidden={index >= items.length}
              className="flex shrink-0 items-center gap-2 whitespace-nowrap text-sm text-foreground"
            >
              <span
                className="h-1.5 w-1.5 rounded-full bg-primary"
                aria-hidden="true"
              />
              {item}
            </span>
          ))}
        </div>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        Every item is a real turn from the demo dataset. The duplicated half
        is hidden from assistive technology.
      </p>
    </DemoCard>
  );
}

/** M9 — glass controls: one frosted card over the tide curve, a clear
 *  button, a tinted button, a one-word badge, and a glass switch.
 *  The glass is plain CSS (the .glass-* classes in src/index.css,
 *  patterns/liquid-glass.md §2) — no WebGL, no new dependency.
 *  Under reduced motion the glass is static: no press scale, no
 *  travelling light, instant label swap. */
function GlassControlsDemo({ now }: { now: Date }) {
  const reduceMotion = useDemoReducedMotion();
  const station = stations[0];
  const current = tideNow(station, now);
  const [saved, setSaved] = useState(false);
  const [showWalkers, setShowWalkers] = useState(true);

  return (
    <DemoCard
      id="demo-m9"
      recipe="M9"
      title="Glass controls"
      description="One frosted card over the tide curve, a clear button, a tinted button, a one-word badge, and a glass switch. The glass is plain CSS — backdrop blur, a white tint, and a 1 px rim — so it renders the same with no WebGL, and it freezes under reduced motion."
      className="md:col-span-2"
    >
      <div className="relative overflow-hidden rounded-md border border-border bg-card">
        <TideVisual station={station} now={now} />
        <div className="glass-card m-4 rounded-lg p-4 md:absolute md:left-4 md:top-4 md:m-0 md:max-w-xs">
          <p className="text-sm font-medium text-foreground">{station.name}</p>
          {/* Card text is foreground, not muted: muted text computes to
              4.29:1 (light) / 2.45:1 (dark) where the tide line passes
              under the card, below the 4.5:1 floor (S24). */}
          <p className="mt-1 text-sm leading-6 text-foreground">
            {formatHeight(current.heightM)} · {current.direction} · next{" "}
            {current.nextTurn.kind.toLowerCase()} at {current.nextTurn.time} (
            {formatHeight(current.nextTurn.heightM)}).
          </p>
          {showWalkers ? (
            <p className="mt-1 text-sm text-foreground">
              {station.walkersToday} walkers today · {station.area}.
            </p>
          ) : null}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2 rounded-md bg-muted p-4">
        <motion.button
          type="button"
          whileTap={reduceMotion ? undefined : { scale: 0.97 }}
          transition={springs.snappy}
          onClick={() => setSaved((value) => !value)}
          aria-pressed={saved}
          className="glass-button relative inline-flex h-10 min-h-11 items-center justify-center overflow-hidden rounded-md px-4 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <span aria-hidden="true" className="glass-press pointer-events-none absolute inset-0" />
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={saved ? "saved" : "save"}
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, filter: "blur(4px)" }}
              animate={reduceMotion ? { opacity: 1 } : { opacity: 1, filter: "blur(0px)" }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, filter: "blur(4px)" }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="relative"
            >
              {saved ? "Saved to my walks" : "Save this walk"}
            </motion.span>
          </AnimatePresence>
        </motion.button>
        <a
          href="#motion-budget"
          className="glass-tinted relative inline-flex h-10 min-h-11 items-center justify-center overflow-hidden rounded-md px-4 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <span aria-hidden="true" className="glass-press pointer-events-none absolute inset-0" />
          <span className="relative">How glass moves</span>
        </a>
        {/* arbitrary: 22px — glass badge height from patterns/liquid-glass.md §5 (the kit's badge is 22px tall) */}
        <span className="glass-badge inline-flex h-[22px] w-16 items-center justify-center rounded-full text-xs font-semibold">
          New
        </span>
        <span className="flex min-h-11 items-center gap-2">
          <button
            type="button"
            role="switch"
            aria-checked={showWalkers}
            aria-label="Show walkers in the glass card"
            onClick={() => setShowWalkers((value) => !value)}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-md px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <span
              aria-hidden="true"
              className="flex h-6 w-11 items-center rounded-full border border-input bg-muted px-0.5"
            >
              <motion.span
                animate={{ x: showWalkers ? 20 : 0 }}
                transition={reduceMotion ? { duration: 0 } : springs.snappy}
                className="glass-knob block h-5 w-5 shrink-0 rounded-full"
              />
            </span>
          </button>
          <span className="text-sm text-foreground">Walkers</span>
        </span>
      </div>
      <p className="mt-3 text-sm text-muted-foreground" aria-live="polite">
        {saved
          ? "Walk saved. The button label changed out of a blur in 0.25s; the press light appears on press only, never on hover."
          : "Nothing saved yet. Press the glass button: it compresses to 0.97 on the snappy spring and the press light rises in 0.24s."}
      </p>
    </DemoCard>
  );
}

export function InteractionDemos({ now }: { now: Date }) {
  return (
    <section id="interactions" className="px-6 py-12 md:py-16">
      <div className="mx-auto max-w-7xl">
        <h2 className="font-display text-28 font-semibold tracking-tight text-foreground">
          Nine interactions
        </h2>
        <p className="mt-2 max-w-prose text-base leading-7 text-muted-foreground">
          One page, nine interactions, zero noise. Each demo is labelled
          with its recipe from the motion system, and each one works.
        </p>
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          <ButtonPressDemo />
          <DialogDemo now={now} />
          <ListStaggerDemo />
          <ScrollRevealDemo />
          <SharedElementDemo now={now} />
          <CountUpDemo />
          <SpotlightDemo />
          <MarqueeDemo />
          <GlassControlsDemo now={now} />
        </div>
      </div>
    </section>
  );
}
