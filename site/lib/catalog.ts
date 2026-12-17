// The Morning Ritual catalog. Prices are the brief's provisional figures.
// Specs (weight, roast, ingredients, fabric) are NOT invented: they stay "To be confirmed"
// until Kenneth supplies them. In production this data moves to Supabase (see migrations).

export type Availability =
  | "draft"
  | "coming_soon"
  | "waitlist"
  | "preorder"
  | "in_stock"
  | "low_stock"
  | "sold_out"
  | "discontinued";

export type Product = {
  slug: string;
  sku: string;
  name: string;
  short: string;
  story: string[];
  priceCents: number;
  category: "pantry" | "kitchen" | "table" | "wardrobe" | "home" | "experiences";
  collection: "morning-ritual";
  family: "coffee" | "tea" | "apron" | "bundle";
  /** Real state. Stays coming_soon until Kenneth confirms specs, price and stock. */
  availability: Availability;
  specs: { label: string; value: string }[];
  components?: { slug: string; qty: number }[];
  related: string[];
};

const TBC = "To be confirmed";

export const COLLECTIONS = [
  {
    slug: "morning-ritual",
    name: "The Morning Ritual",
    season: "Winter 2027",
    lead: "How we begin the day: a cup worth waking for, a tea worth slowing down for, and an apron for the kitchen where it all starts.",
    active: true,
  },
] as const;

export const PRODUCTS: Product[] = [
  {
    slug: "signature-coffee",
    sku: "PAN-COF-001",
    name: "UNK'S Signature Coffee",
    short: "The house coffee, in a reusable hunter green tin.",
    story: [
      "Every morning at Unkle's starts the same way: the kettle on, the house still quiet, and a cup poured with intention.",
      "The Signature Coffee comes in a reusable metal tin finished in hunter green with a brushed antique gold lid. Keep the tin; refills are planned.",
    ],
    priceCents: 1800,
    category: "pantry",
    collection: "morning-ritual",
    family: "coffee",
    availability: "coming_soon",
    specs: [
      { label: "Blend", value: TBC },
      { label: "Roast", value: TBC },
      { label: "Grind", value: TBC },
      { label: "Net weight", value: TBC },
      { label: "Packaging", value: "Reusable rectangular metal tin" },
    ],
    related: ["signature-hibiscus-tea", "morning-ritual-duo"],
  },
  {
    slug: "signature-hibiscus-tea",
    sku: "PAN-TEA-001",
    name: "UNK'S Signature Hibiscus Tea",
    short: "A deep ruby hibiscus tea, in a reusable burgundy tin.",
    story: [
      "Hibiscus has long been poured at Southern tables and gatherings across the diaspora. This is Unkle's own.",
      "The tin is finished in deep burgundy with a brushed antique gold lid, made to sit beside the coffee and keep its own character.",
    ],
    priceCents: 1600,
    category: "pantry",
    collection: "morning-ritual",
    family: "tea",
    availability: "coming_soon",
    specs: [
      { label: "Ingredients", value: TBC },
      { label: "Net weight", value: TBC },
      { label: "Packaging", value: "Reusable rectangular metal tin" },
    ],
    related: ["signature-coffee", "morning-ritual-duo"],
  },
  {
    slug: "signature-apron",
    sku: "KIT-APR-001",
    name: "The Signature UNK'S Apron",
    short: "Hunter green, heavyweight and made for real cooking.",
    story: [
      "Not merchandise. A working apron for the kitchen where the Morning Ritual begins, built from heavyweight fabric with refined hardware.",
    ],
    priceCents: 6500,
    category: "kitchen",
    collection: "morning-ritual",
    family: "apron",
    availability: "coming_soon",
    specs: [
      { label: "Fabric", value: TBC },
      { label: "Size", value: TBC },
      { label: "Care", value: TBC },
    ],
    related: ["complete-morning-ritual", "signature-coffee"],
  },
  {
    slug: "morning-ritual-duo",
    sku: "BUN-MR-002",
    name: "The Morning Ritual Duo",
    short: "Signature Coffee and Signature Hibiscus Tea, together.",
    story: ["The two tins, side by side. One for waking up, one for winding down."],
    priceCents: 3000,
    category: "pantry",
    collection: "morning-ritual",
    family: "bundle",
    availability: "coming_soon",
    specs: [{ label: "Includes", value: "Signature Coffee, Signature Hibiscus Tea" }],
    components: [
      { slug: "signature-coffee", qty: 1 },
      { slug: "signature-hibiscus-tea", qty: 1 },
    ],
    related: ["complete-morning-ritual"],
  },
  {
    slug: "complete-morning-ritual",
    sku: "BUN-MR-003",
    name: "The Complete Morning Ritual",
    short: "Coffee, hibiscus tea and the Signature Apron.",
    story: ["Everything for the first hour of the day, gathered in one gift."],
    priceCents: 9000,
    category: "kitchen",
    collection: "morning-ritual",
    family: "bundle",
    availability: "coming_soon",
    specs: [{ label: "Includes", value: "Signature Coffee, Signature Hibiscus Tea, Signature Apron" }],
    components: [
      { slug: "signature-coffee", qty: 1 },
      { slug: "signature-hibiscus-tea", qty: 1 },
      { slug: "signature-apron", qty: 1 },
    ],
    related: ["morning-ritual-duo"],
  },
];

export const DEMO_COMMERCE = process.env.NEXT_PUBLIC_DEMO_COMMERCE === "true";

/** Availability shown to visitors. In prototype mode, coming-soon items behave as in stock. */
export function availabilityOf(p: Product): Availability {
  if (DEMO_COMMERCE && p.availability === "coming_soon") return "in_stock";
  return p.availability;
}

export function isPurchasable(p: Product): boolean {
  const a = availabilityOf(p);
  return a === "in_stock" || a === "low_stock" || a === "preorder";
}

export const AVAILABILITY_LABEL: Record<Availability, string> = {
  draft: "Draft",
  coming_soon: "Coming soon",
  waitlist: "Waitlist open",
  preorder: "Preorder",
  in_stock: "Available",
  low_stock: "Only a few left",
  sold_out: "Sold out",
  discontinued: "No longer available",
};

export function getProduct(slug: string) {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function visibleProducts() {
  return PRODUCTS.filter((p) => p.availability !== "draft" && p.availability !== "discontinued");
}

export function formatPrice(cents: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0 }).format(cents / 100);
}
