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

import { onRequest as apiGatewayOnRequest } from "./api/[[catchall]]";
import { resolveOrigins } from "./gateway-config";
import { getEditorialGuide } from "../artifacts/trynex-storefront/src/content/editorialGuides";
import { botContentBlock, resolveStaticPage } from "../artifacts/trynex-storefront/src/content/staticPageMeta";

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
  "/custom-long-sleeve-bangladesh", "/login", "/signup", "/account",
  "/privacy", "/terms", "/shipping", "/returns", "/refund", "/customize", "/design",
  "/gift-hampers", "/gift-hamper", "/admin", "/admin/login", "/admin/products", "/admin/categories",
  "/admin/orders", "/admin/blog", "/admin/customers", "/admin/backup", "/admin/automation",
  "/admin/settings", "/admin/facebook-import", "/admin/reviews", "/admin/tech-stack",
  "/admin/facebook-guide", "/admin/designer", "/admin/deployment", "/admin/hampers", "/admin/logs",
  "/admin/security", "/admin/seo", "/admin/promo-codes", "/admin/referrals", "/admin/newsletter",
  "/admin/db-cluster", "/admin/live-health", "/admin/page-builder", "/admin/mockups",
  "/admin/ai-developer", "/admin/roles", "/admin/secrets",
]);

const DESIGN_STUDIO_META = {
  title: "Design Studio | Personalize Custom Apparel | Trynext Lifestyle",
  description: "Create a custom apparel design with your own photo, text, and options in Trynext Lifestyle's Design Studio.",
};

/* ── Keyword landing page static meta ───────────────────────────────────── */
const KEYWORD_PAGES: Record<string, { title: string; description: string; keywords: string }> = {
  "custom-tshirt-bangladesh": {
    title: "Custom T-Shirt Bangladesh — Design Your Own Tee | Trynext Lifestyle",
    description: "Design your own custom t-shirt in Bangladesh. Premium cotton, unlimited color & print options. Fast delivery to Dhaka & all 64 districts. bKash, Nagad, COD accepted.",
    keywords: "custom t-shirt bangladesh, কাস্টম টি-শার্ট বাংলাদেশ, custom tshirt dhaka, personalized tshirt bd, bulk tshirt printing dhaka",
  },
  "custom-hoodie-bangladesh": {
    title: "Custom Hoodie Bangladesh — Premium Oversized Hoodies | Trynext Lifestyle",
    description: "Premium custom hoodies in Bangladesh. Oversized 340GSM fleece. Name, logo, or photo printing. Fast delivery Dhaka & all districts. bKash, COD accepted.",
    keywords: "custom hoodie bangladesh, কাস্টম হুডি বাংলাদেশ, oversized hoodie bangladesh, couple hoodie bangladesh, corporate hoodie bd",
  },
  "custom-gift-bangladesh": {
    title: "Custom Gift Bangladesh — Personalized Gifts Delivered | Trynext Lifestyle",
    description: "Bangladesh's #1 personalized gift shop. Custom t-shirts, mugs, hoodies, caps & hampers. Fast delivery to Dhaka & all 64 districts. Gift wrapping available.",
    keywords: "custom gift bangladesh, কাস্টম গিফট বাংলাদেশ, personalized gift dhaka, customized gift bd, unique gift idea bangladesh",
  },
  "corporate-gift-dhaka": {
    title: "Corporate Gift Dhaka — Bulk Branded Gifts for Companies | Trynext Lifestyle",
    description: "Premium corporate gifts in Dhaka & across Bangladesh. Branded t-shirts, mugs, hoodies, caps with company logo. Bulk discounts. Tax invoice provided.",
    keywords: "corporate gift dhaka, corporate gift bangladesh, branded gift dhaka, bulk custom gift dhaka, promotional gift bangladesh",
  },
  "custom-mug-bangladesh": {
    title: "Custom Mug Bangladesh — Photo & Name Printed Mugs | Trynext Lifestyle",
    description: "Personalized custom mugs in Bangladesh. Photo, name & design printing. 11oz & 15oz ceramic mugs. Gift-ready packaging. Fast delivery Dhaka & all districts.",
    keywords: "custom mug bangladesh, কাস্টম মগ বাংলাদেশ, photo mug bangladesh, personalized mug dhaka, couple mug bangladesh",
  },
  "custom-cap-bangladesh": {
    title: "Custom Cap Bangladesh — Personalized Caps with Name & Logo | Trynext Lifestyle",
    description: "Custom caps in Bangladesh with your name, logo or design. Gifts, team and brand caps. Fast delivery to Dhaka & all 64 districts. bKash, Nagad & COD accepted.",
    keywords: "custom cap bangladesh, কাস্টম ক্যাপ বাংলাদেশ, personalized cap dhaka, custom logo cap bd, branded cap bangladesh, team cap bangladesh",
  },
  "custom-long-sleeve-bangladesh": {
    title: "Custom Long Sleeve T-Shirt Bangladesh — Design Your Own | Trynext Lifestyle",
    description: "Custom long sleeve t-shirts in Bangladesh with your name, photo or design. No minimum order. Fast delivery to Dhaka & all 64 districts. bKash, Nagad & COD accepted.",
    keywords: "custom long sleeve bangladesh, কাস্টম ফুল স্লিভ টি-শার্ট, long sleeve t-shirt bd, personalized full sleeve tshirt dhaka, custom full sleeve bangladesh",
  },
  "birthday-gift-bangladesh": {
    title: "Birthday Gift Bangladesh — Unique Personalized Birthday Gifts | Trynext Lifestyle",
    description: "Best birthday gift ideas in Bangladesh. Personalized t-shirts, mugs, hoodies, hampers with name & photo. Gift wrapping. Fast delivery Dhaka & all districts.",
    keywords: "birthday gift bangladesh, জন্মদিনের উপহার বাংলাদেশ, birthday gift dhaka, unique birthday gift bd, custom birthday tshirt bangladesh",
  },
};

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
  const pageUrl = `${SITE_URL}/product/${slug}`;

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
          // Matches the public Return Policy page: 3 days, defective or incorrect items.
          hasMerchantReturnPolicy: {
            "@type": "MerchantReturnPolicy", applicableCountry: "BD",
            returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
            merchantReturnDays: 3, merchantReturnLink: `${SITE_URL}/return-policy`,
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
  const pageUrl = `${SITE_URL}/blog/${slug}`;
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

  if (request.method !== "GET") return env.ASSETS.fetch(request);

  const ua = request.headers.get("user-agent") || "";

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
  if (isBot(ua) && (COMMERCE_CATEGORY_PATHS.has(path) || isGuide)) return next();

  const productMatch = path.match(/^\/product\/([^/]+)$/);
  const blogMatch = path.match(/^\/blog\/([^/]+)$/);
  const keywordSlug = path.replace(/^\//, "");
  const keywordPage = KEYWORD_PAGES[keywordSlug];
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
    return env.ASSETS.fetch(request);
  }

  if (staticPage) {
    const baseRes = await env.ASSETS.fetch(new Request(new URL("/", request.url).toString()));
    const baseHtml = await baseRes.text();
    try {
      const canonical = `${SITE_URL}${staticPage.canonical === "/" ? "/" : staticPage.canonical}`;
      const injected = injectMeta(baseHtml, {
        title: staticPage.title,
        description: staticPage.description,
        canonical,
        ogType: "website",
        ogImage: DEFAULT_OG,
        jsonLd: [],
      }).replace('<div id="root">', () => `<div id="root">${botContentBlock(staticPage, SITE_URL)}`);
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
      const injected = injectMeta(baseHtml, {
        title: keywordPage.title,
        description: keywordPage.description,
        canonical,
        ogType: "website",
        ogImage: DEFAULT_OG,
        keywords: keywordPage.keywords,
        jsonLd: [{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: keywordPage.title.split("—")[0].trim(),
          description: keywordPage.description,
          url: canonical,
          publisher: { "@type": "Organization", name: "Trynext Lifestyle", url: SITE_URL },
        }],
      });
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

  const slug = (productMatch ?? blogMatch)![1];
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
    fetchTimeout(apiUrl),
  ]);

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
    return baseRes;
  }

  let data: any;
  try { data = await apiRes.json(); } catch { return baseRes; }
  if (!data) return baseRes;

  const baseHtml = await baseRes.text();

  try {
    const injected = type === "product"
      ? buildProductHtml(baseHtml, data, slug)
      : buildBlogHtml(baseHtml, data, slug);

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
