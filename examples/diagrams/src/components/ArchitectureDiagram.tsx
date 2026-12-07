import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import "./ArchitectureDiagram.css";

/* Interactive architecture figure (patterns/explainer.md §2, §3).
 *
 * Overview: Harbor Roast's order pipeline — Customer → Storefront →
 * Orders API → Fulfilment, with Payments and Inventory as branches below
 * the Orders API. Six nodes, six edges, inside the complexity budget
 * (≤ 9 nodes, ≤ 12 arrows). Connectors are orthogonal elbows at r=8;
 * every label sits on an opaque mask with a 6–10px gap from its stroke;
 * parallel verticals are ≥ 12px apart; fan attach points on one edge are
 * ≥ 12px apart (Orders API bottom: CHARGE 620, CONFIRMED 700, RESERVE
 * 740 — the fan-out formula needs 32 + 14 × (3 − 1) = 60px of side on a
 * 160px node). Label gap budgets hold: "POST /ORDERS" needs
 * 6.5px × 12 + 21px = 99px of clear gap and gets 120px.
 *
 * Behaviour: Still is the default. Live runs one comet per edge on a
 * shared 3.2s cycle (Taste motion clock); the Still/Live toggle is the
 * pause control. The overview reveals once on load in 3 steps (≤ 2 items
 * per step, 480ms transitions, 720ms holds, total 2,640ms ≤ 8,000ms —
 * patterns/diagrams.md §11); Replay re-runs it. Reduced motion shows the
 * complete static frame, hides the comets and the Replay control.
 * Hovering or focusing a node shows its explanation (1–1,200 chars) in
 * the panel below; the Orders API drills down to its internals with a
 * Back control (same-directory drill-down contract, realised in-app). */

interface ArchNode {
  id: string;
  label: string;
  sublabel: string;
  x: number;
  y: number;
  w: number;
  h: number;
  explanation: string;
  drilldown?: boolean;
}

interface ArchEdge {
  id: string;
  d: string;
  label: string;
  labelX: number;
  labelY: number;
  labelAnchor: "middle" | "start" | "end";
  step: number;
  from: string;
  to: string;
}

const NODE_W = 160;
const NODE_H = 64;

const OVERVIEW_NODES: ArchNode[] = [
  {
    id: "customer",
    label: "Customer",
    sublabel: "browser",
    x: 40,
    y: 40,
    w: NODE_W,
    h: NODE_H,
    explanation:
      "A buyer on the storefront. The only external actor in this figure; every other node is a Harbor Roast service.",
  },
  {
    id: "storefront",
    label: "Storefront",
    sublabel: "web app",
    x: 300,
    y: 40,
    w: NODE_W,
    h: NODE_H,
    explanation:
      "Renders the catalogue and the checkout form. It never touches money or stock directly.",
  },
  {
    id: "orders",
    label: "Orders API",
    sublabel: "backend",
    x: 580,
    y: 40,
    w: NODE_W,
    h: NODE_H,
    explanation:
      "Accepts an order, charges the payment, reserves stock, and hands the order to fulfilment. Select it to open its internals.",
    drilldown: true,
  },
  {
    id: "fulfilment",
    label: "Fulfilment",
    sublabel: "warehouse",
    x: 840,
    y: 40,
    w: NODE_W,
    h: NODE_H,
    explanation:
      "Picks the order from inventory and ships it. It reads stock from Inventory, never from the order itself.",
  },
  {
    id: "payments",
    label: "Payments",
    sublabel: "gateway",
    x: 580,
    y: 200,
    w: NODE_W,
    h: NODE_H,
    explanation:
      "Charges the card through the payment gateway and reports success or failure back to the Orders API.",
  },
  {
    id: "inventory",
    label: "Inventory",
    sublabel: "database",
    x: 840,
    y: 200,
    w: NODE_W,
    h: NODE_H,
    explanation:
      "The stock ledger. Reservations decrement it; fulfilment picks from it.",
  },
];

/* Edge paths. Elbows are rounded r=8 (Q arcs). Arrowheads are the
   "arch-arrow" marker. Labels sit above horizontal segments (6px gap
   from the stroke) or beside vertical segments (8px gap). */
const OVERVIEW_EDGES: ArchEdge[] = [
  {
    id: "e-browse",
    d: "M200,72 H300",
    label: "BROWSE",
    labelX: 250,
    labelY: 62,
    labelAnchor: "middle",
    step: 1,
    from: "customer",
    to: "storefront",
  },
  {
    id: "e-order",
    d: "M460,72 H580",
    label: "POST /ORDERS",
    labelX: 520,
    labelY: 62,
    labelAnchor: "middle",
    step: 2,
    from: "storefront",
    to: "orders",
  },
  {
    id: "e-dispatch",
    d: "M740,72 H840",
    label: "DISPATCH",
    labelX: 790,
    labelY: 62,
    labelAnchor: "middle",
    step: 2,
    from: "orders",
    to: "fulfilment",
  },
  {
    id: "e-charge",
    d: "M620,104 V200",
    label: "CHARGE",
    labelX: 608,
    labelY: 156,
    labelAnchor: "end",
    step: 3,
    from: "orders",
    to: "payments",
  },
  {
    id: "e-confirmed",
    d: "M700,200 V104",
    label: "CONFIRMED",
    labelX: 712,
    labelY: 156,
    labelAnchor: "start",
    step: 3,
    from: "payments",
    to: "orders",
  },
  {
    id: "e-reserve",
    d: "M740,104 V152 Q740,160 748,160 H912 Q920,160 920,168 V200",
    label: "RESERVE",
    labelX: 830,
    labelY: 150,
    labelAnchor: "middle",
    step: 3,
    from: "orders",
    to: "inventory",
  },
  {
    id: "e-stock",
    d: "M880,200 V104",
    label: "STOCK",
    labelX: 892,
    labelY: 156,
    labelAnchor: "start",
    step: 3,
    from: "inventory",
    to: "fulfilment",
  },
];

/* Reveal steps: [customer, storefront], [orders, fulfilment],
   [payments, inventory]. Edges reveal with their step. */
const NODE_STEP: Record<string, number> = {
  customer: 1,
  storefront: 1,
  orders: 2,
  fulfilment: 2,
  payments: 3,
  inventory: 3,
};

const DETAIL_NODES: ArchNode[] = [
  {
    id: "router",
    label: "Router",
    sublabel: "http",
    x: 40,
    y: 40,
    w: NODE_W,
    h: NODE_H,
    explanation:
      "Matches the request path and method, then passes the order payload on. It holds no business rules.",
  },
  {
    id: "validator",
    label: "Validator",
    sublabel: "rules",
    x: 300,
    y: 40,
    w: NODE_W,
    h: NODE_H,
    explanation:
      "Checks the order: items exist, quantities are positive, the address is complete. A failed check stops here with a 400.",
  },
  {
    id: "pricing",
    label: "Pricing",
    sublabel: "rules",
    x: 560,
    y: 40,
    w: NODE_W,
    h: NODE_H,
    explanation:
      "Applies the price list and any discount, then totals the order. Prices come from the price list, never from the request.",
  },
  {
    id: "ledger",
    label: "Ledger",
    sublabel: "records",
    x: 820,
    y: 40,
    w: NODE_W,
    h: NODE_H,
    explanation:
      "Writes the order record and the payment reference in one transaction, then returns the order number.",
  },
];

const DETAIL_EDGES: ArchEdge[] = [
  {
    id: "d-parse",
    d: "M200,72 H300",
    label: "PARSE",
    labelX: 250,
    labelY: 62,
    labelAnchor: "middle",
    step: 1,
    from: "router",
    to: "validator",
  },
  {
    id: "d-price",
    d: "M460,72 H560",
    label: "PRICE",
    labelX: 510,
    labelY: 62,
    labelAnchor: "middle",
    step: 1,
    from: "validator",
    to: "pricing",
  },
  {
    id: "d-record",
    d: "M720,72 H820",
    label: "RECORD",
    labelX: 770,
    labelY: 62,
    labelAnchor: "middle",
    step: 1,
    from: "pricing",
    to: "ledger",
  },
];

const CHAR_W = 7.2; // 12px mono advance, per patterns/diagrams.md §5

function EdgeLabel({ edge }: { edge: ArchEdge }) {
  const w = edge.label.length * CHAR_W + 12;
  const maskX =
    edge.labelAnchor === "middle"
      ? edge.labelX - w / 2
      : edge.labelAnchor === "start"
        ? edge.labelX - 6
        : edge.labelX - w + 6;
  return (
    <g aria-hidden="true">
      <rect
        x={maskX}
        y={edge.labelY - 12}
        width={w}
        height={16}
        className="fill-card"
      />
      <text
        x={edge.labelX}
        y={edge.labelY}
        textAnchor={edge.labelAnchor}
        className="fill-muted-foreground font-mono text-xs"
      >
        {edge.label}
      </text>
    </g>
  );
}

export function ArchitectureDiagram() {
  const shouldReduceMotion = useReducedMotion();
  const [view, setView] = useState<"overview" | "detail">("overview");
  const [live, setLive] = useState(false);
  const [revealStep, setRevealStep] = useState(shouldReduceMotion ? 3 : 0);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const timers = useRef<number[]>([]);

  const runReveal = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    setRevealStep(0);
    /* Diagram reveal clock: 480ms transitions, 720ms holds, 3 steps,
       total 2,640ms (patterns/diagrams.md §11). */
    for (let s = 1; s <= 3; s++) {
      timers.current.push(
        window.setTimeout(() => setRevealStep(s), s * 720),
      );
    }
  };

  useEffect(() => {
    if (!shouldReduceMotion) runReveal();
    return () => {
      timers.current.forEach((t) => window.clearTimeout(t));
    };
    // Run once on mount; Replay re-runs explicitly.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const nodes = view === "overview" ? OVERVIEW_NODES : DETAIL_NODES;
  const edges = view === "overview" ? OVERVIEW_EDGES : DETAIL_EDGES;
  const activeNode = nodes.find((n) => n.id === activeId) ?? null;
  const showLive = live && !shouldReduceMotion;

  const openNode = (node: ArchNode) => {
    setActiveId(node.id);
    if (node.drilldown) setView("detail");
  };

  const onNodeKeyDown = (
    e: React.KeyboardEvent<SVGGElement>,
    node: ArchNode,
  ) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openNode(node);
    }
  };

  const itemVisible = (step: number) =>
    view === "detail" || revealStep >= step;

  return (
    <figure
      id="architecture"
      aria-labelledby="architecture-heading"
      className="min-w-0 rounded-lg border border-border bg-card p-4 md:p-6"
    >
      <h3
        id="architecture-heading"
        className="text-base font-semibold text-foreground"
      >
        {view === "overview"
          ? "How an order moves — architecture figure"
          : "Orders API — inside"}
      </h3>
      <p className="mt-1 max-w-prose text-sm leading-6 text-muted-foreground">
        {view === "overview"
          ? "Six services move an order from the browser to the warehouse. Hover or focus a node to read what it does; select Orders API to open its internals."
          : "Four stages inside the Orders API, in order. The Back control returns to the overview."}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {view === "detail" ? (
          <button
            type="button"
            onClick={() => {
              setView("overview");
              setActiveId("orders");
            }}
            className="inline-flex min-h-11 items-center rounded-md border border-border px-4 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            ← Back to overview
          </button>
        ) : null}
        <button
          type="button"
          aria-pressed={live}
          onClick={() => setLive((v) => !v)}
          className="inline-flex min-h-11 items-center rounded-md border border-border px-4 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          {live ? "Still" : "Live"} — flow {live ? "on" : "off"}
        </button>
        {view === "overview" && !shouldReduceMotion ? (
          <button
            type="button"
            onClick={runReveal}
            className="inline-flex min-h-11 items-center rounded-md border border-border px-4 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Replay reveal
          </button>
        ) : null}
        <span className="text-xs text-muted-foreground">
          Viewer starts in Still. Live runs one comet per edge on a shared
          3.2s cycle.
        </span>
      </div>

      <div className="diagram-scroll diagram-scroll--wide mt-4">
        <svg
          viewBox="0 0 1040 304"
          role="img"
          aria-labelledby="arch-title arch-desc"
        >
          <title id="arch-title">
            {view === "overview"
              ? "Harbor Roast order pipeline"
              : "Orders API internals"}
          </title>
          <desc id="arch-desc">
            {view === "overview"
              ? "Customer to Storefront to Orders API to Fulfilment, with Payments and Inventory below the Orders API."
              : "Router to Validator to Pricing to Ledger, in order."}
          </desc>
          <defs>
            <marker
              id="arch-arrow"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="8"
              markerHeight="8"
              orient="auto-start-reverse"
            >
              <path d="M0,0 L10,5 L0,10 z" className="fill-muted-foreground" />
            </marker>
          </defs>

          {edges.map((edge) => (
            <g
              key={edge.id}
              data-motion-item
              data-step={edge.step}
              className="reveal-item"
              style={{
                opacity: itemVisible(edge.step) ? 1 : 0.12,
                transform: itemVisible(edge.step)
                  ? "none"
                  : "translateY(8px)",
              }}
            >
              <path
                d={edge.d}
                fill="none"
                className="stroke-muted-foreground"
                strokeWidth={1}
                markerEnd="url(#arch-arrow)"
              />
              <EdgeLabel edge={edge} />
              {showLive ? (
                <circle r={4} className="fill-chart-1">
                  <animateMotion
                    dur="3.2s"
                    repeatCount="indefinite"
                    path={edge.d}
                  />
                </circle>
              ) : null}
            </g>
          ))}

          {nodes.map((node) => {
            const step = view === "overview" ? (NODE_STEP[node.id] ?? 1) : 1;
            const visible = itemVisible(step);
            const isActive = activeId === node.id;
            const isFocused = focusedId === node.id;
            return (
              <g
                key={node.id}
                data-motion-item
                data-step={step}
                className="reveal-item"
                style={{
                  opacity: visible ? 1 : 0.12,
                  transform: visible ? "none" : "translateY(8px)",
                }}
                tabIndex={0}
                role="button"
                aria-label={`${node.label}. ${node.sublabel}. ${node.drilldown ? "Press Enter to open its internals." : "Press Enter to show its explanation."}`}
                onMouseEnter={() => setActiveId(node.id)}
                onFocus={() => {
                  setActiveId(node.id);
                  setFocusedId(node.id);
                }}
                onBlur={() => setFocusedId(null)}
                onClick={() => openNode(node)}
                onKeyDown={(e) => onNodeKeyDown(e, node)}
              >
                {isFocused ? (
                  <rect
                    x={node.x - 3}
                    y={node.y - 3}
                    width={node.w + 6}
                    height={node.h + 6}
                    rx={8}
                    fill="none"
                    className="stroke-ring"
                    strokeWidth={2}
                  />
                ) : null}
                <rect
                  x={node.x}
                  y={node.y}
                  width={node.w}
                  height={node.h}
                  rx={6}
                  className={`fill-card ${isActive ? "stroke-primary" : "stroke-border"}`}
                  strokeWidth={isActive ? 2 : 1}
                />
                <text
                  x={node.x + 12}
                  y={node.y + 27}
                  className="fill-foreground text-xs font-semibold"
                >
                  {node.label}
                </text>
                <text
                  x={node.x + 12}
                  y={node.y + 46}
                  className="fill-muted-foreground font-mono text-xs"
                >
                  {node.sublabel}
                </text>
                {node.drilldown ? (
                  <svg
                    x={node.x + node.w - 24}
                    y={node.y + 6}
                    width={14}
                    height={14}
                    viewBox="0 0 14 14"
                    aria-hidden="true"
                  >
                    <path
                      d="M3 11 L11 3 M5 3 H11 V9"
                      fill="none"
                      className="stroke-muted-foreground"
                      strokeWidth={1.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : null}
              </g>
            );
          })}
        </svg>
      </div>

      <div
        className="mt-4 min-h-16 rounded-md bg-muted p-4"
        role="status"
        aria-live="polite"
      >
        <p className="text-sm font-medium text-foreground">
          {activeNode ? activeNode.label : "No node selected"}
        </p>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          {activeNode
            ? activeNode.explanation
            : "Hover or focus a node to read what it does. Orders API opens a detail view."}
        </p>
      </div>

      <dl className="mt-4 grid gap-2 border-t border-border pt-4 text-sm md:grid-cols-3">
        <div>
          <dt className="font-medium text-foreground">External actor</dt>
          <dd className="text-muted-foreground">Customer</dd>
        </div>
        <div>
          <dt className="font-medium text-foreground">Services</dt>
          <dd className="text-muted-foreground">
            Storefront, Orders API, Payments, Fulfilment
          </dd>
        </div>
        <div>
          <dt className="font-medium text-foreground">Store</dt>
          <dd className="text-muted-foreground">Inventory</dd>
        </div>
      </dl>
      <figcaption className="mt-3 border-t border-border pt-3 text-xs text-muted-foreground">
        Harbor Roast demo dataset (sample data). Canvas 1040 × 304px —
        inside the 1240px architecture canvas budget
        (patterns/explainer.md §3).
      </figcaption>
    </figure>
  );
}
