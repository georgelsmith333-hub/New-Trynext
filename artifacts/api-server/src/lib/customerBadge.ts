/**
 * The customer count the owner gave. An admin save may have stored the old
 * built-in text, so that one text counts as "not set" too.
 */
export function currentCustomerBadge(stored: string | null | undefined): string {
  return !stored || stored.trim() === "5,000+ Happy Customers" ? "20,000+ Happy Customers" : stored;
}
