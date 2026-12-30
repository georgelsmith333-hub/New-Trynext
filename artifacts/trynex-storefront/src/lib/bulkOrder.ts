// Rules behind /bulk-orders, kept free of React so they can be tested.
// Discounts follow the owner's rule of 2026-12-30: 15% from 20 pieces, and from
// 100 pieces at least 15% and up to 25%, agreed with the customer.

export const MAX_PIECES = 5000;
/** The slider stops here; larger numbers can be typed. */
export const SLIDER_PIECES = 500;

export const BULK_OCCASIONS = [
  { id: "reunion", label: "Reunion or batch", hint: "School, college, SSC, HSC", startWith: "long-sleeve", names: true },
  { id: "campus", label: "Club or department", hint: "Fests, volunteers, committees", startWith: "tshirt", names: false },
  { id: "office", label: "Office or company", hint: "Staff wear and client gifts", startWith: "tshirt", names: false },
  { id: "factory", label: "Factory or industry", hint: "One colour per department", startWith: "tshirt", names: false },
  { id: "team", label: "Sports team", hint: "Names and numbers", startWith: "tshirt", names: true },
  { id: "family", label: "Family or tour", hint: "Picnics, weddings, trips", startWith: "tshirt", names: false },
] as const;

export const BULK_PRODUCTS = [
  { id: "tshirt", label: "T-shirts", plural: "custom T-shirts", category: "t-shirts", photo: "tshirt_retro.webp" },
  { id: "long-sleeve", label: "Long sleeves", plural: "custom long sleeves", category: "long-sleeve-shirts", photo: "longsleeve_waffle.webp" },
  { id: "hoodie", label: "Hoodies", plural: "custom hoodies", category: "hoodies", photo: "hoodie_quote.webp" },
  { id: "cap", label: "Caps", plural: "custom caps", category: "caps", photo: "cap_travel.webp" },
  { id: "mug", label: "Mugs", plural: "custom mugs", category: "mugs", photo: "mug_dream.webp" },
] as const;

export type BulkOccasionId = (typeof BULK_OCCASIONS)[number]["id"];
export type BulkProductId = (typeof BULK_PRODUCTS)[number]["id"];

export function occasionFromQuery(search: string): BulkOccasionId {
  const wanted = new URLSearchParams(search).get("for");
  return BULK_OCCASIONS.find((item) => item.id === wanted)?.id ?? "reunion";
}

export function clampPieces(value: number): number {
  return Number.isFinite(value) ? Math.min(MAX_PIECES, Math.max(1, Math.round(value))) : 1;
}

/** Lowest price a customer can pay today for one piece, or null when unknown. */
export function lowestPrice(products: Array<{ price?: unknown; discountPrice?: unknown; stock?: unknown }>): number | null {
  const prices = products
    .filter((product) => Number(product.stock) > 0)
    .map((product) => Number(product.discountPrice) || Number(product.price))
    .filter((price) => Number.isFinite(price) && price > 0);
  return prices.length ? Math.min(...prices) : null;
}

/** Whole days from today to the wanted date, both read as Bangladesh calendar days. */
export function daysUntil(date: string, now = Date.now()): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const today = Math.floor((now + 6 * 3_600_000) / 86_400_000);
  const target = Math.floor(Date.parse(`${date}T00:00:00Z`) / 86_400_000);
  return Number.isFinite(target) ? target - today : null;
}

export function scheduleAdvice(date: string, now = Date.now()): { tone: "none" | "ok" | "tight" | "special"; text: string } {
  const days = daysUntil(date, now);
  if (days === null) return { tone: "none", text: "Bulk orders usually take 5–7 days" };
  if (days < 0) return { tone: "special", text: "That date has passed. Please choose another." };
  if (days < 3) return { tone: "special", text: "Very short. Message us first, we take these only in special cases." };
  if (days < 7) return { tone: "tight", text: "Tight. A rush order may be possible for an extra charge." };
  return { tone: "ok", text: "Good. There is time for a normal bulk order." };
}

export const BULK_FROM = 20;
export const LARGE_FROM = 100;

/** Discount we can state now, and the most that can be agreed for this quantity. */
export function bulkDiscount(pieces: number): { percent: number; upTo: number } {
  if (pieces >= LARGE_FROM) return { percent: 15, upTo: 25 };
  if (pieces >= BULK_FROM) return { percent: 15, upTo: 15 };
  return { percent: 0, upTo: 0 };
}

export function bulkTotal(unitPrice: number, pieces: number): number {
  return Math.round(unitPrice * pieces * (1 - bulkDiscount(pieces).percent / 100));
}

export function buildBulkMessage(input: { occasion: BulkOccasionId; productId: BulkProductId; pieces: number; names: boolean; date: string }): string {
  const occasion = BULK_OCCASIONS.find((item) => item.id === input.occasion)!;
  const product = BULK_PRODUCTS.find((item) => item.id === input.productId)!;
  return [
    "Hi Trynext, I would like a group price.",
    `For: ${occasion.label}`,
    `Product: ${product.label}`,
    `Quantity: ${input.pieces}`,
    `Different name on each: ${input.names ? "Yes" : "No"}`,
    `Needed by: ${input.date || "Flexible"}`,
  ].join("\n");
}
