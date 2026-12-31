import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { HAMPER_IDEAS } from "../../data/hamperIdeas";
import { HOME_SECTION_TYPES, defaultHomeLayout } from "../../lib/homepageLayout";
import { readableInk } from "../../pages/studio/readableInk";
import { HOME_HAMPERS } from "./GiftStories";

describe("homepage", () => {
  it("shows the same hamper names and prices as the hampers page", () => {
    for (const item of HOME_HAMPERS) {
      const idea = HAMPER_IDEAS.find((entry) => entry.slug === item.slug)!;
      expect(item.name).toBe(idea.name);
      expect(item.from).toBe(`৳${idea.price!.toLocaleString("en-US")}`);
      expect(existsSync(`public${idea.imageUrl}`)).toBe(true);
    }
  });
  it("has every photo on the hero wall", () => {
    const names = [...readFileSync("src/components/home/HeroWall.tsx", "utf8").matchAll(/"((?:draft|graphic)-[a-z-]+)"/g)].map((match) => match[1]);
    expect(names).toHaveLength(15);
    for (const name of names) expect(existsSync(`public/product-cards/${name}.webp`), name).toBe(true);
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
