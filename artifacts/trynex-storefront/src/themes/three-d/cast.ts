/** Who stands on which stage. Names are files in public/cutouts. */
const TEE = "draft-short-sleeve-t-shirt-sunset-over-bengal", MUG = "draft-mug-morning-dhaka", HOODIE = "draft-hoodie-river-runner", CAP = "draft-cap-bengal-wave";
const LONG = "draft-long-sleeve-shirt-rainy-day-club", BOTTLE = "draft-white-sublimation-water-bottle-city-hike", BLUE = "draft-hoodie-cloud-break";

/** Homepage: every product with the word that belongs to it. */
export const HERO_CAST = [
  { photo: TEE, word: "T-shirts.", label: "Custom T-shirts", href: "/products?category=t-shirts" },
  { photo: MUG, word: "mugs.", label: "Photo mugs", href: "/products?category=mugs" },
  { photo: HOODIE, word: "hoodies.", label: "Custom hoodies", href: "/products?category=hoodies" },
  { photo: CAP, word: "caps.", label: "Custom caps", href: "/products?category=caps" },
  { photo: LONG, word: "long sleeves.", label: "Long-sleeve shirts", href: "/products?category=long-sleeve-shirts" },
  { photo: BOTTLE, word: "bottles.", label: "Water bottles", href: "/products?category=water-bottles" },
  { photo: BLUE, word: "your idea.", label: "Design your own", href: "/design-studio" },
] as const;
export const HERO_PHOTOS: readonly string[] = HERO_CAST.map((item) => item.photo);

export const STAGES = {
  shop: [HOODIE, MUG, TEE, CAP, BOTTLE],
  tees: [TEE, "draft-short-sleeve-t-shirt-old-town-lettering", "draft-short-sleeve-t-shirt-tea-garden-shapes"],
  hoodies: [HOODIE, BLUE, "draft-hoodie-night-market"],
  mugs: [MUG, "draft-mug-home-cafe", "draft-mug-bengal-sun"],
  drinkware: [MUG, BOTTLE, "draft-mug-tea-break-club"],
  caps: [CAP, "draft-cap-good-energy", "draft-cap-street-grid"],
  longs: [LONG, "draft-long-sleeve-shirt-city-bicycle", "draft-long-sleeve-shirt-north-star-lines"],
  gifts: ["gift-rose-and-gold", "gift-eid-morning", "gift-balloon-pop-birthday"],
  beauty: ["beauty-cerave-cream", "beauty-ordinary-rosehip", "beauty-simple-facial-wash", "beauty-maybelline-matte-ink"],
  team: [LONG, TEE, CAP, HOODIE],
  read: ["draft-short-sleeve-t-shirt-old-town-lettering", "draft-mug-good-morning-type", "draft-hoodie-bengal-block-print"],
  studio: ["draft-short-sleeve-t-shirt-weekend-street-grid", "draft-mug-bengal-sun", "draft-hoodie-night-market", "draft-cap-good-energy"],
  mug: [MUG],
  bottle: [BOTTLE],
  hoodie: [BLUE],
  tee: ["draft-short-sleeve-t-shirt-everyday-good-energy"],
  cap: ["draft-cap-sunrise-badge"],
  gift: ["gift-rose-and-gold"],
} as const satisfies Record<string, readonly string[]>;
export type StageName = keyof typeof STAGES;
