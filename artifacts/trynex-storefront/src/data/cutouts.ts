/**
 * Product photos that also exist without their background, in three files:
 * /cutouts/<name>.webp (800 px), /cutouts/small/<name>.webp (360 px) and
 * /cutouts/depth/<name>.webp (how far each part stands out, for the 3D theme).
 * The name is the file name of the product's own photo, so a product with a new
 * photo simply goes back to showing that photo.
 */
const NAMES = new Set([
  "T-Shirt-Combo-2-in-1-Couple-Set",
  "beauty-cerave-cream",
  "beauty-maybelline-matte-ink",
  "beauty-nivea-soft",
  "beauty-ordinary-rosehip",
  "beauty-simple-facial-wash",
  "classic-dad-hat",
  "classic-white-tee",
  "couple-tshirt-set",
  "custom-snapback-cap",
  "draft-cap-bengal-wave",
  "draft-cap-city-lines",
  "draft-cap-dhaka-coordinates",
  "draft-cap-good-energy",
  "draft-cap-river-mark",
  "draft-cap-simple-signal",
  "draft-cap-street-grid",
  "draft-cap-sunrise-badge",
  "draft-cap-tn-everyday",
  "draft-cap-weekend-route",
  "draft-hoodie-after-hours",
  "draft-hoodie-bengal-block-print",
  "draft-hoodie-city-shelter",
  "draft-hoodie-cloud-break",
  "draft-hoodie-dhaka-transit",
  "draft-hoodie-good-days-ahead",
  "draft-hoodie-monsoon-club",
  "draft-hoodie-night-market",
  "draft-hoodie-quiet-rebel",
  "draft-hoodie-river-runner",
  "draft-long-sleeve-shirt-bengal-coordinates",
  "draft-long-sleeve-shirt-city-bicycle",
  "draft-long-sleeve-shirt-dhaka-after-dark",
  "draft-long-sleeve-shirt-made-for-the-journey",
  "draft-long-sleeve-shirt-north-star-lines",
  "draft-long-sleeve-shirt-quiet-motion",
  "draft-long-sleeve-shirt-rainy-day-club",
  "draft-long-sleeve-shirt-river-current",
  "draft-long-sleeve-shirt-streetlight-study",
  "draft-mug-bengal-sun",
  "draft-mug-good-morning-type",
  "draft-mug-home-cafe",
  "draft-mug-monsoon-desk",
  "draft-mug-morning-dhaka",
  "draft-mug-old-town-cup",
  "draft-mug-river-morning",
  "draft-mug-small-joys",
  "draft-mug-tea-break-club",
  "draft-mug-workday-ritual",
  "draft-short-sleeve-t-shirt-dhaka-skyline",
  "draft-short-sleeve-t-shirt-everyday-good-energy",
  "draft-short-sleeve-t-shirt-minimal-tiger-stripe",
  "draft-short-sleeve-t-shirt-monsoon-geometry",
  "draft-short-sleeve-t-shirt-old-town-lettering",
  "draft-short-sleeve-t-shirt-rickshaw-lines",
  "draft-short-sleeve-t-shirt-river-delta",
  "draft-short-sleeve-t-shirt-sunset-over-bengal",
  "draft-short-sleeve-t-shirt-tea-garden-shapes",
  "draft-short-sleeve-t-shirt-weekend-street-grid",
  "draft-white-sublimation-water-bottle-bengal-lines",
  "draft-white-sublimation-water-bottle-city-hike",
  "draft-white-sublimation-water-bottle-daily-reset",
  "draft-white-sublimation-water-bottle-dhaka-motion",
  "draft-white-sublimation-water-bottle-everyday-orbit",
  "draft-white-sublimation-water-bottle-good-route",
  "draft-white-sublimation-water-bottle-monsoon-blue",
  "draft-white-sublimation-water-bottle-move-light",
  "draft-white-sublimation-water-bottle-river-flow",
  "draft-white-sublimation-water-bottle-simple-current",
  "gift-balloon-pop-birthday",
  "gift-eid-morning",
  "gift-rose-and-gold",
  "graphic-print-tee",
  "magic-color-changing-mug",
  "personalized-photo-mug",
  "premium-pullover-hoodie",
  "zip-up-hoodie",
]);

export const CUTOUT_NAMES: readonly string[] = [...NAMES];

/** The cut-out that belongs to a product photo, or null. */
export function cutoutName(photo: string | null | undefined): string | null {
  const name = photo?.split("?")[0].split("/").pop()?.replace(/\.\w+$/, "") ?? "";
  return NAMES.has(name) ? name : null;
}
export const cutoutUrl = (name: string, size: "large" | "small" = "large") => `/cutouts/${size === "small" ? "small/" : ""}${name}.webp`;
export const depthUrl = (name: string) => `/cutouts/depth/${name}.webp`;
