// The one place for commercial facts the owner confirmed on 2026-12-30.
// Pages, crawler text and structured data read these so they cannot drift
// apart again (the site used to state three delivery times and two return
// windows). Change a fact here only when the owner confirms a new one.

/** Days from delivery within which a returned item must reach Trynext. */
export const RETURN_DAYS = 7;

export const FACTS = {
  delivery: "Standard delivery takes 3–5 days across all 64 districts.",
  hurry: "Need it sooner? Ask for a hurry-up order. In special cases we can finish in as little as 24 hours, and we confirm on WhatsApp whether your date is possible before you pay.",
  deliveryShort: "3–5 days",
  hurryShort: "Hurry-up orders on request",
  returnWindow: "Check your parcel when it arrives and tell us about any problem within 3–4 days, so the item can be back in our hands within 7 days of delivery.",
  returnShort: `${RETURN_DAYS}-day returns for faulty or wrong items`,
  tshirtFabric: "100% cotton, with a cotton-polyester blend also available",
  hoodieFabric: "320 GSM or 340 GSM fleece",
  print: "DTF (Direct to Film)",
  printAnswer: "We print clothing with DTF (Direct to Film). Your artwork is printed on a special film and heat-pressed onto the fabric, so full-colour designs, photos and small text work on both light and dark garments.",
  minimum: "There is no minimum order. You can order 1 piece, or hundreds.",
  support: "We try to be online 24 hours a day on WhatsApp.",
  corporateTime: "Bulk orders usually take 5–7 days. Rush orders in about 3 days are possible for an extra charge.",
} as const;
