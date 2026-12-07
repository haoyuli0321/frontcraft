import type { ReactNode } from "react";
import { DATA_SOURCE } from "../data";

/* Figure wrapper shared by every chart on this page.
 * A chart is a <figure> with a heading, the SVG, a source line, and its
 * data table — the SVG is the visual, the table is the accessible source
 * of truth (patterns/diagrams.md §13). The table is visible, never hidden
 * behind a disclosure: the default frame must carry every fact. */

interface ChartFigureProps {
  id: string;
  title: string;
  description: string;
  children: ReactNode;
  table: ReactNode;
  note?: string;
}

export function ChartFigure({
  id,
  title,
  description,
  children,
  table,
  note,
}: ChartFigureProps) {
  return (
    <figure
      id={id}
      aria-labelledby={`${id}-heading`}
      /* min-w-0: this figure is a grid item; without it the grid item
         sizes to the SVG's 960px min-width and the page scrolls sideways
         on a phone instead of the diagram wrapper scrolling locally
         (patterns/diagrams.md §5). */
      className="min-w-0 rounded-lg border border-border bg-card p-4 md:p-6"
    >
      <h3
        id={`${id}-heading`}
        className="text-base font-semibold text-foreground"
      >
        {title}
      </h3>
      <p className="mt-1 max-w-prose text-sm leading-6 text-muted-foreground">
        {description}
      </p>
      <div className="diagram-scroll mt-4">{children}</div>
      {note ? (
        <p className="mt-3 text-xs leading-5 text-muted-foreground">{note}</p>
      ) : null}
      <div className="mt-4 overflow-x-auto">
        <p className="text-xs font-medium text-foreground">Data table</p>
        {table}
      </div>
      <figcaption className="mt-3 border-t border-border pt-3 text-xs text-muted-foreground">
        {DATA_SOURCE}
      </figcaption>
    </figure>
  );
}

/* Compact data table shared by the figures. Numbers are formatted at the
 * render site from raw values (rules/design-tokens.md §9.4). */
export function DataTable({
  headers,
  rows,
}: {
  headers: string[];
  rows: string[][];
}) {
  return (
    <table className="mt-2 w-full text-sm">
      <thead>
        <tr className="border-b text-left text-xs font-semibold text-muted-foreground">
          {headers.map((h, i) => (
            <th
              key={h}
              scope="col"
              className={`h-8 px-2 ${i > 0 ? "text-right tabular-nums" : ""}`}
            >
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.join("|")} className="border-b last:border-b-0">
            {row.map((cell, i) => (
              <td
                key={`${row[0]}-${i}`}
                className={`h-8 px-2 ${i > 0 ? "text-right tabular-nums" : "font-medium"}`}
              >
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
