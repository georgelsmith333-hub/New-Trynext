import { describe, expect, it, vi } from "vitest";
import { EDITORIAL_GUIDES } from "../src/content/editorialGuides";
import { injectMeta, isKnownAppPath, onRequest, setNoindexMeta } from "./_middleware";

const baseHtml = `<!doctype html><html><head>
<title>Trynext Lifestyle | Premium Custom Apparel Bangladesh</title>
<meta name="description" content="home">
<link rel="canonical" href="https://trynext.shop/">
<meta property="og:type" content="website">
<meta property="og:title" content="home">
<meta property="og:description" content="home">
<meta property="og:image" content="https://trynext.shop/opengraph.jpg">
<meta property="og:url" content="https://trynext.shop/">
<meta name="twitter:title" content="home">
<meta name="twitter:description" content="home">
<meta name="twitter:image" content="https://trynext.shop/opengraph.jpg">
</head><body><div id="root"></div></body></html>`;

function context(path: string, userAgent: string, apiUrl = "") {
  const assets = { fetch: vi.fn().mockResolvedValue(new Response(baseHtml, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  })) };
  return {
    request: new Request(`https://trynext.shop${path}`, { headers: { "user-agent": userAgent } }),
    env: { ASSETS: assets, API_URL: apiUrl },
    params: {},
    waitUntil: vi.fn(),
  } as any;
}

describe("public crawler and route hardening", () => {
  it("replaces route-specific canonical and OG URL even with normal tag whitespace", () => {
    const html = injectMeta(baseHtml, {
      title: "Article | Trynext Lifestyle Blog",
      description: "A useful article.",
      canonical: "https://trynext.shop/blog/article",
      ogType: "article",
      ogImage: "https://trynext.shop/article.jpg",
      jsonLd: [],
    });
    expect(html).toContain('<link rel="canonical" href="https://trynext.shop/blog/article"');
    expect(html).toContain('<meta property="og:url" content="https://trynext.shop/blog/article"');
    expect(html).not.toContain('<meta property="og:url" content="https://trynext.shop/"');
  });

  it("recognizes supported dynamic and static app routes but not arbitrary paths", () => {
    expect(isKnownAppPath("/design-studio")).toBe(true);
    expect(isKnownAppPath("/product/personalized-photo-mug")).toBe(true);
    expect(isKnownAppPath("/blog/article")).toBe(true);
    expect(isKnownAppPath("/not-a-real-route")).toBe(false);
  });

  it("returns a noindex 404 instead of the homepage for an unknown app path", async () => {
    const response = await onRequest(context("/not-a-real-route", "Mozilla/5.0"));
    expect(response.status).toBe(404);
    expect(response.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
    const body = await response.text();
    expect(body).toContain("<h1>Page not found</h1>");
    expect(body).toContain("https://trynext.shop/");
  });

  it("serves truthful Design Studio metadata to crawlers without indexing the editor", async () => {
    const response = await onRequest(context("/design-studio", "Googlebot/2.1"));
    expect(response.status).toBe(200);
    expect(response.headers.get("X-Robots-Tag")).toBe("noindex, follow");
    const body = await response.text();
    expect(body).toContain("Design Studio | Personalize Custom Apparel | Trynext Lifestyle");
    expect(body).toContain('<link rel="canonical" href="https://trynext.shop/design-studio"');
    expect(body).toContain('<meta property="og:url" content="https://trynext.shop/design-studio"');
  });

  it("returns a true noindex 404 when the blog API confirms a missing article", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("not found", { status: 404 })));
    const response = await onRequest(context("/blog/does-not-exist", "Googlebot/2.1", "https://api.example.test"));
    expect(response.status).toBe(404);
    expect(response.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
    expect(await response.text()).toContain("<h1>Page not found</h1>");
    vi.unstubAllGlobals();
  });

  it("makes the 404 HTML agree with its noindex header", async () => {
    const ctx = context("/not-a-real-route", "Googlebot/2.1");
    ctx.env.ASSETS.fetch.mockResolvedValue(new Response(
      baseHtml.replace("</head>", '<meta name="robots" content="index, follow, max-image-preview:large" /></head>'),
      { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } },
    ));
    const response = await onRequest(ctx);
    const html = await response.text();
    expect(response.status).toBe(404);
    expect(response.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
    expect(html).toContain('<meta name="robots" content="noindex, nofollow" />');
    expect(html).not.toContain("index, follow");
  });

  it("replaces an existing robots tag or inserts one when the shell has none", () => {
    expect(setNoindexMeta('<head><meta name="robots" content="index, follow"></head>'))
      .toBe('<head><meta name="robots" content="noindex, nofollow" /></head>');
    expect(setNoindexMeta("<head></head>")).toContain('<meta name="robots" content="noindex, nofollow" />');
  });

  it("hands search bots to the mug and drinkware crawler renderers instead of the plain shell", async () => {
    for (const path of ["/custom-mugs-bangladesh", "/custom-drinkware-bangladesh", "/blog"]) {
      const ctx = context(path, "Googlebot/2.1");
      const rendered = new Response("rendered category", { status: 200 });
      ctx.next = vi.fn().mockResolvedValue(rendered);
      const response = await onRequest(ctx);
      expect(response).toBe(rendered);
      expect(ctx.next).toHaveBeenCalledTimes(1);
      expect(ctx.env.ASSETS.fetch).not.toHaveBeenCalled();
    }
  });

  it("keeps people on the normal app shell for those category pages", async () => {
    const ctx = context("/custom-mugs-bangladesh", "Mozilla/5.0 (iPhone)");
    ctx.next = vi.fn();
    await onRequest(ctx);
    expect(ctx.next).not.toHaveBeenCalled();
    expect(ctx.env.ASSETS.fetch).toHaveBeenCalledTimes(1);
  });

  it("renders real product tags for bots even when the API_URL setting is unset", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      id: 7, name: "Dhaka Skyline Tee", description: "Soft cotton tee.", price: "1200", stock: 5,
      imageUrl: "https://pub.example.dev/tee.jpg",
    }), { status: 200, headers: { "Content-Type": "application/json" } }));
    vi.stubGlobal("fetch", fetchMock);
    const response = await onRequest(context("/product/dhaka-skyline-tee", "Googlebot/2.1", ""));
    const html = await response.text();
    expect(String(fetchMock.mock.calls[0][0])).toMatch(/^https:\/\/[^/]+\/api\/products\/dhaka-skyline-tee$/);
    expect(html).toContain("<title>Dhaka Skyline Tee | Trynext Lifestyle</title>");
    expect(html).toContain('"@type":"Product"');
    expect(html).toContain('"@type":"MerchantReturnPolicy"');
    expect(html).toContain('"merchantReturnDays":7');
    expect(html).not.toContain("aggregateRating");
    expect(html).toContain('https://trynext.shop/return-policy');
    expect(response.headers.get("X-Prerendered")).toBe("1");
    vi.unstubAllGlobals();
  });

  it("still lets an explicit API_URL setting take precedence", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("nope", { status: 500 }));
    vi.stubGlobal("fetch", fetchMock);
    await onRequest(context("/product/dhaka-skyline-tee", "Googlebot/2.1", "https://api.example.test"));
    expect(String(fetchMock.mock.calls[0][0])).toBe("https://api.example.test/api/products/dhaka-skyline-tee");
    vi.unstubAllGlobals();
  });

  it("gives search bots real tags, a heading and links on fixed pages instead of the homepage shell", async () => {
    const response = await onRequest(context("/faq", "Googlebot/2.1"));
    const html = await response.text();
    expect(response.status).toBe(200);
    expect(response.headers.get("X-Prerendered")).toBe("1");
    expect(html).toContain("<title>FAQ — Frequently Asked Questions | Trynext Lifestyle</title>");
    expect(html).toContain('<link rel="canonical" href="https://trynext.shop/faq"');
    expect(html).toContain("<h1>Frequently Asked Questions</h1>");
    // Inside #root, so the app replaces it instead of rendering beside it.
    expect(html).toContain('<div id="root"><main data-prerendered="1">');
    expect(html).toContain('href="https://trynext.shop/custom-cap-bangladesh"');
    expect(html).not.toContain('<link rel="canonical" href="https://trynext.shop/"');
  });

  it("uses the category address as the canonical for known shop categories", async () => {
    const response = await onRequest(context("/products?category=hoodies", "Googlebot/2.1"));
    const html = await response.text();
    expect(html).toContain("<title>Custom Hoodies in Bangladesh | Trynext Lifestyle</title>");
    expect(html).toContain('<link rel="canonical" href="https://trynext.shop/products?category=hoodies"');
  });

  it("leaves people on the normal app shell for fixed pages", async () => {
    const ctx = context("/faq", "Mozilla/5.0 (iPhone)");
    const response = await onRequest(ctx);
    const html = await response.text();
    expect(html).not.toContain("data-prerendered");
    expect(ctx.env.ASSETS.fetch).toHaveBeenCalledTimes(1);
  });

  it("never publishes seeded rating columns as customer reviews", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({
      id: 1, name: "Classic White Tee", price: "550", stock: 5, rating: "4.80", reviewCount: 124,
    }), { status: 200 })));
    const html = await (await onRequest(context("/product/classic-white-tee", "Googlebot/2.1"))).text();
    vi.unstubAllGlobals();
    expect(html).toContain('"@type":"Product"');
    expect(html).not.toContain("aggregateRating");
    expect(html).not.toContain("ratingValue");
  });

  it("sends search bots to the guide renderer instead of a database 404", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("not found", { status: 404 }));
    vi.stubGlobal("fetch", fetchMock);
    expect(EDITORIAL_GUIDES.length).toBeGreaterThan(0);
    for (const guide of EDITORIAL_GUIDES) {
      const ctx = context(`/blog/${guide.slug}`, "Googlebot/2.1");
      const rendered = new Response("guide", { status: 200 });
      ctx.next = vi.fn().mockResolvedValue(rendered);
      expect(await onRequest(ctx), guide.slug).toBe(rendered);
    }
    expect(fetchMock).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it("permanently moves the old mug address for people and bots, keeping the query", async () => {
    for (const agent of ["Googlebot/2.1", "Mozilla/5.0 (iPhone)"]) {
      const response = await onRequest(context("/custom-mug-bangladesh?utm_source=x", agent));
      expect(response.status).toBe(301);
      expect(response.headers.get("Location")).toBe("https://trynext.shop/custom-mugs-bangladesh?utm_source=x");
    }
  });

  it("gives landing pages their own heading and text inside the app root", async () => {
    const html = await (await onRequest(context("/custom-cap-bangladesh", "Googlebot/2.1"))).text();
    expect(html).toContain('<div id="root"><main data-prerendered="1"><h1>Custom Cap Bangladesh</h1>');
    expect(html).toContain("<title>Custom Cap Bangladesh — Personalized Caps with Name &amp; Logo | Trynext Lifestyle</title>");
  });

  it("shows bots the product's price and description, not just tags", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({
      id: 7, name: "Skyline Tee", description: "Costs $& more.", price: "550", stock: 5,
    }), { status: 200 })));
    const html = await (await onRequest(context("/product/skyline-tee", "Googlebot/2.1"))).text();
    vi.unstubAllGlobals();
    expect(html).toContain('<div id="root"><main data-prerendered="1"><h1>Skyline Tee</h1>');
    expect(html).toContain("Price: ৳550. In stock.");
    expect(html).toContain("<p>Costs $&amp; more.</p>");
  });

  it("finds products whose address has accents or Bangla letters", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ id: 9, name: "Home Café Mug", price: "625", stock: 1 }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const html = await (await onRequest(context("/product/home-café", "Googlebot/2.1", "https://api.example.test"))).text();
    vi.unstubAllGlobals();
    expect(String(fetchMock.mock.calls[0][0])).toBe("https://api.example.test/api/products/home-caf%C3%A9");
    expect(html).toContain('<link rel="canonical" href="https://trynext.shop/product/home-caf%C3%A9"');
  });

  it("never claims to be the homepage when the API is slow or down", async () => {
    for (const reply of [() => Promise.reject(new Error("timeout")), () => Promise.resolve(new Response("x", { status: 500 }))]) {
      vi.stubGlobal("fetch", vi.fn().mockImplementation(reply));
      const response = await onRequest(context("/product/skyline-tee", "Googlebot/2.1"));
      const html = await response.text();
      // Search engines are told to come back; link previews still get a page.
      expect(response.status).toBe(503);
      expect(response.headers.get("Retry-After")).toBe("300");
      expect((await onRequest(context("/product/skyline-tee", "facebookexternalhit/1.1"))).status).toBe(200);
      expect(html).toContain('<link rel="canonical" href="https://trynext.shop/product/skyline-tee" />');
      expect(response.headers.get("Cache-Control")).toBe("no-store");
    }
    vi.unstubAllGlobals();
  });

  it("keeps the last good copy for crawlers when the API is busy, but not after a 404", async () => {
    const store = new Map<string, Response>();
    vi.stubGlobal("caches", { default: {
      match: async (key: string) => store.get(key)?.clone(),
      put: async (key: string, value: Response) => { store.set(key, value); },
    } });
    const now = vi.spyOn(Date, "now");
    const post = JSON.stringify({ id: 2, title: "Mug Ideas", content: "Text", slug: "mug-ideas" });
    const visit = async (status: number, body: string) => {
      vi.stubGlobal("fetch", vi.fn().mockImplementation(async () => new Response(body, { status })));
      return onRequest(context("/blog/mug-ideas", "Googlebot/2.1"));
    };
    try {
      now.mockReturnValue(1_000_000);
      expect(await (await visit(200, post)).text()).toContain("Mug Ideas");
      now.mockReturnValue(1_000_000 + 60 * 60_000);
      const busy = await visit(429, "busy");
      expect(busy.status).toBe(200);
      expect(await busy.text()).toContain("Mug Ideas");
      expect((await visit(404, "{}")).status).toBe(404);
    } finally { now.mockRestore(); vi.unstubAllGlobals(); }
  });

  it("gives crawlers the real product and hamper lists, and sends old addresses on", async () => {
    const beauty = await (await onRequest(context("/beauty", "Googlebot/2.1"))).text();
    expect(beauty).toContain("<h1>Beauty and Personal Care in Bangladesh</h1>");
    expect(beauty).toContain("Relief Sun: Rice + Probiotics");
    expect(beauty).toContain('href="https://trynext.shop/beauty"');
    const item = await (await onRequest(context("/beauty/cosrx-snail-96", "Googlebot/2.1"))).text();
    expect(item).toContain("Price in Bangladesh | Trynext Lifestyle</title>");
    expect(item).toContain('<link rel="canonical" href="https://trynext.shop/beauty/cosrx-snail-96"');
    expect(beauty).toContain('href="https://trynext.shop/beauty/cosrx-snail-96"');
    expect((await onRequest(context("/beauty/no-such-thing", "Mozilla/5.0"))).status).toBe(404);
    const hampers = await (await onRequest(context("/hampers", "Googlebot/2.1"))).text();
    expect(hampers).toContain("Eid Morning Hamper");
    for (const [from, to] of [["/cosmetics", "/beauty"], ["/blog/title-started-1st-blog", "/blog"]]) {
      const moved = await onRequest(context(from, "Mozilla/5.0"));
      expect(moved.status).toBe(301);
      expect(new URL(moved.headers.get("location")!).pathname).toBe(to);
    }
  });
});
