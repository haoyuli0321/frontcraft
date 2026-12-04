import { useState } from "react";

/* ---------- data (sample) ---------- */

type RangeKey = "7d" | "30d" | "90d";

const RANGES: { key: RangeKey; label: string }[] = [
  { key: "7d", label: "Last 7 days" },
  { key: "30d", label: "Last 30 days" },
  { key: "90d", label: "Last 90 days" },
];

const STATS: Record<RangeKey, { listeners: string; listenersDelta: string; downloads: string; downloadsDelta: string; revenue: string; revenueDelta: string; rating: string }> = {
  "7d": { listeners: "48,210", listenersDelta: "+6.2%", downloads: "61,480", downloadsDelta: "+4.1%", revenue: "$1,284", revenueDelta: "+8.4%", rating: "4.8" },
  "30d": { listeners: "182,460", listenersDelta: "+12.4%", downloads: "241,930", downloadsDelta: "+9.8%", revenue: "$4,860", revenueDelta: "+15.2%", rating: "4.8" },
  "90d": { listeners: "512,870", listenersDelta: "+21.7%", downloads: "698,410", downloadsDelta: "+18.3%", revenue: "$13,240", revenueDelta: "+24.6%", rating: "4.8" },
};

const WEEKLY_LISTENERS = [
  { label: "Sep 8", value: 18200 },
  { label: "Sep 15", value: 21400 },
  { label: "Sep 22", value: 19800 },
  { label: "Sep 29", value: 24600 },
  { label: "Oct 6", value: 23900 },
  { label: "Oct 13", value: 27300 },
  { label: "Oct 20", value: 26100 },
  { label: "Oct 27", value: 29800 },
  { label: "Nov 3", value: 31200 },
  { label: "Nov 10", value: 33400 },
  { label: "Nov 17", value: 32100 },
  { label: "Nov 24", value: 36800 },
];

const EPISODES = [
  { n: 142, title: "The Quiet Rise of Ambient Computing", date: "Nov 28, 2026", duration: "48 min", downloads: "28,412", completion: 82, revenue: "$412" },
  { n: 141, title: "Why Your Calendar Is Lying to You", date: "Nov 21, 2026", duration: "52 min", downloads: "25,930", completion: 78, revenue: "$368" },
  { n: 140, title: "Inside the Indie Hardware Boom", date: "Nov 14, 2026", duration: "44 min", downloads: "24,105", completion: 85, revenue: "$341" },
  { n: 139, title: "The Attention Economy, Ten Years On", date: "Nov 7, 2026", duration: "57 min", downloads: "22,870", completion: 74, revenue: "$318" },
  { n: 138, title: "Building in Public Without Burning Out", date: "Oct 31, 2026", duration: "49 min", downloads: "21,340", completion: 81, revenue: "$296" },
  { n: 137, title: "What Remote Teams Get Wrong About Trust", date: "Oct 24, 2026", duration: "46 min", downloads: "19,875", completion: 77, revenue: "$274" },
];

const PLATFORMS = [
  { name: "Apple Podcasts", share: 42, color: "#7c3aed", listeners: "76,630" },
  { name: "Spotify", share: 31, color: "#16a34a", listeners: "56,560" },
  { name: "YouTube", share: 14, color: "#dc2626", listeners: "25,540" },
  { name: "Other apps", share: 13, color: "#64748b", listeners: "23,730" },
];

const REVENUE_SOURCES = [
  { name: "Sponsorships", amount: "$2,940", share: 60 },
  { name: "Listener support", amount: "$1,180", share: 24 },
  { name: "Dynamic ads", amount: "$740", share: 15 },
  { name: "Affiliates", amount: "$0", share: 1 },
];

const ACTIVITY = [
  { text: "Episode 142 passed 25,000 downloads", time: "2 hours ago" },
  { text: "New sponsor slot booked — Northwind Coffee, Dec 5 episode", time: "5 hours ago" },
  { text: "Listener milestone: 180,000 monthly listeners", time: "Yesterday" },
  { text: "Episode 141 crossed 80% average completion", time: "Yesterday" },
  { text: "Payout of $1,120 sent to your connected account", time: "Nov 29" },
];

const NAV = [
  { label: "Overview", active: true },
  { label: "Episodes", active: false },
  { label: "Audience", active: false },
  { label: "Revenue", active: false },
  { label: "Sponsors", active: false },
  { label: "Settings", active: false },
];

/* ---------- chart helpers ---------- */

function LineChart() {
  const w = 720;
  const h = 260;
  const padL = 44;
  const padB = 28;
  const padT = 16;
  const max = 40000;
  const pts = WEEKLY_LISTENERS.map((d, i) => {
    const x = padL + (i * (w - padL - 16)) / (WEEKLY_LISTENERS.length - 1);
    const y = padT + (1 - d.value / max) * (h - padT - padB);
    return { x, y, ...d };
  });
  const line = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const area = `${line} L${pts[pts.length - 1].x.toFixed(1)},${h - padB} L${pts[0].x.toFixed(1)},${h - padB} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label="Weekly listeners trend, rising from about 18,000 in early September to about 37,000 in late November">
      <defs>
        <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#7c3aed" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 10000, 20000, 30000, 40000].map((v) => {
        const y = padT + (1 - v / max) * (h - padT - padB);
        return (
          <g key={v}>
            <line x1={padL} x2={w - 16} y1={y} y2={y} stroke="#e5e7eb" strokeWidth="1" />
            <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="11" fill="#6b7280">
              {(v / 1000).toFixed(0)}k
            </text>
          </g>
        );
      })}
      <path d={area} fill="url(#areaFill)" />
      <path d={line} fill="none" stroke="#7c3aed" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {pts.map((p) => (
        <circle key={p.label} cx={p.x} cy={p.y} r="3.5" fill="#fff" stroke="#7c3aed" strokeWidth="2" />
      ))}
      {pts.filter((_, i) => i % 3 === 0).map((p) => (
        <text key={p.label} x={p.x} y={h - 8} textAnchor="middle" fontSize="11" fill="#6b7280">
          {p.label}
        </text>
      ))}
    </svg>
  );
}

function BarChart() {
  const data = [
    { day: "Mon", value: 9200 },
    { day: "Tue", value: 11400 },
    { day: "Wed", value: 12800 },
    { day: "Thu", value: 10600 },
    { day: "Fri", value: 15200 },
    { day: "Sat", value: 9800 },
    { day: "Sun", value: 8400 },
  ];
  const max = 16000;
  return (
    <div className="flex h-44 items-end gap-2 sm:gap-3" role="img" aria-label="Downloads by day of week; Friday is highest at about 15,200">
      {data.map((d) => (
        <div key={d.day} className="flex flex-1 flex-col items-center gap-2">
          <span className="text-xs font-semibold text-gray-700">{(d.value / 1000).toFixed(1)}k</span>
          <div
            className={`w-full rounded-t-md ${d.day === "Fri" ? "bg-violet-600" : "bg-violet-200"}`}
            style={{ height: `${(d.value / max) * 120}px` }}
            title={`${d.day}: ${d.value.toLocaleString()} downloads`}
          />
          <span className="text-xs text-gray-500">{d.day}</span>
        </div>
      ))}
    </div>
  );
}

/* ---------- layout pieces ---------- */

function Sidebar({ mobileOpen, onClose }: { mobileOpen: boolean; onClose: () => void }) {
  return (
    <>
      {mobileOpen && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={onClose} aria-hidden="true" />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-gray-900 text-gray-300 transition-transform lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center gap-2.5 px-5 py-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-600 text-white">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M12 3v10" />
              <rect x="8" y="3" width="8" height="12" rx="4" />
              <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
            </svg>
          </span>
          <div>
            <p className="text-base font-bold text-white">Podmetrics</p>
            <p className="text-xs text-gray-400">Podcast analytics</p>
          </div>
        </div>
        <nav className="mt-2 flex-1 space-y-1 px-3">
          {NAV.map((item) => (
            <a
              key={item.label}
              href="#"
              onClick={(e) => e.preventDefault()}
              className={`block rounded-lg px-3 py-2.5 text-sm font-medium ${
                item.active ? "bg-violet-600 text-white" : "text-gray-300 hover:bg-gray-800 hover:text-white"
              }`}
              aria-current={item.active ? "page" : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="border-t border-gray-800 p-4">
          <div className="rounded-xl bg-gray-800 p-4">
            <p className="text-sm font-semibold text-white">Your show is growing</p>
            <p className="mt-1 text-xs leading-relaxed text-gray-400">
              Listeners are up 12.4% this month. Episode 142 is your best opener yet.
            </p>
            <a href="#episodes" className="mt-3 inline-block rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white hover:bg-violet-500">
              View top episodes
            </a>
          </div>
          <div className="mt-4 flex items-center gap-3 px-1">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-600 text-sm font-bold text-white">SM</span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">Sarah Mitchell</p>
              <p className="truncate text-xs text-gray-400">The Long Listen · Host</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

function StatCard({ label, value, delta, sub }: { label: string; value: string; delta: string; sub: string }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-gray-500">{label}</p>
        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">{delta} vs prior</span>
      </div>
      <p className="mt-2 text-3xl font-bold tracking-tight text-gray-900">{value}</p>
      <p className="mt-1 text-xs text-gray-500">{sub}</p>
    </div>
  );
}

function Card({ title, subtitle, children, action }: { title: string; subtitle?: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-gray-900">{title}</h2>
          {subtitle && <p className="mt-0.5 text-sm text-gray-500">{subtitle}</p>}
        </div>
        {action}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

/* ---------- app ---------- */

export default function App() {
  const [range, setRange] = useState<RangeKey>("30d");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sortKey, setSortKey] = useState<"downloads" | "completion">("downloads");
  const stats = STATS[range];
  const episodes = [...EPISODES].sort((a, b) =>
    sortKey === "downloads"
      ? Number(a.downloads.replace(/,/g, "")) - Number(b.downloads.replace(/,/g, ""))
      : a.completion - b.completion,
  ).reverse();

  return (
    <div className="flex min-h-screen bg-[#f4f5f7]">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-gray-200 bg-white/95 backdrop-blur">
          <div className="flex items-center gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
            <button
              className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-lg font-bold text-gray-900 sm:text-xl">Overview — The Long Listen</h1>
              <p className="hidden text-sm text-gray-500 sm:block">Updated 12 minutes ago · All times in your local timezone</p>
            </div>
            <div className="hidden rounded-full border border-gray-200 bg-white p-1 text-sm font-medium sm:inline-flex" role="group" aria-label="Date range">
              {RANGES.map((r) => (
                <button
                  key={r.key}
                  onClick={() => setRange(r.key)}
                  className={`rounded-full px-3.5 py-1.5 ${range === r.key ? "bg-gray-900 text-white" : "text-gray-600 hover:text-gray-900"}`}
                  aria-pressed={range === r.key}
                >
                  {r.label}
                </button>
              ))}
            </div>
            <button className="hidden rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-500 sm:block">
              + New episode
            </button>
          </div>
          <div className="flex gap-1 overflow-x-auto px-4 pb-3 sm:hidden">
            {RANGES.map((r) => (
              <button
                key={r.key}
                onClick={() => setRange(r.key)}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium ${range === r.key ? "border-gray-900 bg-gray-900 text-white" : "border-gray-200 bg-white text-gray-600"}`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Unique listeners" value={stats.listeners} delta={stats.listenersDelta} sub="People who played at least 60 seconds" />
            <StatCard label="Total downloads" value={stats.downloads} delta={stats.downloadsDelta} sub="Across all episodes and platforms" />
            <StatCard label="Revenue" value={stats.revenue} delta={stats.revenueDelta} sub="Sponsorships, support & ads combined" />
            <StatCard label="Average rating" value={`${stats.rating} / 5`} delta="+0.1" sub="Across 3,214 ratings on Apple Podcasts" />
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            <div className="xl:col-span-2">
              <Card
                title="Listeners over time"
                subtitle="Unique listeners per week, Sep 8 – Nov 28, 2026"
                action={<span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">+103% since Sep 8</span>}
              >
                <LineChart />
                <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-xs text-gray-500">
                  <span><span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full bg-violet-600" />Unique listeners</span>
                  <span>Peak week: Nov 24 — 36,800 listeners</span>
                </div>
              </Card>
            </div>
            <Card title="When people listen" subtitle="Downloads by day of week, last 30 days">
              <BarChart />
              <p className="mt-3 text-sm text-gray-500">
                Friday releases perform best — <span className="font-semibold text-gray-900">15,200 downloads</span> on
                average, 33% above the weekly mean.
              </p>
            </Card>
          </div>

          <div id="episodes" className="scroll-mt-24">
            <Card
              title="Top episodes"
              subtitle="Ranked by downloads in the selected period"
              action={
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-gray-500">Sort by</span>
                  <select
                    value={sortKey}
                    onChange={(e) => setSortKey(e.target.value as "downloads" | "completion")}
                    className="rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-sm font-medium text-gray-700"
                    aria-label="Sort episodes"
                  >
                    <option value="downloads">Downloads</option>
                    <option value="completion">Completion rate</option>
                  </select>
                </div>
              }
            >
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 text-xs tracking-wide text-gray-500 uppercase">
                      <th className="pb-3 font-semibold">Episode</th>
                      <th className="pb-3 font-semibold">Published</th>
                      <th className="pb-3 font-semibold">Length</th>
                      <th className="pb-3 font-semibold">Downloads</th>
                      <th className="pb-3 font-semibold">Completion</th>
                      <th className="pb-3 text-right font-semibold">Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {episodes.map((ep) => (
                      <tr key={ep.n} className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
                        <td className="py-3.5 pr-4">
                          <p className="font-semibold text-gray-900">#{ep.n} — {ep.title}</p>
                        </td>
                        <td className="py-3.5 pr-4 whitespace-nowrap text-gray-600">{ep.date}</td>
                        <td className="py-3.5 pr-4 whitespace-nowrap text-gray-600">{ep.duration}</td>
                        <td className="py-3.5 pr-4 font-semibold text-gray-900">{ep.downloads}</td>
                        <td className="py-3.5 pr-4">
                          <div className="flex items-center gap-2">
                            <div className="h-2 w-20 overflow-hidden rounded-full bg-gray-100">
                              <div className="h-full rounded-full bg-violet-600" style={{ width: `${ep.completion}%` }} />
                            </div>
                            <span className="text-gray-600">{ep.completion}%</span>
                          </div>
                        </td>
                        <td className="py-3.5 text-right font-semibold text-gray-900">{ep.revenue}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <Card title="Where listeners come from" subtitle="Share of unique listeners, last 30 days">
              <ul className="space-y-4">
                {PLATFORMS.map((p) => (
                  <li key={p.name}>
                    <div className="flex items-baseline justify-between text-sm">
                      <span className="font-medium text-gray-900">{p.name}</span>
                      <span className="text-gray-500">{p.listeners} · {p.share}%</span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-gray-100">
                      <div className="h-full rounded-full" style={{ width: `${p.share}%`, backgroundColor: p.color }} />
                    </div>
                  </li>
                ))}
              </ul>
            </Card>

            <Card title="Revenue breakdown" subtitle="Last 30 days · $4,860 total">
              <ul className="space-y-4">
                {REVENUE_SOURCES.map((s) => (
                  <li key={s.name}>
                    <div className="flex items-baseline justify-between text-sm">
                      <span className="font-medium text-gray-900">{s.name}</span>
                      <span className="font-semibold text-gray-900">{s.amount}</span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-gray-100">
                      <div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.max(s.share, 2)}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
              <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                Sponsorships drive 60% of revenue. Two slots are still open for December.
              </p>
            </Card>

            <Card title="Recent activity" subtitle="What changed in your show lately">
              <ul className="space-y-4">
                {ACTIVITY.map((a) => (
                  <li key={a.text} className="flex gap-3 text-sm">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-violet-600" />
                    <div>
                      <p className="leading-snug text-gray-900">{a.text}</p>
                      <p className="mt-0.5 text-xs text-gray-500">{a.time}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </main>

        <footer className="border-t border-gray-200 bg-white px-4 py-4 text-xs text-gray-500 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 Podmetrics. All figures shown are sample demo data for illustration.</p>
            <p>Questions? Contact support@podmetrics.example</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
