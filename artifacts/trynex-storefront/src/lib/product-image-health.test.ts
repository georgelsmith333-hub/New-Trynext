import { describe, expect, it } from "vitest";
import { auditProductImages, summarizeImageHealth, normalizeImageKey } from "./product-image-health";

const own = (n: string) => `/assets/products/${n}.png`;

describe("auditProductImages", () => {
  it("passes a product with a local primary image and a gallery", () => {
    const [row] = auditProductImages([{ id: 1, name: "Tee", imageUrl: own("tshirt_a"), images: [own("tshirt_a"), own("tshirt_a_back")] }]);
    expect(row.issues).toEqual([]);
    expect(row.imageCount).toBe(2);
  });

  it("flags a missing image", () => {
    const [row] = auditProductImages([{ id: 1, name: "Tee", imageUrl: "", images: [] }]);
    expect(row.issues).toEqual(["no-image"]);
  });

  it("flags a record that points at the placeholder", () => {
    const [row] = auditProductImages([{ id: 1, name: "Tee", imageUrl: "/images/product-placeholder.svg" }]);
    expect(row.issues).toContain("placeholder");
  });

  it("flags a single image as a low-priority gallery gap", () => {
    const [row] = auditProductImages([{ id: 1, name: "Tee", imageUrl: own("tshirt_a"), images: [own("tshirt_a")] }]);
    expect(row.issues).toEqual(["single-image"]);
  });

  it("separates stock photos from other external hosts", () => {
    const rows = auditProductImages([
      { id: 1, name: "Stock", imageUrl: "https://images.unsplash.com/photo-1?w=700", images: ["https://images.unsplash.com/photo-2"] },
      { id: 2, name: "CDN", imageUrl: "https://files.manuscdn.com/x/y.jpg", images: [own("a"), "https://files.manuscdn.com/x/y.jpg"] },
      { id: 3, name: "Own", imageUrl: "https://trynext.shop/assets/a.png", images: ["https://trynext.shop/assets/b.png"] },
    ]);
    expect(rows[0].issues).toContain("stock-photo");
    expect(rows[0].issues).not.toContain("external-host");
    expect(rows[1].issues).toContain("external-host");
    expect(rows[2].issues).toEqual([]);
  });

  it("flags retired /mockups/ URLs but not the approved v10.3 runtime folder", () => {
    const rows = auditProductImages([
      { id: 1, name: "Old", imageUrl: "/mockups/black-hoodie-front.png", images: [own("x")] },
      { id: 2, name: "New", imageUrl: "/mockups/psd-master-v10/runtime-roles/hoodie/black/front-base.png", images: [own("x2")] },
    ]);
    expect(rows[0].issues).toContain("retired-mockup");
    expect(rows[1].issues).not.toContain("retired-mockup");
  });

  it("reports which products share one picture, ignoring query strings", () => {
    const rows = auditProductImages([
      { id: 1, name: "A", imageUrl: `${own("same")}?v=1`, images: [own("a2")] },
      { id: 2, name: "B", imageUrl: own("same"), images: [own("b2")] },
      { id: 3, name: "C", imageUrl: own("different"), images: [own("c2")] },
    ]);
    expect(rows[0].issues).toContain("duplicate-image");
    expect(rows[0].sharedWith).toEqual(["B"]);
    expect(rows[2].issues).toEqual([]);
  });

  it("counts a repeated primary inside images only once", () => {
    const [row] = auditProductImages([{ id: 1, name: "A", imageUrl: own("a"), images: [own("a"), own("A")] }]);
    expect(row.imageCount).toBe(1);
  });
});

describe("summarizeImageHealth", () => {
  it("totals healthy products and per-issue counts", () => {
    const rows = auditProductImages([
      { id: 1, name: "Good", imageUrl: own("a"), images: [own("a"), own("b")] },
      { id: 2, name: "None", imageUrl: null },
      { id: 3, name: "One", imageUrl: own("c"), images: [own("c")] },
    ]);
    const summary = summarizeImageHealth(rows);
    expect(summary).toMatchObject({ total: 3, healthy: 1, withIssues: 2 });
    expect(summary.counts["no-image"]).toBe(1);
    expect(summary.counts["single-image"]).toBe(1);
  });
});

describe("normalizeImageKey", () => {
  it("drops query strings, fragments and case", () => {
    expect(normalizeImageKey(" /Assets/A.png?w=1#x ")).toBe("/assets/a.png");
  });
});
