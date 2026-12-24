// Crawler-facing metadata for the storefront's fixed pages. The Pages middleware
// uses this for search bots only, so /faq, /about, /products and the like stop
// looking like copies of the homepage (same title, canonical "/", no heading,
// no links) before JavaScript runs. Wording mirrors each page's own SEOHead.

export interface StaticPageMeta {
  title: string;
  description: string;
  h1: string;
  canonical: string;
}

const SITE = "Trynext Lifestyle";

const PAGES: Record<string, { title: string; description: string; h1: string }> = {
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
  "/blog": {
    title: "Trynext Blog | Custom Gift & Design Guides in Bangladesh",
    description: "Read practical guides to custom mug design, personalized gifts and drinkware from Trynext Lifestyle in Bangladesh.",
    h1: "Trynext Blog",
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
    description: "Get in touch with Trynext Lifestyle — Bangladesh's #1 custom apparel brand. We're here to help with orders, custom designs, and any queries.",
    h1: "Contact Trynext Lifestyle",
  },
  "/size-guide": {
    title: `Size Guide | ${SITE} — Find Your Perfect Fit`,
    description: "Find your perfect fit with the Trynext Lifestyle size guide. Detailed measurement charts for T-shirts, Hoodies, and more. All measurements in inches.",
    h1: "Size Guide",
  },
  "/hampers": {
    title: "Gift Hampers | Premium Curated Gifts Bangladesh | উপহার হ্যাম্পার",
    description: "Premium curated gift hampers from Bangladesh's #1 lifestyle brand. Birthday, anniversary, corporate gifts, and build-your-own bundles. কাস্টম গিফট বাংলাদেশ, gift hamper Dhaka.",
    h1: "Gift Hampers",
  },
  "/shipping-policy": {
    title: `Shipping Policy | ${SITE}`,
    description: "Trynext Lifestyle shipping policy. Fast delivery across all 64 districts of Bangladesh. Free shipping on orders above ৳1,500.",
    h1: "Shipping Policy",
  },
  "/return-policy": {
    title: `Return & Refund Policy | ${SITE}`,
    description: "Trynext Lifestyle return and refund policy. We stand behind every product. Easy returns within 3 days for defective or incorrect items.",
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

// Category links the shop and sitemap use. Water bottles are deliberately not
// listed: they keep the generic shop metadata (customer hold).
const CATEGORIES: Record<string, { name: string; description: string }> = {
  "t-shirts": { name: "Custom T-Shirts", description: "Design your own custom T-shirt with Trynext Lifestyle. Premium cotton tees with name, photo or artwork printing and delivery across Bangladesh." },
  "long-sleeves": { name: "Custom Long Sleeve T-Shirts", description: "Custom long sleeve T-shirts with your name, photo or design from Trynext Lifestyle, delivered across Bangladesh." },
  hoodies: { name: "Custom Hoodies", description: "Custom hoodies with your name, logo or artwork from Trynext Lifestyle, delivered across Bangladesh." },
  caps: { name: "Custom Caps", description: "Custom caps with your name, logo or design from Trynext Lifestyle, delivered across Bangladesh." },
  mugs: { name: "Custom Mugs", description: "Personalized mugs with your photo, name or design from Trynext Lifestyle, delivered across Bangladesh." },
};

/** Metadata for a fixed storefront page, or null when the path is not one of them. */
export function resolveStaticPage(path: string, params: URLSearchParams): StaticPageMeta | null {
  const key = path === "/shop" ? "/products" : path;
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
  ["Corporate gifts in Dhaka", "/corporate-gift-dhaka"],
  ["Birthday gifts", "/birthday-gift-bangladesh"],
  ["Gift hampers", "/hampers"],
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

/** Plain, crawlable page heading, summary and the same main links the site header and footer carry. */
export function botContentBlock(page: StaticPageMeta, siteUrl: string): string {
  const items = LINKS.map(([label, href]) => `<li><a href="${siteUrl}${href}">${escapeHtml(label)}</a></li>`).join("");
  return `<main data-prerendered="1"><h1>${escapeHtml(page.h1)}</h1><p>${escapeHtml(page.description)}</p><nav aria-label="Main pages"><ul>${items}</ul></nav></main>`;
}
