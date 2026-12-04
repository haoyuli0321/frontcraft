import { useState } from "react";

/* ---------- small pieces ---------- */

function CupIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M8 5.5c0-1 .8-1 .8-2M12 5.5c0-1 .8-1 .8-2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Star({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true">
      <path
        d="M10 1.5 12.6 7l5.9.5-4.5 3.9 1.3 5.8L10 14.2 4.7 17.2 6 11.4 1.5 7.5 7.4 7 10 1.5Z"
        fill={filled ? "#c08a4e" : "none"}
        stroke="#c08a4e"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Stars({ n = 5 }: { n?: number }) {
  return (
    <div className="flex gap-0.5" aria-label={`${n} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} filled={i <= n} />
      ))}
    </div>
  );
}

function Check() {
  return (
    <svg viewBox="0 0 20 20" className="mt-0.5 h-5 w-5 shrink-0 text-[#c08a4e]" aria-hidden="true">
      <path
        d="M4 10.5 8.5 15 16 5.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ---------- data ---------- */

const ROASTS = [
  {
    name: "Highland Reserve",
    origin: "Yirgacheffe, Ethiopia",
    notes: "Bergamot · Apricot · Jasmine",
    roast: "Light",
    price: "$24",
    shade: "bg-[#e8d5b5]",
    bean: "#8a5a33",
  },
  {
    name: "Midnight Trail",
    origin: "Huila, Colombia",
    notes: "Dark chocolate · Cherry · Molasses",
    roast: "Medium-dark",
    price: "$22",
    shade: "bg-[#c9a06c]",
    bean: "#5d3a1e",
  },
  {
    name: "Ember & Oak",
    origin: "Sulawesi, Indonesia",
    notes: "Cocoa nib · Cedar · Brown sugar",
    roast: "Dark",
    price: "$23",
    shade: "bg-[#7a4a26]",
    bean: "#2b1d16",
  },
];

const PLANS = [
  {
    name: "The Taster",
    bags: "1 bag / month",
    price: "$22",
    per: "per month",
    features: ["One 12 oz bag, your choice of roast", "Free shipping, always", "Pause or skip anytime", "Brew guide with every box"],
    featured: false,
  },
  {
    name: "The Daily Ritual",
    bags: "2 bags / month",
    price: "$38",
    per: "per month",
    features: [
      "Two 12 oz bags — mix roasts freely",
      "Free shipping, always",
      "Early access to limited microlots",
      "Members-only tasting notes & recipes",
      "Pause, skip, or swap anytime",
    ],
    featured: true,
  },
  {
    name: "The Household",
    bags: "4 bags / month",
    price: "$68",
    per: "per month",
    features: ["Four 12 oz bags", "Free shipping, always", "Whole bean or ground to order", "A free brewing gadget each quarter"],
    featured: false,
  },
];

const TESTIMONIALS = [
  {
    quote:
      "I've been through a dozen subscriptions. Northwind is the first one where every single bag has been excellent — the Highland Reserve ruined all other coffee for me, in the best way.",
    name: "Maya R.",
    detail: "Subscriber since 2023 · Portland, OR",
    stars: 5,
  },
  {
    quote:
      "The beans arrive two days after roasting, and you can tell. My mornings went from a chore to the part of the day I actually look forward to.",
    name: "Daniel K.",
    detail: "The Daily Ritual · Austin, TX",
    stars: 5,
  },
  {
    quote:
      "Swapping roasts is effortless and the tasting notes are spot on. It's the rare subscription that feels curated instead of automated.",
    name: "Priya S.",
    detail: "The Household · Chicago, IL",
    stars: 5,
  },
];

const FAQS = [
  {
    q: "How fresh is the coffee?",
    a: "Every bag is roasted to order on Mondays and shipped within 48 hours, so it arrives at peak flavour — usually 3–5 days off roast.",
  },
  {
    q: "Can I change my roast or skip a month?",
    a: "Yes. Swap roasts, change grind, skip a delivery, or pause your subscription from your account page at any time — no emails or phone calls needed.",
  },
  {
    q: "Whole bean or ground?",
    a: "Your choice, per bag. We grind to order for espresso, pour-over, French press, or drip — just pick your brew method at checkout.",
  },
  {
    q: "What if I don't like a roast?",
    a: "Tell us within 30 days and we'll replace the bag or credit your account. If a coffee isn't for you, the next one is on us.",
  },
];

/* ---------- sections ---------- */

function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b border-[#e8ddcd] bg-[#faf6f0]/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
        <a href="#" className="flex items-center gap-2 text-[#2b1d16]">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#2b1d16] text-[#f1e8dc]">
            <CupIcon className="h-5 w-5" />
          </span>
          <span className="font-display text-xl font-bold tracking-tight">Northwind Coffee</span>
        </a>
        <nav className="hidden items-center gap-8 text-sm font-medium text-[#5c4636] md:flex">
          <a href="#roasts" className="hover:text-[#2b1d16]">Roasts</a>
          <a href="#how" className="hover:text-[#2b1d16]">How it works</a>
          <a href="#plans" className="hover:text-[#2b1d16]">Plans</a>
          <a href="#reviews" className="hover:text-[#2b1d16]">Reviews</a>
          <a href="#faq" className="hover:text-[#2b1d16]">FAQ</a>
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <a href="#plans" className="text-sm font-medium text-[#5c4636] hover:text-[#2b1d16]">Sign in</a>
          <a
            href="#plans"
            className="rounded-full bg-[#2b1d16] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#4a2f23]"
          >
            Start tasting
          </a>
        </div>
        <button
          className="rounded-md p-2 text-[#2b1d16] md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>
      {open && (
        <nav className="flex flex-col gap-1 border-t border-[#e8ddcd] px-5 py-3 text-sm font-medium text-[#5c4636] md:hidden">
          {[
            ["Roasts", "#roasts"],
            ["How it works", "#how"],
            ["Plans", "#plans"],
            ["Reviews", "#reviews"],
            ["FAQ", "#faq"],
          ].map(([label, href]) => (
            <a key={href} href={href} onClick={() => setOpen(false)} className="rounded-md px-2 py-2 hover:bg-[#f1e8dc]">
              {label}
            </a>
          ))}
          <a href="#plans" className="mt-2 rounded-full bg-[#2b1d16] px-5 py-2.5 text-center font-semibold text-white">
            Start tasting
          </a>
        </nav>
      )}
    </header>
  );
}

function Hero() {
  return (
    <section className="overflow-hidden bg-[#2b1d16] text-[#faf6f0]">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-24">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-[#c08a4e]/50 bg-[#c08a4e]/10 px-4 py-1.5 text-xs font-semibold tracking-widest text-[#e8c99a] uppercase">
            Small-batch · Roasted to order
          </p>
          <h1 className="mt-6 font-display text-5xl leading-[1.05] font-bold tracking-tight sm:text-6xl lg:text-7xl">
            Exceptional coffee, delivered at its peak.
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-[#d8c9b8]">
            Single-origin beans from farms we know by name, roasted in small batches and shipped
            within 48 hours. A subscription that treats your morning like it matters — because it does.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href="#plans"
              className="rounded-full bg-[#c08a4e] px-7 py-3.5 text-center text-sm font-semibold text-[#2b1d16] transition hover:bg-[#d19a5e]"
            >
              Build your subscription
            </a>
            <a
              href="#roasts"
              className="rounded-full border border-[#faf6f0]/30 px-7 py-3.5 text-center text-sm font-semibold text-[#faf6f0] transition hover:border-[#faf6f0]/60"
            >
              Explore this month's roasts
            </a>
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-[#d8c9b8]">
            <span className="flex items-center gap-2">
              <Stars /> <span className="font-semibold text-white">4.9</span> from 12,400+ reviews
            </span>
            <span>Free shipping, always</span>
            <span>Cancel anytime</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md">
          <div className="rounded-[2rem] bg-[#4a2f23] px-8 pt-16 pb-14 shadow-2xl">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold tracking-widest text-[#e8c99a] uppercase">This month's feature</p>
              <span className="rounded-full bg-[#c08a4e] px-3 py-1 text-xs font-bold text-[#2b1d16]">Light roast</span>
            </div>
            <div className="mt-6 flex justify-center">
              <svg viewBox="0 0 200 200" className="h-48 w-48 text-[#f1e8dc]" aria-hidden="true">
                <ellipse cx="100" cy="160" rx="70" ry="12" fill="#2b1d16" opacity="0.6" />
                <path d="M55 60h90v45a45 45 0 0 1-45 45h0a45 45 0 0 1-45-45V60Z" fill="#faf6f0" />
                <path d="M145 72h8a16 16 0 0 1 0 32h-10" fill="none" stroke="#faf6f0" strokeWidth="10" strokeLinecap="round" />
                <path d="M75 52c0-8 7-8 7-16M100 52c0-8 7-8 7-16M125 52c0-8 7-8 7-16" fill="none" stroke="#c08a4e" strokeWidth="5" strokeLinecap="round" />
                <ellipse cx="100" cy="105" rx="38" ry="20" fill="#4a2f23" />
                <path d="M82 100c6-6 12 4 18-2s12 4 18-2" fill="none" stroke="#c08a4e" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </div>
            <h3 className="mt-4 text-center font-display text-2xl font-bold">Highland Reserve</h3>
            <p className="mt-1 text-center text-sm text-[#d8c9b8]">Yirgacheffe, Ethiopia · Bergamot, apricot &amp; jasmine</p>
            <div className="mt-6 flex items-center justify-between border-t border-[#faf6f0]/15 pt-5">
              <span className="text-2xl font-bold">$24 <span className="text-sm font-normal text-[#d8c9b8]">/ 12 oz bag</span></span>
              <a href="#plans" className="rounded-full bg-[#faf6f0] px-5 py-2.5 text-sm font-semibold text-[#2b1d16] hover:bg-white">
                Add to box
              </a>
            </div>
          </div>
          <div className="absolute -bottom-5 -left-4 rotate-[-4deg] rounded-2xl bg-[#faf6f0] px-4 py-3 text-[#2b1d16] shadow-xl sm:-left-8">
            <p className="text-xs font-semibold tracking-wide text-[#8a6a4a] uppercase">Roasted</p>
            <p className="text-sm font-bold">Monday · 6:00 AM</p>
          </div>
          <div className="absolute -top-4 -right-3 rotate-[3deg] rounded-2xl bg-[#c08a4e] px-4 py-3 text-[#2b1d16] shadow-xl sm:-right-6">
            <p className="text-xs font-semibold tracking-wide uppercase">Ships in</p>
            <p className="text-sm font-bold">48 hours</p>
          </div>
        </div>
      </div>

      <div className="border-t border-[#faf6f0]/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-10 gap-y-3 px-5 py-5 text-sm text-[#d8c9b8] lg:justify-between lg:px-8">
          <span className="font-display text-base font-bold text-[#faf6f0]">As featured in</span>
          <span className="font-display text-lg italic">The Daily Grind</span>
          <span className="font-semibold tracking-widest uppercase">Brew Journal</span>
          <span className="font-display text-lg">Roast &amp; Co.</span>
          <span className="font-semibold tracking-widest uppercase">Morning Paper</span>
          <span className="font-display text-lg italic">Café Culture</span>
        </div>
      </div>
    </section>
  );
}

function Roasts() {
  return (
    <section id="roasts" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-20 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-widest text-[#c08a4e] uppercase">This month's roasts</p>
          <h2 className="mt-2 font-display text-4xl font-bold tracking-tight">Three origins, one standard.</h2>
          <p className="mt-3 max-w-xl text-[#5c4636]">
            Every roast is cupped by our team before it earns a place in the box. Choose one, or mix
            them across your subscription.
          </p>
        </div>
        <a href="#plans" className="text-sm font-semibold text-[#2b1d16] underline decoration-[#c08a4e] decoration-2 underline-offset-4">
          See all subscription plans →
        </a>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {ROASTS.map((r) => (
          <article key={r.name} className="group overflow-hidden rounded-3xl border border-[#e8ddcd] bg-white shadow-sm transition hover:shadow-lg">
            <div className={`flex h-44 items-center justify-center ${r.shade}`}>
              <svg viewBox="0 0 120 120" className="h-28 w-28" aria-hidden="true">
                <ellipse cx="60" cy="60" rx="42" ry="52" fill={r.bean} />
                <path d="M60 12c-10 22 8 30 0 48s8 26 0 48" fill="none" stroke="#f1e8dc" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
              </svg>
            </div>
            <div className="p-6">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-bold">{r.name}</h3>
                <span className="rounded-full bg-[#f1e8dc] px-3 py-1 text-xs font-semibold text-[#5c4636]">{r.roast}</span>
              </div>
              <p className="mt-1 text-sm text-[#8a6a4a]">{r.origin}</p>
              <p className="mt-3 text-sm leading-relaxed text-[#5c4636]">Tasting notes: {r.notes}</p>
              <div className="mt-5 flex items-center justify-between border-t border-[#f1e8dc] pt-4">
                <span className="text-lg font-bold">{r.price} <span className="text-sm font-normal text-[#8a6a4a]">/ 12 oz</span></span>
                <a href="#plans" className="rounded-full bg-[#2b1d16] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#4a2f23]">
                  Add to box
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    {
      n: "01",
      title: "Tell us how you brew",
      body: "Pick your roast style, grind, and how much coffee you go through. We'll match the box to your mornings, not the other way around.",
    },
    {
      n: "02",
      title: "We roast on Monday",
      body: "Your beans are roasted to order at the start of the week and packed the same day — never warehoused, never stale.",
    },
    {
      n: "03",
      title: "It lands by Friday",
      body: "Shipped within 48 hours with a brew guide and tasting notes. Swap, skip, or pause anytime from your account.",
    },
  ];
  return (
    <section id="how" className="scroll-mt-24 bg-[#f1e8dc]">
      <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <p className="text-center text-xs font-bold tracking-widest text-[#c08a4e] uppercase">How it works</p>
        <h2 className="mt-2 text-center font-display text-4xl font-bold tracking-tight">From our roaster to your cup in five days.</h2>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n} className="rounded-3xl bg-[#faf6f0] p-8 shadow-sm">
              <p className="font-display text-5xl font-bold text-[#c08a4e]">{s.n}</p>
              <h3 className="mt-4 font-display text-xl font-bold">{s.title}</h3>
              <p className="mt-2 leading-relaxed text-[#5c4636]">{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Plans() {
  const [billing, setBilling] = useState<"monthly" | "prepay">("monthly");
  return (
    <section id="plans" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-20 lg:px-8">
      <div className="text-center">
        <p className="text-xs font-bold tracking-widest text-[#c08a4e] uppercase">Subscriptions</p>
        <h2 className="mt-2 font-display text-4xl font-bold tracking-tight">Pick your ritual.</h2>
        <p className="mx-auto mt-3 max-w-xl text-[#5c4636]">
          Every plan includes free shipping, roast swaps, and our freshness guarantee. Prepay for
          six months and save 10%.
        </p>
        <div className="mt-6 inline-flex rounded-full border border-[#e8ddcd] bg-white p-1 text-sm font-semibold">
          <button
            onClick={() => setBilling("monthly")}
            className={`rounded-full px-5 py-2 ${billing === "monthly" ? "bg-[#2b1d16] text-white" : "text-[#5c4636]"}`}
          >
            Pay monthly
          </button>
          <button
            onClick={() => setBilling("prepay")}
            className={`rounded-full px-5 py-2 ${billing === "prepay" ? "bg-[#2b1d16] text-white" : "text-[#5c4636]"}`}
          >
            Prepay 6 months · save 10%
          </button>
        </div>
      </div>

      <div className="mt-12 grid items-stretch gap-6 lg:grid-cols-3">
        {PLANS.map((p) => (
          <article
            key={p.name}
            className={`flex flex-col rounded-3xl p-8 ${
              p.featured
                ? "bg-[#2b1d16] text-[#faf6f0] shadow-xl ring-4 ring-[#c08a4e]/40 lg:-my-4 lg:py-12"
                : "border border-[#e8ddcd] bg-white shadow-sm"
            }`}
          >
            {p.featured && (
              <span className="mb-4 w-fit rounded-full bg-[#c08a4e] px-3 py-1 text-xs font-bold tracking-wide text-[#2b1d16] uppercase">
                Most popular
              </span>
            )}
            <h3 className="font-display text-2xl font-bold">{p.name}</h3>
            <p className={`mt-1 text-sm ${p.featured ? "text-[#d8c9b8]" : "text-[#8a6a4a]"}`}>{p.bags}</p>
            <p className="mt-5">
              <span className="text-5xl font-bold tracking-tight">{p.price}</span>
              <span className={`ml-1 text-sm ${p.featured ? "text-[#d8c9b8]" : "text-[#8a6a4a]"}`}>{p.per}</span>
            </p>
            {billing === "prepay" && (
              <p className="mt-1 text-sm font-semibold text-[#c08a4e]">Prepay price: 10% off, billed every 6 months</p>
            )}
            <ul className="mt-6 flex flex-1 flex-col gap-3 text-sm leading-relaxed">
              {p.features.map((f) => (
                <li key={f} className="flex gap-2.5">
                  <Check />
                  <span className={p.featured ? "text-[#e8ddcd]" : "text-[#5c4636]"}>{f}</span>
                </li>
              ))}
            </ul>
            <a
              href="#join"
              className={`mt-8 rounded-full py-3.5 text-center text-sm font-semibold transition ${
                p.featured
                  ? "bg-[#c08a4e] text-[#2b1d16] hover:bg-[#d19a5e]"
                  : "bg-[#2b1d16] text-white hover:bg-[#4a2f23]"
              }`}
            >
              Choose {p.name}
            </a>
          </article>
        ))}
      </div>
      <p className="mt-8 text-center text-sm text-[#8a6a4a]">
        All plans renew monthly unless prepaid. Pause, skip, or cancel anytime — no fees, no questions.
      </p>
    </section>
  );
}

function Reviews() {
  return (
    <section id="reviews" className="scroll-mt-24 bg-[#f1e8dc]">
      <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-bold tracking-widest text-[#c08a4e] uppercase">Reviews</p>
          <h2 className="mt-2 font-display text-4xl font-bold tracking-tight">Loved by 40,000+ coffee drinkers.</h2>
          <p className="mx-auto mt-3 flex items-center justify-center gap-2 text-[#5c4636]">
            <Stars /> <span className="font-semibold text-[#2b1d16]">4.9 average</span> across 12,400+ verified reviews
          </p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <figure key={t.name} className="flex flex-col rounded-3xl bg-[#faf6f0] p-8 shadow-sm">
              <Stars n={t.stars} />
              <blockquote className="mt-4 flex-1 leading-relaxed text-[#2b1d16]">“{t.quote}”</blockquote>
              <figcaption className="mt-6 border-t border-[#f1e8dc] pt-4">
                <p className="font-semibold">{t.name}</p>
                <p className="text-sm text-[#8a6a4a]">{t.detail}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

function Faq() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  return (
    <section id="faq" className="mx-auto max-w-3xl scroll-mt-24 px-5 py-20 lg:px-8">
      <h2 className="text-center font-display text-4xl font-bold tracking-tight">Questions, answered.</h2>
      <div className="mt-10 divide-y divide-[#e8ddcd] border-y border-[#e8ddcd]">
        {FAQS.map((f, i) => (
          <div key={f.q}>
            <button
              className="flex w-full items-center justify-between gap-4 py-5 text-left"
              onClick={() => setOpenIdx(openIdx === i ? null : i)}
              aria-expanded={openIdx === i}
            >
              <span className="font-display text-lg font-bold">{f.q}</span>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#e8ddcd] text-xl leading-none">
                {openIdx === i ? "−" : "+"}
              </span>
            </button>
            {openIdx === i && <p className="pb-6 leading-relaxed text-[#5c4636]">{f.a}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}

function Join() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  return (
    <section id="join" className="mx-auto max-w-7xl scroll-mt-24 px-5 pb-20 lg:px-8">
      <div className="overflow-hidden rounded-[2rem] bg-[#2b1d16] px-6 py-14 text-center text-[#faf6f0] sm:px-12">
        <CupIcon className="mx-auto h-10 w-10 text-[#c08a4e]" />
        <h2 className="mx-auto mt-4 max-w-2xl font-display text-4xl font-bold tracking-tight">
          Your first bag is 20% off.
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-[#d8c9b8]">
          Join the list and we'll send your welcome code plus our pour-over starter guide. One email
          a week, only when there's something worth tasting.
        </p>
        {done ? (
          <p className="mx-auto mt-8 max-w-md rounded-full bg-[#c08a4e]/20 px-6 py-4 font-semibold text-[#e8c99a]">
            You're on the list — your welcome code is on its way to {email}.
          </p>
        ) : (
          <form
            className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault();
              if (email.includes("@")) setDone(true);
            }}
          >
            <label htmlFor="join-email" className="sr-only">Email address</label>
            <input
              id="join-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="flex-1 rounded-full border border-[#faf6f0]/25 bg-[#faf6f0]/10 px-5 py-3.5 text-[#faf6f0] placeholder:text-[#d8c9b8]/60 focus:border-[#c08a4e] focus:outline-none"
            />
            <button type="submit" className="rounded-full bg-[#c08a4e] px-7 py-3.5 text-sm font-semibold text-[#2b1d16] hover:bg-[#d19a5e]">
              Claim 20% off
            </button>
          </form>
        )}
        <p className="mt-4 text-xs text-[#d8c9b8]/70">No spam. Unsubscribe anytime.</p>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-[#e8ddcd] bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#2b1d16] text-[#f1e8dc]">
              <CupIcon className="h-5 w-5" />
            </span>
            <span className="font-display text-xl font-bold">Northwind Coffee</span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#5c4636]">
            Small-batch, single-origin coffee roasted to order in Portland, Oregon. Freshness is the
            whole point.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-bold tracking-widest uppercase">Shop</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-[#5c4636]">
            <li><a href="#roasts" className="hover:text-[#2b1d16]">This month's roasts</a></li>
            <li><a href="#plans" className="hover:text-[#2b1d16]">Subscriptions</a></li>
            <li><a href="#plans" className="hover:text-[#2b1d16]">Gift cards</a></li>
            <li><a href="#how" className="hover:text-[#2b1d16]">Brew gear</a></li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-bold tracking-widest uppercase">Company</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-[#5c4636]">
            <li><a href="#how" className="hover:text-[#2b1d16]">Our story</a></li>
            <li><a href="#roasts" className="hover:text-[#2b1d16]">Sourcing &amp; farms</a></li>
            <li><a href="#reviews" className="hover:text-[#2b1d16]">Reviews</a></li>
            <li><a href="#faq" className="hover:text-[#2b1d16]">Help &amp; FAQ</a></li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-bold tracking-widest uppercase">Visit the roastery</h3>
          <p className="mt-4 text-sm leading-relaxed text-[#5c4636]">
            214 Alder Street<br />
            Portland, OR 97204<br />
            Tue–Sun, 7 AM – 4 PM
          </p>
          <p className="mt-3 text-sm text-[#5c4636]">hello@northwindcoffee.example</p>
        </div>
      </div>
      <div className="border-t border-[#e8ddcd]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-5 py-5 text-xs text-[#8a6a4a] sm:flex-row lg:px-8">
          <p>© 2026 Northwind Coffee Roasters. All rights reserved.</p>
          <p>Demo site — all products, prices, and reviews are sample data for illustration.</p>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <div className="min-h-screen bg-[#faf6f0] text-[#2b1d16]">
      <Header />
      <main>
        <Hero />
        <Roasts />
        <HowItWorks />
        <Plans />
        <Reviews />
        <Faq />
        <Join />
      </main>
      <Footer />
    </div>
  );
}
