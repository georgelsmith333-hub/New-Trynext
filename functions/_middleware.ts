/* ═══════════════════════════════════════════════════════════════════════════
   Cloudflare Pages Middleware — Dynamic Rendering for Search Bots
   ───────────────────────────────────────────────────────────────────────────
   WHAT THIS DOES
   ──────────────
   Trynext is a React SPA. When Google/Bing crawl it they first see raw HTML
   with only generic meta tags, then come back days later to render JS.
   This "second wave" delay means product and blog pages can take months to
   rank properly.

   This middleware fixes it: requests from known search bots on dynamic page
   patterns (/product/:slug, /blog/:slug) receive the HTML with the correct
   page-specific title, description, OG tags, and JSON-LD already injected —
   no JavaScript required. Regular visitors always get the normal SPA.

   Google-approved technique: https://developers.google.com/search/docs/crawling-indexing/javascript/dynamic-rendering

   FALLBACK
   ────────
   If the API is unreachable or times out (4 s), the middleware falls back to
   serving the unmodified SPA. No user is ever broken.
═══════════════════════════════════════════════════════════════════════════ */

import { withSavedTheme } from "./_theme";
import { isMediaPath, serveMedia } from "./_media";
import { onRequest as apiGatewayOnRequest } from "./api/[[catchall]]";
import { resolveOrigins } from "./gateway-config";
import { RETURN_DAYS } from "../artifacts/trynex-storefront/src/content/businessFacts";
import { getEditorialGuide } from "../artifacts/trynex-storefront/src/content/editorialGuides";
import { blogContentBlock, botContentBlock, landingContentBlock, findBeautyItem, productContentBlock, resolveStaticPage } from "../artifacts/trynex-storefront/src/content/staticPageMeta";
import { LANDING_PAGES } from "../artifacts/trynex-storefront/src/data/landingPages";

// The verified custom domain is the canonical public origin. The Pages
// hostname remains available as a compatibility URL, but must not win SEO.
const SITE_URL = "https://trynext.shop";
const DEFAULT_OG = `${SITE_URL}/opengraph.jpg`;
const API_TIMEOUT_MS = 4000;

// Keep this aligned with App.tsx and public/manus-routes.json. Pages' catch-all
// rewrite must not turn a typo into a successful homepage shell.
const KNOWN_APP_PATHS = new Set([
  "/", "/products", "/shop", "/cart", "/checkout", "/track", "/track-order", "/blog",
  "/wishlist", "/shipping-policy", "/return-policy", "/privacy-policy", "/terms-of-service",
  "/referral", "/design-studio", "/design-studio-v1", "/design-studio-v2", "/hampers",
  "/hampers/build", "/sale", "/faq", "/about", "/contact", "/size-guide", "/seo-guide",
  "/custom-tshirt-bangladesh", "/custom-hoodie-bangladesh", "/custom-gift-bangladesh",
  "/corporate-gift-dhaka", "/custom-mug-bangladesh", "/custom-mugs-bangladesh",
  "/custom-drinkware-bangladesh", "/birthday-gift-bangladesh", "/custom-cap-bangladesh",
  "/custom-long-sleeve-bangladesh", "/reunion-tshirt-bangladesh", "/bulk-orders", "/beauty", "/cosmetics", "/login", "/signup", "/forgot-password", "/reset-password", "/account",
  "/privacy", "/terms", "/shipping", "/returns", "/refund", "/customize", "/design",
  "/gift-hampers", "/gift-hamper", "/admin", "/admin/login", "/admin/products", "/admin/categories",
  "/admin/orders", "/admin/blog", "/admin/customers", "/admin/backup", "/admin/automation",
  "/admin/settings", "/admin/facebook-import", "/admin/reviews", "/admin/tech-stack",
  "/admin/facebook-guide", "/admin/designer", "/admin/deployment", "/admin/hampers", "/admin/catalog-prices", "/admin/logs",
  "/admin/security", "/admin/seo", "/admin/promo-codes", "/admin/referrals", "/admin/newsletter",
  "/admin/db-cluster", "/admin/live-health", "/admin/page-builder", "/admin/theme", "/admin/mockups",
  "/admin/ai-developer", "/admin/roles", "/admin/secrets",
]);

const DESIGN_STUDIO_META = {
  title: "Design Studio | Personalize Custom Apparel | Trynext Lifestyle",
  description: "Create a custom apparel design with your own photo, text, and options in Trynext Lifestyle's Design Studio.",
};

// Addresses that moved for good: the second mug page, which competed with the
// fuller one, and a duplicate article published under the misspelled brand name.
const MOVED_PATHS: Record<string, string> = {
  "/custom-mug-bangladesh": "/custom-mugs-bangladesh",
  "/cosmetics": "/beauty",
  "/blog/title-started-1st-blog": "/blog",
  "/blog/behind-the-scenes-trynex-lifestyle": "/blog/behind-the-scenes-trynext-lifestyle",
};

// Put crawler text inside #root so the app replaces it when it starts.
function withRootContent(html: string, content: string): string {
  return html.replace('<div id="root">', () => `<div id="root">${content}`);
}

const BOT_PATTERNS = [
  "googlebot", "bingbot", "slurp", "duckduckbot", "baiduspider",
  "yandexbot", "facebookexternalhit", "twitterbot", "linkedinbot",
  "whatsapp", "telegrambot", "applebot", "ia_archiver", "petalbot",
  "mj12bot", "semrushbot", "ahrefsbot", "dotbot", "rogerbot",
  "perplexitybot", "claudebot", "gptbot", "chatgpt-user", "ccbot",
  "omgili", "screaming frog",
];

function isBot(ua: string): boolean {
  const lower = ua.toLowerCase();
  return BOT_PATTERNS.some((p) => lower.includes(p));
}

function esc(s: string): string {
  return String(s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function escJson(obj: unknown): string {
  return JSON.stringify(obj).replace(/</g, "\\u003c").replace(/>/g, "\\u003e");
}

async function fetchTimeout(url: string): Promise<Response | null> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), API_TIMEOUT_MS);
  try {
    return await fetch(url, { signal: ctrl.signal });
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

const COPY_FRESH_MS = 10 * 60_000;
const COPY_KEEP_SECONDS = 7 * 24 * 60 * 60;

/**
 * Product and post data for crawler pages, with the last good answer kept at
 * the edge. Crawlers share one API read limit, so a quick crawl could otherwise
 * receive the generic shell. A 404 from the API is always passed on.
 */
async function crawlerData(url: string, waitUntil?: (work: Promise<unknown>) => void): Promise<Response | null> {
  const cache = (globalThis as { caches?: { default?: Cache } }).caches?.default;
  const key = `${SITE_URL}/__crawler-data/v1/${encodeURIComponent(url)}`;
  const copy = await cache?.match(key).catch(() => undefined);
  if (copy && Date.now() - Number(copy.headers.get("X-Copied-At")) < COPY_FRESH_MS) return copy;

  const live = await fetchTimeout(url);
  if (live?.ok && cache) {
    const body = await live.text();
    try {
      if (JSON.parse(body)) {
        const save = cache.put(key, new Response(body, {
          headers: { "Content-Type": "application/json", "Cache-Control": `public, max-age=${COPY_KEEP_SECONDS}`, "X-Copied-At": String(Date.now()) },
        })).catch(() => undefined);
        if (waitUntil) waitUntil(save); else await save;
      }
    } catch { /* not JSON: the caller falls back, and nothing is kept */ }
    return new Response(body, { status: 200 });
  }
  if (live?.ok || live?.status === 404) return live;
  return copy ?? live;
}

/** Search engines, which come back after a 503. Link-preview bots do not. */
const isSearchCrawler = (ua: string) => /googlebot|bingbot|yandex|baiduspider|duckduckbot|applebot/i.test(ua);

export function injectMeta(html: string, opts: {
  title: string; description: string; canonical: string;
  ogType: string; ogImage: string; keywords?: string; jsonLd: unknown[];
}): string {
  const { title, description, canonical, ogType, ogImage, keywords, jsonLd } = opts;
  const t = esc(title); const d = esc(description);
  const c = esc(canonical); const img = esc(ogImage);

  html = html.replace(/<title>[^<]*<\/title>/i, `<title>${t}</title>`);
  const replaceContent = (pattern: RegExp, value: string) => {
    html = html.replace(pattern, (_match, prefix: string) => `${prefix}${value}"`);
  };
  replaceContent(/(<meta name="description"\s+content=")[^"]*"/i, d);
  html = html.replace(/(<link rel="canonical"\s+href=")[^"]*"/i, `$1${c}"`);
  replaceContent(/(<meta property="og:type"\s+content=")[^"]*"/i, esc(ogType));
  replaceContent(/(<meta property="og:title"\s+content=")[^"]*"/i, t);
  replaceContent(/(<meta property="og:description"\s+content=")[^"]*"/i, d);
  replaceContent(/(<meta property="og:image"\s+content=")[^"]*"/i, img);
  replaceContent(/(<meta property="og:url"\s+content=")[^"]*"/i, c);
  replaceContent(/(<meta name="twitter:title"\s+content=")[^"]*"/i, t);
  replaceContent(/(<meta name="twitter:description"\s+content=")[^"]*"/i, d);
  replaceContent(/(<meta name="twitter:image"\s+content=")[^"]*"/i, img);
  if (keywords) replaceContent(/(<meta name="keywords"\s+content=")[^"]*"/i, esc(keywords));

  const blocks = jsonLd
    .map((ld) => `  <script type="application/ld+json" data-cfasync="false">${escJson(ld)}</script>`)
    .join("\n");
  html = html.replace("</head>", `${blocks}\n</head>`);
  return html;
}

// Category pages with their own crawler renderer (functions/custom-*-bangladesh.ts).
// The global middleware must hand search bots to that renderer with next(); serving
// the plain shell here is what made these pages show the homepage title to Googlebot.
const COMMERCE_CATEGORY_PATHS = new Set(["/custom-mugs-bangladesh", "/custom-drinkware-bangladesh"]);

export function isKnownAppPath(path: string): boolean {
  if (path.startsWith("/beauty/")) return Boolean(findBeautyItem(path));
  if (KNOWN_APP_PATHS.has(path)) return true;
  return /^\/(product|blog|hampers)\/[^/]+$/.test(path);
}

const NOINDEX_META = '<meta name="robots" content="noindex, nofollow" />';

/** Replace the shell's `index, follow` robots tag (or add one) so the HTML agrees with the 404 header. */
export function setNoindexMeta(html: string): string {
  return /<meta\s+name=["']robots["'][^>]*>/i.test(html)
    ? html.replace(/<meta\s+name=["']robots["'][^>]*>/i, NOINDEX_META)
    : html.replace("</head>", `${NOINDEX_META}\n</head>`);
}

function notFoundHtml(html: string, path: string): string {
  const canonical = `${SITE_URL}${path || "/"}`;
  return setNoindexMeta(injectMeta(html, {
    title: "Page not found | Trynext Lifestyle",
    description: "The requested Trynext Lifestyle page could not be found.",
    canonical,
    ogType: "website",
    ogImage: DEFAULT_OG,
    jsonLd: [],
  })).replace(
    /<body([^>]*)>/i,
    `<body$1><main><h1>Page not found</h1><p>The requested Trynext Lifestyle page could not be found.</p><a href="${SITE_URL}/">Return to the homepage</a></main>`,
  );
}

function buildProductHtml(html: string, product: any, slug: string): string {
  const name = product.name || "Custom Product";
  const rawDesc = (product.description || "").replace(/<[^>]+>/g, "").trim();
  const desc = rawDesc.slice(0, 160) ||
    `Buy ${name} from Trynext Lifestyle. Premium quality, fast delivery across Bangladesh.`;
  const price = String(product.discountPrice || product.price || "");
  const image = product.imageUrl || DEFAULT_OG;
  const pageUrl = `${SITE_URL}/product/${encodeURIComponent(slug)}`;

  return injectMeta(html, {
    title: `${name} | Trynext Lifestyle`,
    description: desc,
    canonical: pageUrl,
    ogType: "product",
    ogImage: image,
    keywords: `${name}, buy ${name} bangladesh, custom ${name.toLowerCase()} bd, trynext lifestyle`,
    jsonLd: [
      {
        "@context": "https://schema.org", "@type": "Product",
        name, description: desc, image, sku: `TN-${product.id}`,
        brand: { "@type": "Brand", name: "Trynext Lifestyle" },
        offers: {
          "@type": "Offer", priceCurrency: "BDT", price,
          availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
          url: pageUrl, itemCondition: "https://schema.org/NewCondition",
          seller: { "@type": "Organization", name: "Trynext Lifestyle" },
          // Matches the public Return Policy page: back with us within 7 days, faulty or incorrect items.
          hasMerchantReturnPolicy: {
            "@type": "MerchantReturnPolicy", applicableCountry: "BD",
            returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
            merchantReturnDays: RETURN_DAYS, merchantReturnLink: `${SITE_URL}/return-policy`,
          },
        },
        // No aggregateRating here: product.rating/reviewCount are seeded columns,
        // not customer reviews. The page itself adds a rating from approved reviews.
      },
      {
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Shop", item: `${SITE_URL}/products` },
          { "@type": "ListItem", position: 3, name, item: pageUrl },
        ],
      },
    ],
  });
}

function buildBlogHtml(html: string, post: any, slug: string): string {
  const title = post.title || "Blog Post";
  const desc = post.excerpt || `Read "${title}" on Trynext Lifestyle blog.`;
  const image = post.imageUrl || DEFAULT_OG;
  const pageUrl = `${SITE_URL}/blog/${encodeURIComponent(slug)}`;
  const author = post.author || "Trynext Lifestyle";
  const tags: string[] = Array.isArray(post.tags) ? post.tags : [];

  return injectMeta(html, {
    title: `${title} | Trynext Lifestyle Blog`,
    description: desc.slice(0, 160),
    canonical: pageUrl,
    ogType: "article",
    ogImage: image,
    keywords: tags.join(", "),
    jsonLd: [
      {
        "@context": "https://schema.org", "@type": "BlogPosting",
        headline: title, description: desc,
        author: { "@type": "Person", name: author },
        datePublished: post.createdAt,
        dateModified: post.updatedAt || post.createdAt,
        publisher: {
          "@type": "Organization", name: "Trynext Lifestyle",
          logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.png` },
        },
        image, url: pageUrl,
        articleSection: post.category || "Fashion",
        keywords: tags.join(", "),
        mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
      },
      {
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
          { "@type": "ListItem", position: 3, name: title, item: pageUrl },
        ],
      },
    ],
  });
}

/* ─── Main entry point ───────────────────────────────────────────── */
export const onRequest: PagesFunction<{ API_URL: string }> = async (context) => {
  const { request, env, next } = context;
  const path = new URL(request.url).pathname;

  // Pages is currently serving the SPA asset for the nested API Function route
  // in production. Dispatch from the global middleware as a defensive, single
  // entry point so API methods can never be mistaken for index.html. The
  // sitemap is dynamic too and must use the same gateway response path.
  if (path === "/sitemap.xml" || path === "/api" || path.startsWith("/api/")) {
    return apiGatewayOnRequest(context as Parameters<typeof apiGatewayOnRequest>[0]);
  }
  if (request.method === "GET" && isMediaPath(path)) return serveMedia(context as unknown as Parameters<typeof serveMedia>[0]);

  if (request.method !== "GET") return env.ASSETS.fetch(request);

  const ua = request.headers.get("user-agent") || "";

  if (Object.hasOwn(MOVED_PATHS, path)) {
    const target = new URL(request.url);
    target.pathname = MOVED_PATHS[path];
    return Response.redirect(target.toString(), 301);
  }

  // Do not let the Pages catch-all rewrite manufacture a 200 homepage for a
  // typo. API requests and file-like paths have their own handlers.
  if (!path.startsWith("/api/") && !path.includes(".") && !isKnownAppPath(path)) {
    const baseRes = await env.ASSETS.fetch(new Request(new URL("/", request.url).toString()));
    const baseHtml = await baseRes.text();
    return new Response(notFoundHtml(baseHtml, path), {
      status: 404,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "public, max-age=30",
        "X-Robots-Tag": "noindex, nofollow",
      },
    });
  }

  // Editorial guides are code, not database posts. Looking them up in the API
  // answers 404, which told search engines these live pages were gone.
  const isGuide = path.startsWith("/blog/") && Boolean(getEditorialGuide(path.slice("/blog/".length)));
  if (isBot(ua) && (COMMERCE_CATEGORY_PATHS.has(path) || path === "/blog" || isGuide)) return next();

  const productMatch = path.match(/^\/product\/([^/]+)$/);
  const blogMatch = path.match(/^\/blog\/([^/]+)$/);
  const keywordSlug = path.replace(/^\//, "");
  const keywordPage = Object.hasOwn(LANDING_PAGES, keywordSlug) ? LANDING_PAGES[keywordSlug] : undefined;
  // Fixed pages (/faq, /about, /products ...): search bots get their own tags,
  // heading and links instead of the homepage shell.
  const staticPage = isBot(ua) && !productMatch && !blogMatch && !keywordPage
    ? resolveStaticPage(path, new URL(request.url).searchParams)
    : null;

  // Pass through: not a bot, or not a dynamic page pattern
  if (!isBot(ua) || (!productMatch && !blogMatch && !keywordPage && !staticPage)) {
    if (isBot(ua) && path === "/design-studio") {
      const baseRes = await env.ASSETS.fetch(new Request(new URL("/", request.url).toString()));
      const baseHtml = await baseRes.text();
      const canonical = `${SITE_URL}/design-studio`;
      return new Response(injectMeta(baseHtml, {
        ...DESIGN_STUDIO_META,
        canonical,
        ogType: "website",
        ogImage: DEFAULT_OG,
        jsonLd: [{
          "@context": "https://schema.org", "@type": "WebPage",
          name: DESIGN_STUDIO_META.title, description: DESIGN_STUDIO_META.description,
          url: canonical,
        }],
      }), {
        status: 200,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "X-Robots-Tag": "noindex, follow",
          "X-Prerendered": "1",
        },
      });
    }
    return withSavedTheme(request, await env.ASSETS.fetch(request));
  }

  if (staticPage) {
    const baseRes = await env.ASSETS.fetch(new Request(new URL("/", request.url).toString()));
    const baseHtml = await baseRes.text();
    try {
      const canonical = `${SITE_URL}${staticPage.canonical === "/" ? "/" : staticPage.canonical}`;
      const injected = withRootContent(injectMeta(baseHtml, {
        title: staticPage.title,
        description: staticPage.description,
        canonical,
        ogType: "website",
        ogImage: staticPage.image ? `${SITE_URL}${staticPage.image}` : DEFAULT_OG,
        jsonLd: [],
      }), botContentBlock(staticPage, SITE_URL));
      return new Response(injected, {
        status: 200,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=300",
          "X-Robots-Tag": "index, follow, max-image-preview:large",
          "X-Prerendered": "1",
        },
      });
    } catch {
      return baseRes;
    }
  }

  // Keyword landing page — static meta injection (no API call needed)
  if (keywordPage && !productMatch && !blogMatch) {
    const baseRes = await env.ASSETS.fetch(new Request(new URL("/", request.url).toString()));
    const baseHtml = await baseRes.text();
    try {
      const canonical = `${SITE_URL}/${keywordSlug}`;
      const title = `${keywordPage.seoTitle.replace(/ \| Trynext( Lifestyle)?$/, "")} | Trynext Lifestyle`;
      const injected = withRootContent(injectMeta(baseHtml, {
        title,
        description: keywordPage.description,
        canonical,
        ogType: "website",
        ogImage: DEFAULT_OG,
        keywords: keywordPage.keywords,
        jsonLd: [{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: keywordPage.h1,
          description: keywordPage.description,
          url: canonical,
          publisher: { "@type": "Organization", name: "Trynext Lifestyle", url: SITE_URL },
        }],
      }), landingContentBlock(keywordPage, SITE_URL));
      return new Response(injected, {
        status: 200,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=300",
          "X-Robots-Tag": "index, follow, max-image-preview:large",
          "X-Prerendered": "1",
        },
      });
    } catch {
      return baseRes;
    }
  }

  // The URL is percent-encoded (caf%C3%A9). Decode first, or encoding it again
  // for the API asks for a product that does not exist and answers 404.
  const rawSlug = (productMatch ?? blogMatch)![1];
  let slug = rawSlug;
  try { slug = decodeURIComponent(rawSlug); } catch { /* malformed escape: use it as sent */ }
  const type = productMatch ? "product" : "blog";
  // API_URL (a Pages setting) wins. When it is unset, use the committed read
  // origin from gateway-config, the same one the /api proxy already uses, so
  // search bots still get real product and blog tags instead of the homepage
  // shell. Only if neither exists do we serve the plain SPA.
  const apiBase = (env.API_URL || resolveOrigins(env as unknown as Record<string, string | undefined>).reads[0] || "").replace(/\/$/, "");
  if (!apiBase) return env.ASSETS.fetch(new Request(new URL("/", request.url).toString()));
  const apiUrl = type === "product"
    ? `${apiBase}/api/products/${encodeURIComponent(slug)}`
    : `${apiBase}/api/blog/${encodeURIComponent(slug)}`;

  // Fetch the SPA base HTML and the API data in parallel
  const [baseRes, apiRes] = await Promise.all([
    env.ASSETS.fetch(new Request(new URL("/", request.url).toString())),
    crawlerData(apiUrl, context.waitUntil?.bind(context)),
  ]);

  // API slow or down: the plain shell, but never with the homepage's canonical,
  // which would tell search engines this page is only a copy of the homepage.
  // Search engines get a 503, so they keep what they have and try again soon.
  const shellForThisPage = async () => new Response(
    (await baseRes.text()).replace(
      /<link rel="canonical"[^>]*>/i,
      () => `<link rel="canonical" href="${SITE_URL}/${type}/${encodeURIComponent(slug)}" />`,
    ),
    isSearchCrawler(ua)
      ? { status: 503, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Retry-After": "300" } }
      : { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } },
  );

  // A confirmed missing detail item is a real 404, not an indexable SPA shell.
  // Other API failures retain the resilient homepage fallback for visitors.
  if (!apiRes || !apiRes.ok) {
    if (apiRes?.status === 404) {
      const baseHtml = await baseRes.text();
      return new Response(notFoundHtml(baseHtml, path), {
        status: 404,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "public, max-age=30",
          "X-Robots-Tag": "noindex, nofollow",
        },
      });
    }
    return shellForThisPage();
  }

  let data: any;
  try { data = await apiRes.json(); } catch { return shellForThisPage(); }
  if (!data) return shellForThisPage();

  const baseHtml = await baseRes.text();

  try {
    const injected = type === "product"
      ? withRootContent(buildProductHtml(baseHtml, data, slug), productContentBlock(data, SITE_URL))
      : withRootContent(buildBlogHtml(baseHtml, data, slug), blogContentBlock(data, SITE_URL));

    return new Response(injected, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        // Cache at edge for 10 min so bots don't hammer the API
        "Cache-Control": "public, max-age=600, s-maxage=600, stale-while-revalidate=60",
        "X-Robots-Tag": "index, follow, max-image-preview:large",
        "X-Prerendered": "1",
      },
    });
  } catch {
    // If meta injection somehow fails, return the unmodified base HTML
    return new Response(baseHtml, {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }
};
