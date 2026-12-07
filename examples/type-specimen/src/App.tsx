import { useEffect, useState } from "react";

/* Type specimen for the frontcraft Type Specimen preset
   (rules/aesthetic-presets.md §7): Gambetta, General Sans, and
   JetBrains Mono, loaded from the Fontshare CSS API. Load status
   comes from the Font Loading API after document.fonts.ready, so
   the page reports which faces really arrived. */

type FaceStatus = "checking" | "loaded" | "fallback";

type WeightCheck = {
  label: string;
  query: string;
};

type Family = {
  name: string;
  role: string;
  source: string;
  licence: string;
  checks: WeightCheck[];
  sampleClass: string;
};

const FAMILIES: Family[] = [
  {
    name: "Gambetta",
    role: "Display, 28 px and above",
    source: "Fontshare CSS API",
    licence: "ITF Free Font Licence (itf_ffl)",
    checks: [
      { label: "400", query: '400 28px "Gambetta"' },
      { label: "400 italic", query: 'italic 400 28px "Gambetta"' },
      { label: "600", query: '600 28px "Gambetta"' },
      { label: "600 italic", query: 'italic 600 28px "Gambetta"' },
      { label: "700", query: '700 28px "Gambetta"' },
    ],
    sampleClass: "font-display text-28 font-semibold",
  },
  {
    name: "General Sans",
    role: "Body, 12–18 px",
    source: "Fontshare CSS API",
    licence: "ITF Free Font Licence (itf_ffl)",
    checks: [
      { label: "400", query: '400 16px "General Sans"' },
      { label: "400 italic", query: 'italic 400 16px "General Sans"' },
      { label: "500", query: '500 16px "General Sans"' },
      { label: "600", query: '600 16px "General Sans"' },
    ],
    sampleClass: "font-sans text-28 font-medium",
  },
  {
    name: "JetBrains Mono",
    role: "Code and data",
    source: "Fontshare CSS API",
    licence: "SIL Open Font Licence (sil_ofl)",
    checks: [
      { label: "400", query: '400 14px "JetBrains Mono"' },
      { label: "500", query: '500 14px "JetBrains Mono"' },
    ],
    sampleClass: "font-mono text-28 font-normal",
  },
];

/* The sixteen verified families from patterns/font-pairing.md §3.
   Licence and axis values are the Fontshare API's own fields
   (license_type, axes), checked 2026-12-07. */
const PAIRING_TABLE: [string, string, string, string][] = [
  ["Gambetta", "Serif", "itf_ffl", "300–700"],
  ["General Sans", "Sans", "itf_ffl", "200–700"],
  ["Satoshi", "Sans", "itf_ffl", "300–900"],
  ["Switzer", "Sans", "itf_ffl", "100–900"],
  ["Clash Display", "Sans", "itf_ffl", "200–700"],
  ["Cabinet Grotesk", "Sans", "itf_ffl", "100–900"],
  ["Boska", "Serif, Display", "itf_ffl", "200–900"],
  ["Sentient", "Serif", "itf_ffl", "200–700"],
  ["Zodiak", "Serif", "itf_ffl", "100–900"],
  ["Rowan", "Serif", "itf_ffl", "300–700"],
  ["Erode", "Serif", "itf_ffl", "300–700"],
  ["Bespoke Sans", "Sans", "itf_ffl", "300–800"],
  ["Author", "Sans", "itf_ffl", "200–700"],
  ["Chillax", "Sans", "itf_ffl", "200–700"],
  ["JetBrains Mono", "Mono", "sil_ofl", "100–800"],
  ["Azeret Mono", "Mono", "sil_ofl", "100–900"],
];

const FONT_LINK =
  "https://api.fontshare.com/v2/css?f[]=gambetta@400,600,700,400i,600i&f[]=general-sans@400,500,600,400i&f[]=jet-brains-mono@400,500&display=swap";

function useFaceStatus(): Record<string, FaceStatus> {
  const [status, setStatus] = useState<Record<string, FaceStatus>>(() => {
    const initial: Record<string, FaceStatus> = {};
    for (const family of FAMILIES) {
      for (const check of family.checks) initial[check.query] = "checking";
    }
    return initial;
  });

  useEffect(() => {
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (cancelled) return;
      const next: Record<string, FaceStatus> = {};
      for (const family of FAMILIES) {
        for (const check of family.checks) {
          next[check.query] = document.fonts.check(check.query)
            ? "loaded"
            : "fallback";
        }
      }
      setStatus(next);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return status;
}

function FamilyRow({
  family,
  status,
}: {
  family: Family;
  status: Record<string, FaceStatus>;
}) {
  return (
    <div className="border-t border-border py-8">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h3 className={`${family.sampleClass} text-foreground`}>
          {family.name}
        </h3>
        <p className="font-mono text-xs text-muted-foreground">
          {family.role} · {family.source} · {family.licence}
        </p>
      </div>
      <p className="mt-3 max-w-prose text-base leading-6 text-muted-foreground">
        {family.name === "Gambetta" &&
          "A serif with a real italic and a 300–700 weight axis, so the specimen shows weight and italic contrast without a second display family."}
        {family.name === "General Sans" &&
          "A neutral grotesk with a 200–700 range, so body 400 and label 500 come from one family."}
        {family.name === "JetBrains Mono" &&
          "A mono under the SIL Open Font Licence, so it may be self-hosted where a project needs it."}
      </p>
      <ul className="mt-4 flex flex-wrap gap-2" aria-label={`${family.name} load status`}>
        {family.checks.map((check) => (
          <li
            key={check.query}
            className="rounded-md border border-border bg-card px-2 py-1 font-mono text-xs text-muted-foreground"
          >
            {check.label} · {status[check.query] ?? "checking"}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function App() {
  const status = useFaceStatus();

  return (
    <div className="min-h-dvh bg-background font-sans text-foreground">
      <a
        href="#specimen"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:text-primary-foreground"
      >
        Skip to the specimen
      </a>
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3 sm:px-6">
          <p className="font-display text-22 font-semibold">
            Specimen
          </p>
          <nav aria-label="Sections">
            <ul className="flex flex-wrap gap-1">
              {[
                ["Families", "#families"],
                ["Weights", "#weights"],
                ["Pairing", "#pairing"],
                ["Loading", "#loading"],
              ].map(([label, href]) => (
                <li key={href}>
                  <a
                    href={href}
                    className="rounded-md px-2 py-3 text-xs text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-3 sm:text-sm"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <main id="specimen" className="mx-auto max-w-3xl px-4 sm:px-6">
        <section className="py-16 md:py-24" aria-labelledby="page-title">
          <p className="text-xs font-medium uppercase tracking-kicker text-muted-foreground">
            Type specimen
          </p>
          <h1
            id="page-title"
            className="mt-4 font-display text-4xl font-semibold leading-none tracking-display text-foreground md:text-5xl"
          >
            A specimen of three faces
          </h1>
          <p className="mt-4 max-w-prose text-base leading-6 text-muted-foreground">
            Three families, eleven loaded faces, two licences — each
            named in the token file. Gambetta carries the headings,
            General Sans carries the body, JetBrains Mono carries the
            data.
          </p>
          <p className="mt-2 font-mono text-xs text-muted-foreground">
            Set in Gambetta 600 — 48 px on desktop, 36 px on phones.
          </p>
        </section>

        <section id="families" className="py-12 md:py-16" aria-labelledby="families-title">
          <h2 id="families-title" className="font-display text-28 font-semibold">
            The three faces
          </h2>
          <p className="mt-3 max-w-prose text-base leading-6 text-muted-foreground">
            Each row names its role, its source, and its licence, and
            shows which weights really arrived. Status comes from the
            Font Loading API after the fonts finish loading.
          </p>
          <div className="mt-4">
            {FAMILIES.map((family) => (
              <FamilyRow key={family.name} family={family} status={status} />
            ))}
          </div>
        </section>

        <section id="weights" className="py-12 md:py-16" aria-labelledby="weights-title">
          <h2 id="weights-title" className="font-display text-28 font-semibold">
            Weights on the ramp
          </h2>
          <p className="mt-3 max-w-prose text-base leading-6 text-muted-foreground">
            The ramp is 12 / 14 / 16 / 18 / 22 / 28 / 36 / 48 / 64 px.
            Each row shows one weight at the size it is used at.
          </p>
          <div className="mt-4">
            <div className="border-t border-border py-8">
              <p className="font-mono text-xs text-muted-foreground">
                Gambetta 700 · 64 px
              </p>
              <p className="mt-3 font-display text-64 font-bold leading-none tracking-display">
                Aa
              </p>
            </div>
            <div className="border-t border-border py-8">
              <p className="font-mono text-xs text-muted-foreground">
                Gambetta 600 · 48 px
              </p>
              <p className="mt-3 font-display text-5xl font-semibold leading-none tracking-display">
                Specimen
              </p>
            </div>
            <div className="border-t border-border py-8">
              <p className="font-mono text-xs text-muted-foreground">
                Gambetta 400 italic · 28 px
              </p>
              <p className="mt-3 font-display text-28 italic">
                The quick brown fox jumps over the lazy dog.
              </p>
            </div>
            <div className="border-t border-border py-8">
              <p className="font-mono text-xs text-muted-foreground">
                General Sans 500 · 22 px
              </p>
              <p className="mt-3 text-22 font-medium leading-7">
                Labels set in 500, one step above the body.
              </p>
            </div>
            <div className="border-t border-border py-8">
              <p className="font-mono text-xs text-muted-foreground">
                General Sans 400 · 16 px
              </p>
              <p className="mt-3 max-w-prose text-base leading-6">
                Body copy runs at 400 with a 24 px line, 45 to 75
                characters per line. This paragraph is set to that
                measure, so the line breaks fall where the ramp says
                they should.
              </p>
            </div>
            <div className="border-t border-border py-8">
              <p className="font-mono text-xs text-muted-foreground">
                JetBrains Mono 400 · 14 px
              </p>
              <p className="mt-3 font-mono text-sm leading-5">
                --font-mono: &quot;JetBrains Mono&quot;, ui-monospace,
                monospace;
              </p>
            </div>
          </div>
        </section>

        <section id="pairing" className="py-12 md:py-16" aria-labelledby="pairing-title">
          <h2 id="pairing-title" className="font-display text-28 font-semibold">
            Sixteen verified families
          </h2>
          <p className="mt-3 max-w-prose text-base leading-6 text-muted-foreground">
            Every family below is free for personal and commercial use
            under the licence shown, served through the Fontshare CSS
            API. Licence and axis values are the API&apos;s own fields,
            checked 2026-12-07.
          </p>
          <table className="mt-6 w-full border-t border-border text-left text-sm">
            <caption className="sr-only">
              Verified Fontshare families with category, licence, and
              weight axis
            </caption>
            <thead>
              <tr className="border-b border-border text-xs font-semibold text-muted-foreground">
                <th scope="col" className="py-3 pr-2 font-medium">
                  Family
                </th>
                <th scope="col" className="py-3 pr-2 font-medium">
                  Category
                </th>
                <th scope="col" className="py-3 pr-2 font-medium">
                  Licence
                </th>
                <th scope="col" className="py-3 text-right font-medium tabular-nums">
                  wght
                </th>
              </tr>
            </thead>
            <tbody>
              {PAIRING_TABLE.map(([family, category, licence, axis]) => (
                <tr key={family} className="border-b border-border">
                  <td className="py-2 pr-2 font-medium">{family}</td>
                  <td className="py-2 pr-2 text-muted-foreground">{category}</td>
                  <td className="py-2 pr-2 font-mono text-xs text-muted-foreground">
                    {licence}
                  </td>
                  <td className="py-2 text-right font-mono text-xs tabular-nums">
                    {axis}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-sm leading-5 text-muted-foreground">
            itf_ffl is the ITF Free Font Licence. sil_ofl is the SIL
            Open Font Licence. The raw files of an itf_ffl family are
            served by the API and never copied into a project; an
            sil_ofl family may be self-hosted.
          </p>
        </section>

        <section id="loading" className="py-12 md:py-16" aria-labelledby="loading-title">
          <h2 id="loading-title" className="font-display text-28 font-semibold">
            How they load
          </h2>
          <p className="mt-3 max-w-prose text-base leading-6 text-muted-foreground">
            One stylesheet link, eleven faces, three families. The
            request names the weights the page uses and nothing else,
            and the API answers with one face block per weight, each
            carrying font-display: swap.
          </p>
          <pre className="mt-6 overflow-x-auto rounded-md border border-border bg-card p-4 font-mono text-xs leading-5 text-muted-foreground">
            <code className="break-all whitespace-pre-wrap">{`<link rel="stylesheet" href="${FONT_LINK}" />`}</code>
          </pre>
          <p className="mt-6 max-w-prose text-base leading-6 text-muted-foreground">
            If the CDN is unreachable, Georgia, system-ui, and
            ui-monospace render the same roles: a serif for display, a
            sans for body, a mono for data. The fallback stack is
            written in the token, not invented at the call site.
          </p>
        </section>

        <section className="border-t border-border py-12 md:py-16" aria-labelledby="close-title">
          <h2 id="close-title" className="font-display text-28 font-semibold">
            Pick from the table, record the licence
          </h2>
          <p className="mt-3 max-w-prose text-base leading-6 text-muted-foreground">
            The table is the verified set for this pattern. A family
            outside it is unverified, not banned — check its licence
            at the source and record it the same way.
          </p>
          <p className="mt-6">
            <a
              href="https://github.com/haoyuli0321/frontcraft/blob/main/patterns/font-pairing.md"
              className="inline-flex min-h-11 items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Read the pairing pattern
            </a>
          </p>
        </section>
      </main>

      <footer className="border-t border-border py-8">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <p className="text-sm leading-5 text-muted-foreground">
            Set in Gambetta, General Sans, and JetBrains Mono.
            Licences: ITF Free Font Licence and SIL Open Font
            Licence. Specimen date 2026-12-07.
          </p>
        </div>
      </footer>
    </div>
  );
}
