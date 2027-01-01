import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BEAUTY_CATEGORIES, BEAUTY_NEEDS, BEAUTY_PRODUCTS } from "./beautyProducts";
import { HAMPER_IDEAS, HAMPER_MOODS } from "./hamperIdeas";

describe("beauty range", () => {
  it("has more than fifty unique products and something in every section", () => {
    expect(BEAUTY_PRODUCTS.length).toBeGreaterThan(50);
    expect(new Set(BEAUTY_PRODUCTS.map((item) => item.slug)).size).toBe(BEAUTY_PRODUCTS.length);
    for (const { id } of BEAUTY_CATEGORIES) expect(BEAUTY_PRODUCTS.filter((item) => item.category === id).length, id).toBeGreaterThanOrEqual(6);
    for (const { id } of BEAUTY_NEEDS) expect(BEAUTY_PRODUCTS.filter((item) => item.needs.includes(id)).length, id).toBeGreaterThanOrEqual(4);
  });

  it("never lists banned whitening creams or makes medical or fairness promises", () => {
    const text = JSON.stringify(BEAUTY_PRODUCTS).toLowerCase();
    for (const banned of ["goree", "faiza", "chandni", "golden pearl", "due cream", "new face", "noor", "white pearl", "sandal beauty"]) expect(text).not.toContain(banned);
    for (const claim of ["whiten", "fairness", "fairer", "cure", "guarantee", "permanent", "100% original", "authorised", "authorized", "best seller"]) expect(text, claim).not.toContain(claim);
  });

  it("prices at least fifty products and never shows a zero price", () => {
    expect(BEAUTY_PRODUCTS.filter((item) => item.price).length).toBeGreaterThanOrEqual(50);
    for (const item of BEAUTY_PRODUCTS) if (item.price !== undefined) expect(item.price).toBeGreaterThan(0);
  });
});

describe("gift hamper ideas", () => {
  it("has more than twenty different mixed hampers", () => {
    expect(HAMPER_IDEAS.length).toBeGreaterThan(20);
    expect(new Set(HAMPER_IDEAS.map((item) => item.slug)).size).toBe(HAMPER_IDEAS.length);
    expect(new Set(HAMPER_IDEAS.map((item) => item.items.join())).size).toBe(HAMPER_IDEAS.length);
    for (const item of HAMPER_IDEAS) expect(item.items.length, item.slug).toBeGreaterThanOrEqual(4);
    for (const { id } of HAMPER_MOODS) expect(HAMPER_IDEAS.filter((item) => item.mood === id).length, id).toBeGreaterThanOrEqual(3);
  });
});

describe("pictures", () => {
  it("shows only real pack photos that exist, for every product", () => {
    const pictured = BEAUTY_PRODUCTS.filter((item) => item.imageUrl);
    expect(pictured.length).toBe(BEAUTY_PRODUCTS.length);
    for (const item of pictured) {
      expect(existsSync(`public${item.imageUrl}`), item.slug).toBe(true);
      expect(item.photoSource, item.slug).toMatch(/^(\d{8,14}|https:\/\/\S+)$/);
    }
  });
  it("has a photo for every hamper", () => {
    for (const item of HAMPER_IDEAS) expect(existsSync(`public${item.imageUrl}`), item.slug).toBe(true);
  });
});
