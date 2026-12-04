/* Northwind Coffee — demo data. Every value on the page is the fictional
   product's own specification (coffees, prices, roast dates). Nothing here
   claims a customer, a review, or a result in the real world. */

export interface Coffee {
  name: string;
  origin: string;
  altitude: string;
  roast: "Light" | "Medium" | "Dark";
  notes: string;
  priceCents: number;
}

export const coffees: Coffee[] = [
  {
    name: "Yirgacheffe",
    origin: "Ethiopia · Gedeo Zone",
    altitude: "2,100 m",
    roast: "Light",
    notes: "Bergamot, apricot, black tea",
    priceCents: 1800,
  },
  {
    name: "Huila Pink Bourbon",
    origin: "Colombia · Huila",
    altitude: "1,750 m",
    roast: "Medium",
    notes: "Red apple, caramel, cocoa nib",
    priceCents: 1900,
  },
  {
    name: "Nyeri AA",
    origin: "Kenya · Nyeri County",
    altitude: "1,900 m",
    roast: "Medium",
    notes: "Blackcurrant, grapefruit, brown sugar",
    priceCents: 2100,
  },
];

export interface Plan {
  id: string;
  name: string;
  bags: number;
  monthlyCents: number;
  biweeklyCents: number;
  blurb: string;
  features: Array<{ text: string; included: boolean }>;
}

export const plans: Plan[] = [
  {
    id: "one-bag",
    name: "One bag",
    bags: 1,
    monthlyCents: 1800,
    biweeklyCents: 1800,
    blurb: "One 250 g bag per shipment, your pick of the month's coffees.",
    features: [
      { text: "One 250 g bag per shipment", included: true },
      { text: "Choose your coffee each shipment", included: true },
      { text: "Whole bean or ground to order", included: true },
      { text: "Free shipping", included: true },
      { text: "A second bag at the member price", included: false },
    ],
  },
  {
    id: "two-bags",
    name: "Two bags",
    bags: 2,
    monthlyCents: 3400,
    biweeklyCents: 3400,
    blurb: "Two 250 g bags per shipment — one for weekdays, one for the weekend.",
    features: [
      { text: "Two 250 g bags per shipment", included: true },
      { text: "Choose your coffees each shipment", included: true },
      { text: "Whole bean or ground to order", included: true },
      { text: "Free shipping", included: true },
      { text: "A second bag at the member price", included: false },
    ],
  },
  {
    id: "three-bags",
    name: "Three bags",
    bags: 3,
    monthlyCents: 4800,
    biweeklyCents: 4800,
    blurb: "Three 250 g bags per shipment, for households that brew twice a day.",
    features: [
      { text: "Three 250 g bags per shipment", included: true },
      { text: "Choose your coffees each shipment", included: true },
      { text: "Whole bean or ground to order", included: true },
      { text: "Free shipping", included: true },
      { text: "A second bag at the member price", included: true },
    ],
  },
];

export const faqs: Array<{ q: string; a: string }> = [
  {
    q: "When is my coffee roasted?",
    a: "Every batch is roasted on Monday and shipped on Tuesday. The roast date is printed on the label of every bag, so you can see exactly how fresh it is.",
  },
  {
    q: "Can I change my coffee each shipment?",
    a: "Yes. You pick from the three coffees of the month before each shipment. If you pick nothing, we send the roaster's choice for that month.",
  },
  {
    q: "Whole bean or ground?",
    a: "Your choice, per shipment. If you choose ground, tell us your brewer — pour-over, French press, or espresso — and we grind to match it.",
  },
  {
    q: "Can I pause or cancel?",
    a: "Yes. Pause for a shipment or cancel outright from your account page. There is no fee, and a paused subscription keeps your member price.",
  },
  {
    q: "How much is shipping?",
    a: "Shipping is included in the price of every plan. One price per shipment covers the coffee and the delivery — there is no separate shipping charge.",
  },
  {
    q: "Which coffees will I get this month?",
    a: "The three coffees of the month are Yirgacheffe from Ethiopia, Huila Pink Bourbon from Colombia, and Nyeri AA from Kenya, all roasted 2026-12-01. You pick which ones go in your box before each shipment.",
  },
];

/* The single shared formatter (rules/design-tokens.md §9.4). Amounts are
   stored as integer cents and formatted at the render site — never
   hand-built with a template literal plus toFixed, which drops the
   thousands separator. */
const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function formatUsd(cents: number): string {
  return usdFormatter.format(cents / 100);
}
