import { describe, expect, it } from "vitest";
import { LANDING_PAGES } from "../data/landingPages";
import { blogContentBlock, botContentBlock, landingContentBlock, productContentBlock, resolveStaticPage } from "./staticPageMeta";

const none = new URLSearchParams();

describe("resolveStaticPage", () => {
  it("gives every fixed page its own title, heading and canonical", () => {
    const paths = ["/", "/products", "/sale", "/faq", "/about", "/contact", "/size-guide", "/hampers", "/shipping-policy", "/return-policy", "/privacy-policy", "/terms-of-service", "/track", "/referral"];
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
    // Bottles are catalogue items only; custom bottle orders are on hold.
    expect(resolveStaticPage("/products", new URLSearchParams("category=water-bottles"))!.title).not.toMatch(/custom/i);
  });

  it("knows the category addresses the live shop uses", () => {
    for (const slug of ["t-shirts", "long-sleeve-shirts", "hoodies", "caps", "mugs", "water-bottles", "custom-orders"]) {
      expect(resolveStaticPage("/products", new URLSearchParams({ category: slug }))!.canonical).toBe(`/products?category=${slug}`);
    }
  });

  it("handles the offers tab", () => {
    const offers = resolveStaticPage("/products", new URLSearchParams("tab=offers"))!;
    expect(offers.canonical).toBe("/products?tab=offers");
    expect(offers.title).toContain("Special Offers");
  });

  it("ignores pages that are not fixed pages", () => {
    expect(resolveStaticPage("/checkout", none)).toBeNull();
    expect(resolveStaticPage("/admin", none)).toBeNull();
    expect(resolveStaticPage("/product/x", none)).toBeNull();
  });
});

describe("botContentBlock", () => {
  it("has one heading, a summary and absolute internal links, with text escaped", () => {
    const html = botContentBlock({ description: "A & B <c>", h1: "Heading" }, "https://trynext.shop");
    expect(html.match(/<h1>/g)).toHaveLength(1);
    expect(html).toContain("A &amp; B &lt;c&gt;");
    expect(html).toContain('href="https://trynext.shop/custom-cap-bangladesh"');
    expect(html).toContain('href="https://trynext.shop/faq"');
  });
});

describe("page-specific crawler text", () => {
  const site = "https://trynext.shop";

  it("shows a product's real price, stock and plain description", () => {
    const html = productContentBlock({ name: "Tee <1>", description: "<p>Soft</p><script>x()</script> cotton", price: "1200.00", discountPrice: "950", stock: 3, imageUrl: "/a.png" }, site);
    expect(html).toContain("<h1>Tee &lt;1&gt;</h1>");
    expect(html).toContain("Price: ৳950. In stock.");
    expect(html).toContain("<p>Soft cotton</p>");
    expect(html).toContain('src="https://trynext.shop/a.png"');
  });

  it("invents no price or stock when the data has none", () => {
    const html = productContentBlock({ name: "Tee", price: null, imageUrl: "javascript:alert(1)" }, site);
    expect(html).not.toContain("Price:");
    expect(html).toContain("Out of stock.");
    expect(html).not.toContain("<img");
  });

  it("keeps a blog post's paragraphs and drops its markup", () => {
    const html = blogContentBlock({ title: "T", excerpt: "E", content: "<h2>One</h2><p>Two & three</p>" }, site);
    expect(html).toContain("<p>One</p><p>Two &amp; three</p>");
  });

  it("renders every landing page with its own heading and intro", () => {
    for (const page of Object.values(LANDING_PAGES)) {
      const html = landingContentBlock(page, site);
      expect(html).toContain("<h1>");
      expect(html).not.toMatch(/href="\//);
    }
  });
});

describe("customer copy", () => {
  it("makes no unsupported superlative claims and has no link to the retired mug page", () => {
    const copy = JSON.stringify(LANDING_PAGES);
    expect(copy).not.toMatch(/#1|finest|best custom|sold elsewhere/i);
    expect(copy).not.toContain("/custom-mug-bangladesh");
    expect(LANDING_PAGES["custom-mug-bangladesh"]).toBeUndefined();
  });
});
