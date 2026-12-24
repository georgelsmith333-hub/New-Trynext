import { describe, expect, it } from "vitest";
import { botContentBlock, resolveStaticPage } from "./staticPageMeta";

const none = new URLSearchParams();

describe("resolveStaticPage", () => {
  it("gives every fixed page its own title, heading and canonical", () => {
    const paths = ["/", "/products", "/blog", "/faq", "/about", "/contact", "/size-guide", "/hampers", "/shipping-policy", "/return-policy", "/privacy-policy", "/terms-of-service", "/track", "/referral"];
    const titles = new Set<string>();
    for (const path of paths) {
      const page = resolveStaticPage(path, none)!;
      expect(page, path).not.toBeNull();
      expect(page.canonical).toBe(path);
      expect(page.h1.length).toBeGreaterThan(2);
      expect(page.description.length).toBeGreaterThan(30);
      titles.add(page.title);
    }
    expect(titles.size).toBe(paths.length);
  });

  it("treats /shop as the shop page with the shop canonical", () => {
    expect(resolveStaticPage("/shop", none)!.canonical).toBe("/products");
  });

  it("uses a category title and canonical for known categories only", () => {
    const hoodies = resolveStaticPage("/products", new URLSearchParams("category=hoodies"))!;
    expect(hoodies.title).toBe("Custom Hoodies in Bangladesh | Trynext Lifestyle");
    expect(hoodies.canonical).toBe("/products?category=hoodies");
    const unknown = resolveStaticPage("/products", new URLSearchParams("category=not-a-category"))!;
    expect(unknown.canonical).toBe("/products");
    // Water bottles keep the generic shop page metadata.
    expect(resolveStaticPage("/products", new URLSearchParams("category=water-bottles"))!.canonical).toBe("/products");
  });

  it("handles the offers tab", () => {
    const offers = resolveStaticPage("/products", new URLSearchParams("tab=offers"))!;
    expect(offers.canonical).toBe("/products?tab=offers");
    expect(offers.title).toContain("Special Offers");
  });

  it("ignores pages that are not fixed pages", () => {
    expect(resolveStaticPage("/sale", none)).toBeNull();
    expect(resolveStaticPage("/checkout", none)).toBeNull();
    expect(resolveStaticPage("/admin", none)).toBeNull();
    expect(resolveStaticPage("/product/x", none)).toBeNull();
  });
});

describe("botContentBlock", () => {
  it("has one heading, a summary and absolute internal links, with text escaped", () => {
    const html = botContentBlock({ title: "t", description: "A & B <c>", h1: "Heading", canonical: "/" }, "https://trynext.shop");
    expect(html.match(/<h1>/g)).toHaveLength(1);
    expect(html).toContain("A &amp; B &lt;c&gt;");
    expect(html).toContain('href="https://trynext.shop/custom-cap-bangladesh"');
    expect(html).toContain('href="https://trynext.shop/faq"');
  });
});
