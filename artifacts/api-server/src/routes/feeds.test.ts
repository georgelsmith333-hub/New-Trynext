import { describe, expect, it, vi } from "vitest";
import express from "express";
import request from "supertest";

const mocks = vi.hoisted(() => ({ select: vi.fn() }));

vi.mock("@workspace/db", () => ({
  db: { select: mocks.select },
  productsTable: { createdAt: "created_at" },
  categoriesTable: { id: "id", name: "name" },
}));
vi.mock("drizzle-orm", () => ({ desc: (c: unknown) => c, eq: (a: unknown, b: unknown) => ({ a, b }) }));
vi.mock("../lib/logger", () => ({ logger: { warn: vi.fn(), error: vi.fn() } }));
vi.mock("../lib/storefrontUrl", () => ({ getStorefrontUrl: () => "https://trynext.shop" }));

import feedsRouter, { buildFeedItem } from "./feeds";

const base = {
  id: 1, slug: "red-tee", name: "Red & Blue Tee", description: "<p>Soft   cotton</p>",
  price: "1200", discountPrice: null, categoryId: 2,
  imageUrl: "https://pub.r2.dev/red.png", images: [], stock: 5,
};

describe("buildFeedItem", () => {
  it("builds a valid, escaped item", () => {
    const xml = buildFeedItem(base, "T-Shirts")!;
    expect(xml).toContain("<g:id>1</g:id>");
    expect(xml).toContain("<g:title>Red &amp; Blue Tee</g:title>");
    expect(xml).toContain("<g:description>Soft cotton</g:description>");
    expect(xml).toContain("<g:link>https://trynext.shop/product/red-tee</g:link>");
    expect(xml).toContain("<g:price>1200.00 BDT</g:price>");
    expect(xml).toContain("<g:availability>in_stock</g:availability>");
    expect(xml).toContain("<g:product_type>T-Shirts</g:product_type>");
    expect(xml).not.toContain("sale_price");
  });
  it("adds a sale price only when it is lower, and marks stock", () => {
    const xml = buildFeedItem({ ...base, discountPrice: "900", stock: 0 }, null)!;
    expect(xml).toContain("<g:sale_price>900.00 BDT</g:sale_price>");
    expect(xml).toContain("out_of_stock");
    expect(buildFeedItem({ ...base, discountPrice: "1500" }, null)).not.toContain("sale_price");
  });
  it("skips items without a usable picture or price", () => {
    expect(buildFeedItem({ ...base, imageUrl: null }, null)).toBeNull();
    expect(buildFeedItem({ ...base, price: "abc" }, null)).toBeNull();
  });
});

describe("GET /feeds/google-products.xml", () => {
  const app = express();
  app.use("/api", feedsRouter);

  it("serves the feed as XML", async () => {
    mocks.select
      .mockReturnValueOnce({ from: () => ({ orderBy: () => Promise.resolve([base]) }) })
      .mockReturnValueOnce({ from: () => Promise.resolve([{ id: 2, name: "T-Shirts" }]) });
    const res = await request(app).get("/api/feeds/google-products.xml");
    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toContain("application/xml");
    expect(res.text).toContain('xmlns:g="http://base.google.com/ns/1.0"');
    expect(res.text).toContain("<g:product_type>T-Shirts</g:product_type>");
  });

  it("returns 503 when the catalogue is unavailable", async () => {
    mocks.select.mockReturnValueOnce({ from: () => ({ orderBy: () => Promise.reject(new Error("db down")) }) });
    const res = await request(app).get("/api/feeds/google-products.xml");
    expect(res.status).toBe(503);
  });
});
