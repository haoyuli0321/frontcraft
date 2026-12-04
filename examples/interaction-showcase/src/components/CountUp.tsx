import { useEffect, useRef } from "react";
import { animate, useInView } from "motion/react";
import { useDemoReducedMotion } from "../lib/motion";
import { cn } from "../lib/utils";

/**
 * M6 — number count-up on a real value, never fabricated data.
 * The value comes from the demo dataset (see src/data.ts); the counter
 * fires once, when scrolled into view. Duration 0.6s is the one
 * sanctioned exception to the 0.5s micro-interaction cap (M6 recipe:
 * a count-up is a reveal, not feedback). Under reduced motion the
 * final value renders immediately, with no animation.
 */
export function CountUp({
  value,
  format,
  className,
}: {
  value: number;
  format: (n: number) => string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduceMotion = useDemoReducedMotion();

  useEffect(() => {
    if (!inView || !ref.current) return;
    if (reduceMotion) {
      ref.current.textContent = format(value);
      return;
    }
    // M6 sanctioned exception: count-up reveal, 0.6s, fires once.
    const controls = animate(0, value, {
      duration: 0.6,
      ease: "easeOut",
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = format(v);
      },
    });
    return () => controls.stop();
  }, [inView, value, format, reduceMotion]);

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {format(0)}
    </span>
  );
}
