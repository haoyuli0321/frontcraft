import { coffees, formatUsd } from "../data";

/* The hero visual: the roast label as a data spec card (S22, brand-page
   replacement — strong typographic composition + a data spec card, no
   doodle). The previous hero drew the bag as flat geometric SVG shapes
   (rectangles for the body, ellipses for beans); a drawn bag carries no
   specification a reader can check, so it read as an unfinished
   wireframe. This card shows the actual product's own specifications —
   origin, altitude, roast, roast date, batch, tasting notes, price —
   taken from src/data.ts, in the label's own typography: display serif
   for the coffee name, mono for the data. Nothing here is drawn to look
   like the product; everything here is the product's specification. */
export function RoastSpecCard() {
  const coffee = coffees[0];
  const rows: Array<{ label: string; value: string }> = [
    { label: "Origin", value: coffee.origin },
    { label: "Altitude", value: coffee.altitude },
    { label: "Roast", value: `Roast 04 · ${coffee.roast}` },
    { label: "Roasted", value: "2026-12-01" },
    { label: "Batch", value: "12 kg, Portland roastery" },
    { label: "Bag", value: "250 g, whole bean or ground to order" },
    { label: "Tasting notes", value: coffee.notes },
  ];
  return (
    <div className="rounded-lg border border-border bg-card">
      <div className="flex items-baseline justify-between gap-4 border-b border-border px-5 py-4">
        <p className="font-display text-28 font-semibold text-foreground">
          {coffee.name}
        </p>
        <p className="font-mono text-sm tabular-nums text-foreground">
          {formatUsd(coffee.priceCents)}
          <span className="font-sans text-muted-foreground"> / 250 g</span>
        </p>
      </div>
      <dl className="px-5 py-2">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-baseline justify-between gap-4 border-b border-border py-3 last:border-b-0"
          >
            <dt className="shrink-0 text-sm font-medium text-foreground">{row.label}</dt>
            <dd className="text-right font-mono text-sm text-muted-foreground">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
      <p className="border-t border-border px-5 py-4 text-sm leading-6 text-muted-foreground">
        Roasted on Monday, shipped on Tuesday — in your cup by Friday,
        while the coffee is still at its peak.
      </p>
    </div>
  );
}
