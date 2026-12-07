/* A sparkline: a miniature line chart of one series, no axes, no
   labels (rules/design-tokens.md §9.3). Same series colour as the main
   chart (--chart-2, 8.00:1 on background). aria-hidden — the value it
   illustrates is printed in text next to it, so the sparkline is never
   the only copy of the data. */
export function Sparkline({
  values,
  width = 64,
  height = 24,
}: {
  values: number[];
  width?: number;
  height?: number;
}) {
  if (values.length === 0) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const padX = 2;
  const padY = 3;
  const x = (index: number) =>
    values.length <= 1
      ? padX
      : padX + (index / (values.length - 1)) * (width - padX * 2);
  const y = (value: number) =>
    height - padY - ((value - min) / span) * (height - padY * 2);
  const path = values
    .map((v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(v).toFixed(1)}`)
    .join(" ");
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d={path}
        fill="none"
        className="stroke-chart-2"
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
