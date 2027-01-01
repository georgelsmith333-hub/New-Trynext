import { HAMPER_IDEAS, type HamperIdea } from "@/data/hamperIdeas";

const SLUGS = ["rose-and-gold", "balloon-pop-birthday", "ma-with-love", "eid-morning", "first-anniversary", "glow-and-relax", "graduate", "little-one-birthday", "get-well-soon"];

/** The hampers shown outside the hampers page, one or two per occasion. */
export const HOME_HAMPERS: readonly HamperIdea[] = SLUGS.map((slug) => HAMPER_IDEAS.find((item) => item.slug === slug)).filter((item): item is HamperIdea => Boolean(item?.price && item.imageUrl));
