import { describe, expect, it } from "vitest";
import { BEAUTY_PRODUCTS } from "@/data/beautyProducts";
import { HAMPER_IDEAS } from "@/data/hamperIdeas";
import { NO_EXTRAS, applyBeauty, applyHampers } from "./catalogExtras";

describe("owner's catalogue changes", () => {
  it("shows the built-in list when nothing was changed", () => {
    expect(applyBeauty(NO_EXTRAS)).toEqual(BEAUTY_PRODUCTS);
    expect(applyHampers(NO_EXTRAS)).toEqual(HAMPER_IDEAS);
  });

  it("applies price, photo, stock and visibility", () => {
    const list = applyBeauty({ hampers: {}, beauty: { "boj-relief-sun": { price: 1600, oldPrice: 1800, imageUrl: "/images/a.jpg", soldOut: true }, "biore-aqua-rich": { hidden: true } } });
    expect(list.find((item) => item.slug === "boj-relief-sun")).toMatchObject({ price: 1600, oldPrice: 1800, imageUrl: "/images/a.jpg", soldOut: true });
    expect(list.some((item) => item.slug === "biore-aqua-rich")).toBe(false);
    expect(applyBeauty({ hampers: {}, beauty: { "biore-aqua-rich": { hidden: true } } }, true)).toHaveLength(BEAUTY_PRODUCTS.length);
  });

  it("puts added items first and survives odd data", () => {
    const beauty = applyBeauty({ hampers: {}, beauty: { "my-serum": { custom: true, name: "My Serum", group: "nonsense", price: 900 }, ghost: { price: 5 } } });
    expect(beauty[0]).toMatchObject({ slug: "my-serum", category: "body", price: 900 });
    expect(beauty.some((item) => item.slug === "ghost")).toBe(false);
    expect(applyHampers({ beauty: {}, hampers: { mine: { custom: true, name: "Mine", items: ["Rose"] } } })[0]).toMatchObject({ slug: "mine", items: ["Rose"], mood: "love" });
  });
});
