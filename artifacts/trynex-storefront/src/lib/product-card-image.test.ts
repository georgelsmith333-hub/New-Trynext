import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PRODUCT_CARD_IMAGES } from "../data/productCardImages";
import { resolveCardImageUrl, resolveImageUrl } from "./utils";

describe("product card photos", () => {
  it("has a small file for every listed photo", () => {
    for (const name of PRODUCT_CARD_IMAGES) expect(existsSync(`public${resolveCardImageUrl(`https://pub-x.r2.dev/product-images/${name}`)}`), name).toBe(true);
  });
  it("keeps the full photo for anything else", () => {
    for (const url of ["https://pub-x.r2.dev/product-images/new-upload.jpg", "/images/a.png", "", null]) expect(resolveCardImageUrl(url)).toBe(resolveImageUrl(url));
  });
});
