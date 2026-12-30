import { BEAUTY_CATEGORIES, BEAUTY_PRODUCTS } from "../data/beautyProducts";
import { beautyItemMeta } from "./beautyItemMeta";
import { HAMPER_IDEAS, HAMPER_MOODS } from "../data/hamperIdeas";

// Crawler-facing metadata for the storefront's fixed pages. The Pages middleware
// uses this for search bots only, so /faq, /about, /products and the like stop
// looking like copies of the homepage (same title, canonical "/", no heading,
// no links) before JavaScript runs. Wording mirrors each page's own SEOHead.

export interface StaticPageMeta {
  title: string;
  description: string;
  h1: string;
  canonical: string;
  /** What the page itself lists, so crawlers can read it without JavaScript. */
  lists?: { heading: string; items: string[]; links?: string[] }[];
  /** Site path of the picture for link previews. */
  image?: string;
}

const SITE = "Trynext Lifestyle";

type ContentList = { heading: string; items: string[]; links?: string[] };

const PAGES: Record<string, { title: string; description: string; h1: string; lists?: ContentList[]; image?: string }> = {
  "/": {
    title: "Trynext Lifestyle | Premium Custom Apparel Bangladesh",
    description: "Trynext Lifestyle — Bangladesh's premium custom apparel brand. Custom T-shirts, hoodies, mugs, caps, and more, with delivery across Bangladesh.",
    h1: "Trynext Lifestyle — Premium Custom Apparel in Bangladesh",
  },
  "/products": {
    title: `Shop Custom T-Shirts, Hoodies, Caps & Mugs | ${SITE}`,
    description: "Browse custom T-shirts, hoodies, long sleeves, caps and mugs from Trynext Lifestyle. Design your own with delivery across Bangladesh.",
    h1: "Shop Custom Apparel and Gifts",
  },
  "/sale": {
    title: `Sale | Custom Apparel & Gifts | ${SITE}`,
    description: "Current sale prices on custom apparel and gifts from Trynext Lifestyle, delivered across Bangladesh.",
    h1: "Sale",
  },
  "/faq": {
    title: `FAQ — Frequently Asked Questions | ${SITE}`,
    description: "Answers to common questions about shipping, returns, custom orders, sizing, and payments at Trynext Lifestyle Bangladesh.",
    h1: "Frequently Asked Questions",
  },
  "/about": {
    title: "About Trynext Lifestyle | Custom Apparel in Bangladesh",
    description: "Learn about Trynext Lifestyle, our custom apparel process, and our commitment to thoughtful production in Bangladesh.",
    h1: "About Trynext Lifestyle",
  },
  "/contact": {
    title: `Contact Us | ${SITE}`,
    description: "Get in touch with Trynext Lifestyle, custom apparel and gifts in Bangladesh. We're here to help with orders, custom designs, and any queries.",
    h1: "Contact Trynext Lifestyle",
  },
  "/bulk-orders": {
    title: `Bulk T-Shirt Orders: Reunion, Corporate & Events | ${SITE}`,
    description: "Plan a bulk order of custom T-shirts, long sleeves, hoodies, caps or mugs for a reunion, school, office, factory or event in Bangladesh. No minimum order, delivery to all 64 districts.",
    h1: "Bulk Orders for Reunions, Schools, Offices and Events",
  },
  "/beauty": {
    title: `Beauty & Personal Care Bangladesh: Skincare, Makeup, Hair, Men | ${SITE}`,
    description: "Popular Korean and global skincare, sunscreen, makeup, hair and men's grooming products in Bangladesh, with prices in taka, sorted by what you need.",
    h1: "Beauty and Personal Care in Bangladesh",
    image: "/images/guides/beauty-serum.jpg",
    lists: BEAUTY_CATEGORIES.map((group) => ({ heading: group.label, items: BEAUTY_PRODUCTS.filter((item) => item.category === group.id).map((item) => `${item.brand} ${item.name} (${item.size}). ${item.about}`), links: BEAUTY_PRODUCTS.filter((item) => item.category === group.id).map((item) => `/beauty/${item.slug}`) })),
  },
  "/size-guide": {
    title: `Size Guide | ${SITE} — Find Your Perfect Fit`,
    description: "Find your perfect fit with the Trynext Lifestyle size guide. Detailed measurement charts for T-shirts, Hoodies, and more. All measurements in inches.",
    h1: "Size Guide",
  },
  "/hampers": {
    title: "Gift Hampers Bangladesh: Flowers, Chocolate, Balloons | উপহার হ্যাম্পার",
    description: "Mixed gift hampers in Bangladesh with flowers, chocolate bouquets, balloons, cakes and custom mugs or T-shirts. For birthdays, love, Eid, family and new jobs.",
    h1: "Gift Hampers in Bangladesh",
    image: "/images/guides/hamper-anniversary.jpg",
    lists: HAMPER_MOODS.map((mood) => ({ heading: mood.label, items: HAMPER_IDEAS.filter((item) => item.mood === mood.id).map((item) => `${item.name} (${item.nameBn}): ${item.items.join(", ")}.`) })),
  },
  "/shipping-policy": {
    title: `Shipping Policy | ${SITE}`,
    description: "Trynext Lifestyle shipping policy. Fast delivery across all 64 districts of Bangladesh. Free shipping on orders above ৳1,500.",
    h1: "Shipping Policy",
  },
  "/return-policy": {
    title: `Return & Refund Policy | ${SITE}`,
    description: "Trynext Lifestyle return and refund policy. We stand behind every product. Tell us within 3–4 days, and return faulty or incorrect items within 7 days.",
    h1: "Return and Refund Policy",
  },
  "/privacy-policy": {
    title: `Privacy Policy | ${SITE}`,
    description: "Trynext Lifestyle privacy policy. Learn how we collect, use, and protect your personal data.",
    h1: "Privacy Policy",
  },
  "/terms-of-service": {
    title: `Terms of Service | ${SITE}`,
    description: "Trynext Lifestyle terms of service. Read our terms and conditions for using our website and purchasing products.",
    h1: "Terms of Service",
  },
  "/track": {
    title: `Track Your Order | ${SITE}`,
    description: "Track your Trynext Lifestyle order in real-time. Enter your order number to see live delivery status updates.",
    h1: "Track Your Order",
  },
  "/referral": {
    title: `Refer & Earn 10% | ${SITE}`,
    description: "Refer friends to Trynext and earn 10% credit. They get 10% off their first order!",
    h1: "Refer and Earn",
  },
};

// Category addresses exactly as the live shop and sitemap use them. Bottles are
// described as catalogue items only: custom bottle orders are on hold.
const CATEGORIES: Record<string, { name: string; description: string }> = {
  "t-shirts": { name: "Custom T-Shirts", description: "Design your own custom T-shirt with Trynext Lifestyle. Premium cotton tees with name, photo or artwork printing and delivery across Bangladesh." },
  "long-sleeve-shirts": { name: "Custom Long Sleeve T-Shirts", description: "Custom long sleeve T-shirts with your name, photo or design from Trynext Lifestyle, delivered across Bangladesh." },
  hoodies: { name: "Custom Hoodies", description: "Custom hoodies with your name, logo or artwork from Trynext Lifestyle, delivered across Bangladesh." },
  caps: { name: "Custom Caps", description: "Custom caps with your name, logo or design from Trynext Lifestyle, delivered across Bangladesh." },
  "water-bottles": { name: "Water Bottles", description: "Water bottles from the Trynext Lifestyle catalogue, delivered across Bangladesh." },
  "custom-orders": { name: "Custom Orders", description: "Custom sets and special orders from Trynext Lifestyle, delivered across Bangladesh." },
  mugs: { name: "Custom Mugs", description: "Personalized mugs with your photo, name or design from Trynext Lifestyle, delivered across Bangladesh." },
};

/** The built-in beauty product behind /beauty/<slug>, if there is one. */
export function findBeautyItem(path: string) {
  return path.startsWith("/beauty/") ? BEAUTY_PRODUCTS.find((item) => `/beauty/${item.slug}` === path) : undefined;
}

/** Metadata for a fixed storefront page, or null when the path is not one of them. */
export function resolveStaticPage(path: string, params: URLSearchParams): StaticPageMeta | null {
  const key = path === "/shop" ? "/products" : path;
  const beauty = findBeautyItem(path);
  if (beauty) {
    const { title, description, h1 } = beautyItemMeta(beauty);
    const related = BEAUTY_PRODUCTS.filter((item) => item.category === beauty.category && item.slug !== beauty.slug).slice(0, 4);
    return {
      title: `${title} | ${SITE}`, description, h1, canonical: path,
      lists: [
        { heading: "Details", items: [`Size: ${beauty.size}`, `Known for: ${beauty.key}`, `How to use: ${beauty.use}`, ...(beauty.care ? [beauty.care] : [])] },
        { heading: "Similar products", items: related.map((item) => `${item.brand} ${item.name}`), links: related.map((item) => `/beauty/${item.slug}`) },
      ],
    };
  }
  const base = PAGES[key];
  if (!base) return null;
  if (key === "/products") {
    const slug = (params.get("category") || "").toLowerCase();
    const category = CATEGORIES[slug];
    if (category) {
      return {
        title: `${category.name} in Bangladesh | ${SITE}`,
        description: category.description,
        h1: category.name,
        canonical: `/products?category=${slug}`,
      };
    }
    if (params.get("tab") === "offers") {
      return {
        title: `Special Offers & Deals | ${SITE}`,
        description: "Exclusive deals, combo offers and limited-time discounts on custom apparel from Trynext Lifestyle Bangladesh.",
        h1: "Special Offers and Deals",
        canonical: "/products?tab=offers",
      };
    }
  }
  return { ...base, canonical: key };
}

const LINKS: [string, string][] = [
  ["Home", "/"],
  ["Shop all products", "/products"],
  ["Custom T-shirts", "/custom-tshirt-bangladesh"],
  ["Custom hoodies", "/custom-hoodie-bangladesh"],
  ["Custom long sleeve T-shirts", "/custom-long-sleeve-bangladesh"],
  ["Custom caps", "/custom-cap-bangladesh"],
  ["Custom mugs", "/custom-mugs-bangladesh"],
  ["Custom drinkware", "/custom-drinkware-bangladesh"],
  ["Bulk and group orders", "/bulk-orders"],
  ["Reunion T-shirts", "/reunion-tshirt-bangladesh"],
  ["Corporate gifts in Dhaka", "/corporate-gift-dhaka"],
  ["Birthday gifts", "/birthday-gift-bangladesh"],
  ["Gift hampers", "/hampers"],
  ["Beauty and personal care", "/beauty"],
  ["Blog", "/blog"],
  ["Size guide", "/size-guide"],
  ["FAQ", "/faq"],
  ["About", "/about"],
  ["Contact", "/contact"],
  ["Shipping policy", "/shipping-policy"],
  ["Return policy", "/return-policy"],
];

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const mainLinks = (siteUrl: string) =>
  `<nav aria-label="Main pages"><ul>${LINKS.map(([label, href]) => `<li><a href="${siteUrl}${href}">${escapeHtml(label)}</a></li>`).join("")}</ul></nav>`;

/** Plain, crawlable page heading, summary and the same main links the site header and footer carry. */
export function botContentBlock(page: Pick<StaticPageMeta, "h1" | "description" | "lists">, siteUrl: string): string {
  const lists = (page.lists ?? []).map((list) => `<section><h2>${escapeHtml(list.heading)}</h2><ul>${list.items.map((item, index) => `<li>${list.links ? `<a href="${siteUrl}${list.links[index]}">${escapeHtml(item)}</a>` : escapeHtml(item)}</li>`).join("")}</ul></section>`).join("");
  return `<main data-prerendered="1"><h1>${escapeHtml(page.h1)}</h1><p>${escapeHtml(page.description)}</p>${lists}${mainLinks(siteUrl)}</main>`;
}

/** Heading, intro and links of a keyword landing page, as the page itself shows them. */
export function landingContentBlock(
  page: { h1: string; intro: string; ctaLabel: string; ctaHref: string; relatedPages: { label: string; href: string }[] },
  siteUrl: string,
): string {
  const absolute = (href: string) => escapeHtml(href.startsWith("/") ? `${siteUrl}${href}` : href);
  const related = page.relatedPages.map((l) => `<li><a href="${absolute(l.href)}">${escapeHtml(l.label)}</a></li>`).join("");
  return `<main data-prerendered="1"><h1>${escapeHtml(page.h1)}</h1><p>${escapeHtml(page.intro)}</p><p><a href="${absolute(page.ctaHref)}">${escapeHtml(page.ctaLabel)}</a></p><ul>${related}</ul>${mainLinks(siteUrl)}</main>`;
}

const plainText = (value: unknown) =>
  String(value ?? "").replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

const taka = (value: unknown) => {
  const amount = Number(value);
  return value != null && value !== "" && Number.isFinite(amount) && amount > 0 ? `৳${amount.toLocaleString("en-US")}` : "";
};

/** Name, picture, price, stock and description of a product, from live catalogue data only. */
export function productContentBlock(
  product: { name?: string; description?: string | null; price?: unknown; discountPrice?: unknown; stock?: number | null; imageUrl?: string | null },
  siteUrl: string,
): string {
  const name = product.name || "Custom product";
  const image = product.imageUrl && /^(https?:\/\/|\/)/.test(product.imageUrl)
    ? `<img src="${escapeHtml(product.imageUrl.startsWith("/") ? siteUrl + product.imageUrl : product.imageUrl)}" alt="${escapeHtml(name)}">`
    : "";
  const price = taka(product.discountPrice) || taka(product.price);
  return `<main data-prerendered="1"><h1>${escapeHtml(name)}</h1>${image}<p>${price ? `Price: ${price}. ` : ""}${Number(product.stock) > 0 ? "In stock." : "Out of stock."}</p><p>${escapeHtml(plainText(product.description))}</p>${mainLinks(siteUrl)}</main>`;
}

/** Title and readable text of a published blog post. */
export function blogContentBlock(post: { title?: string; excerpt?: string | null; content?: string | null }, siteUrl: string): string {
  const paragraphs = String(post.content ?? "")
    .split(/<\/(?:p|h[1-6]|li|blockquote|tr)>|\n{2,}/i)
    .map(plainText).filter(Boolean)
    .map((text) => `<p>${escapeHtml(text)}</p>`).join("");
  return `<main data-prerendered="1"><h1>${escapeHtml(post.title || "Trynext blog")}</h1><p>${escapeHtml(plainText(post.excerpt))}</p>${paragraphs}${mainLinks(siteUrl)}</main>`;
}
