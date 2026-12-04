type TransectMapProps = {
  detailed?: boolean;
  label?: string;
};

// The product itself, drawn: one notebook page carrying a hand-drawn
// transect map. Contour lines, a transect line with five stations, the
// trail, a scale bar, and a north arrow. All colour comes from tokens;
// no raster image, no stock photo.
export function TransectMap({
  detailed = false,
  label = "Transect map drawn in the Fieldnotes notebook: contour lines, a transect line with five stations, and the trail",
}: TransectMapProps) {
  const stations: Array<{ x: number; y: number; name: string; bearing: string }> = [
    { x: 120, y: 352, name: "T1", bearing: "318°" },
    { x: 216, y: 300, name: "T2", bearing: "322°" },
    { x: 312, y: 248, name: "T3", bearing: "315°" },
    { x: 408, y: 196, name: "T4", bearing: "326°" },
    { x: 504, y: 144, name: "T5", bearing: "320°" },
  ];

  return (
    <svg
      viewBox="0 0 640 480"
      role="img"
      aria-label={label}
      className="h-auto w-full"
    >
      <title>{label}</title>
      <rect x="0" y="0" width="640" height="480" rx="8" className="fill-card" />
      <g className="stroke-border" strokeWidth="1">
        {[80, 160, 240, 320, 400, 480, 560].map((x) => (
          <line key={`v${x}`} x1={x} y1="0" x2={x} y2="480" />
        ))}
        {[80, 160, 240, 320, 400].map((y) => (
          <line key={`h${y}`} x1="0" y1={y} x2="640" y2={y} />
        ))}
      </g>
      <g fill="none" className="stroke-muted-foreground opacity-70" strokeWidth="1.5">
        <path d="M40 420 C 160 380, 220 430, 340 390 S 560 340, 610 360" />
        <path d="M30 330 C 150 300, 240 340, 360 300 S 560 260, 615 280" />
        <path d="M40 240 C 160 210, 250 250, 370 210 S 550 170, 610 190" />
        <path d="M50 150 C 170 120, 260 160, 380 120 S 550 90, 605 105" />
        <path d="M60 70 C 180 40, 280 80, 400 45 S 560 20, 600 30" />
      </g>
      <path
        d="M60 440 C 140 400, 180 440, 260 400 S 420 330, 500 300 S 580 240, 600 200"
        fill="none"
        className="stroke-primary"
        strokeWidth="2.5"
        strokeDasharray="7 5"
      />
      <text x="52" y="462" fontSize="12" className="fill-muted-foreground font-mono">
        trail
      </text>
      <line x1="80" y1="380" x2="560" y2="120" className="stroke-primary" strokeWidth="2" />
      {stations.map((s) => (
        <g key={s.name}>
          <circle cx={s.x} cy={s.y} r="6" className="fill-primary" />
          <text
            x={s.x + 12}
            y={s.y - 10}
            fontSize="13"
            className="fill-foreground font-mono"
          >
            {s.name}
          </text>
          {detailed ? (
            <text
              x={s.x + 12}
              y={s.y + 20}
              fontSize="12"
              className="fill-muted-foreground font-mono"
            >
              {s.bearing}
            </text>
          ) : null}
        </g>
      ))}
      {detailed ? (
        <g fontSize="12" className="fill-muted-foreground font-mono">
          <text x="150" y="392">scree</text>
          <text x="330" y="290">alder stand</text>
          <text x="470" y="200">spring, dry</text>
        </g>
      ) : null}
      <g>
        <line x1="520" y1="440" x2="600" y2="440" className="stroke-foreground" strokeWidth="2" />
        <line x1="520" y1="434" x2="520" y2="446" className="stroke-foreground" strokeWidth="2" />
        <line x1="600" y1="434" x2="600" y2="446" className="stroke-foreground" strokeWidth="2" />
        <text x="520" y="428" fontSize="12" className="fill-foreground font-mono">
          0 — 50 m
        </text>
      </g>
      <g>
        <polygon points="596,36 588,58 604,58" className="fill-foreground" />
        <text x="588" y="76" fontSize="13" className="fill-foreground font-mono">
          N
        </text>
      </g>
      <text
        x="40"
        y="48"
        fontSize="14"
        letterSpacing="2"
        className="fill-foreground font-mono"
      >
        TRANSECT 04 · RIDGE TRAIL
      </text>
      <text x="40" y="70" fontSize="12" className="fill-muted-foreground font-mono">
        1:2,500 · pencil on 120 gsm stone paper
      </text>
    </svg>
  );
}
