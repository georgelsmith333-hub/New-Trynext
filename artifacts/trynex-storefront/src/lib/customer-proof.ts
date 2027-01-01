/** The owner's customer count. The admin panel can change it: Designer, trust badge 4. */
export const CUSTOMER_BADGE = "20,000+ Happy Customers";

/** "20,000+ Happy Customers" gives "20,000+"; a badge about something else gives null. */
export function customerCount(badgeTitle: string | null | undefined): string | null {
  return badgeTitle?.match(/^\s*(\d[\d,.]*\s?[kK]?\s?\+?)\s+(?:\S+\s+){0,2}customers\b/i)?.[1].trim() ?? null;
}

/** Said only when it is true: nothing for an order older than a day. */
export function lastOrderLabel(minutes: number | null): string | null {
  if (minutes === null || minutes < 0 || minutes >= 1440) return null;
  if (minutes < 2) return "Last order just now";
  return minutes < 60 ? `Last order ${minutes}m ago` : `Last order ${Math.floor(minutes / 60)}h ago`;
}

/** "20,000+" counts up to 20000 and ends in "+". */
export function splitCount(text: string): { number: number; tail: string } {
  const [, digits = "0", tail = ""] = text.match(/^\s*(\d[\d,]*)(.*)$/) ?? [];
  return { number: Number(digits.replace(/,/g, "")), tail: tail.trim() };
}
