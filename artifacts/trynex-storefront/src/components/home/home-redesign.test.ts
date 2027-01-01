import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { HAMPER_IDEAS } from "../../data/hamperIdeas";
import { HOME_SECTION_TYPES, defaultHomeLayout } from "../../lib/homepageLayout";
import { readableInk } from "../../pages/studio/readableInk";
import { cutoutName } from "../../data/cutouts";
import { HOME_HAMPERS } from "./homeHampers";
import { ringProducts } from "./ProductRing";

describe("homepage", () => {
  it("slides only hampers that have a page entry, a price and a photo", () => {
    expect(HOME_HAMPERS).toHaveLength(9);
    for (const item of HOME_HAMPERS) {
      expect(HAMPER_IDEAS).toContain(item);
      expect(item.price).toBeGreaterThan(0);
      expect(existsSync(`public${item.imageUrl}`)).toBe(true);
    }
  });
  it("keeps the words of the hero: what the customer imagines, we craft", () => {
    const hero = readFileSync("src/components/home/TypewriterHero.tsx", "utf8");
    expect(hero).toContain("You Imagine,");
    expect(hero).toContain("We Craft");
  });
  it("puts a different kind of product next to each other on the round table", () => {
    const product = (id: number, categoryId: number, name: string) => ({ id, categoryId, name, imageUrl: `https://photos.example/product-images/${name}.jpg` });
    const list = [product(1, 1, "draft-mug-morning-dhaka"), product(2, 1, "draft-mug-home-cafe"), product(3, 2, "draft-hoodie-river-runner"), product(4, 3, "no-cutout-for-this-one")];
    for (const item of list.slice(0, 3)) expect(cutoutName(item.imageUrl), item.name).toBeTruthy();
    expect(ringProducts(list as never).map((item) => item.id)).toEqual([1, 3, 2]);
  });
  it("starts the round table only when its products are there", () => {
    const ring = readFileSync("src/components/home/ProductRing.tsx", "utf8");
    const outer = ring.slice(ring.indexOf("export function ProductRing"), ring.indexOf("function RingTable"));
    expect(outer).not.toContain("useWheel");
  });
  it("offers every section once in the Page Builder, hero first", () => {
    const layout = defaultHomeLayout();
    expect(layout[0].type).toBe("hero");
    expect(layout.map((section) => section.type).sort()).toEqual([...HOME_SECTION_TYPES].sort());
  });
  it("gives new studio text a colour that can be read", () => {
    expect(readableInk("#1a1a1a")).toBe("#ffffff");
    expect(readableInk("#ffffff")).toBe("#111111");
  });
});
