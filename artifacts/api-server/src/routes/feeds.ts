import { Router, type IRouter } from "express";
import { db, productsTable, categoriesTable } from "@workspace/db";
import { desc } from "drizzle-orm";
import { logger } from "../lib/logger";
import { getStorefrontUrl } from "../lib/storefrontUrl";
import { productSitemapImages } from "./sitemap";

const router: IRouter = Router();
const SITE_URL = getStorefrontUrl();
const BRAND = "Trynext Lifestyle";

export function escapeFeedXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toAbsolute(value: string): string {
  if (/^https?:\/\//i.test(value)) return value;
  return `${SITE_URL}${value.startsWith("/") ? value : `/${value}`}`;
}

function money(value: unknown): string | null {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? `${n.toFixed(2)} BDT` : null;
}

function plainText(value: unknown, max: number): string {
  return String(value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

type FeedProduct = {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  price: string | number;
  discountPrice: string | number | null;
  categoryId: number | null;
  imageUrl: string | null;
  images: unknown;
  stock: number;
};

/** One Google Merchant Center item, or null when the product can't be listed honestly. */
export function buildFeedItem(p: FeedProduct, categoryName: string | null): string | null {
  const images = productSitemapImages(p.imageUrl, p.images);
  const price = money(p.price);
  // Google rejects items without a picture or price; never invent either.
  if (!images.length || !price || !p.slug || !p.name) return null;
  const description = plainText(p.description, 4900) || plainText(p.name, 150);
  const sale = p.discountPrice != null && Number(p.discountPrice) > 0 && Number(p.discountPrice) < Number(p.price)
    ? money(p.discountPrice)
    : null;
  let xml = "    <item>\n";
  xml += `      <g:id>${escapeFeedXml(String(p.id))}</g:id>\n`;
  xml += `      <g:title>${escapeFeedXml(plainText(p.name, 150))}</g:title>\n`;
  xml += `      <g:description>${escapeFeedXml(description)}</g:description>\n`;
  xml += `      <g:link>${escapeFeedXml(`${SITE_URL}/product/${encodeURIComponent(p.slug)}`)}</g:link>\n`;
  xml += `      <g:image_link>${escapeFeedXml(toAbsolute(images[0]))}</g:image_link>\n`;
  for (const extra of images.slice(1, 6)) {
    xml += `      <g:additional_image_link>${escapeFeedXml(toAbsolute(extra))}</g:additional_image_link>\n`;
  }
  xml += `      <g:availability>${p.stock > 0 ? "in_stock" : "out_of_stock"}</g:availability>\n`;
  xml += `      <g:price>${price}</g:price>\n`;
  if (sale) xml += `      <g:sale_price>${sale}</g:sale_price>\n`;
  xml += `      <g:condition>new</g:condition>\n`;
  xml += `      <g:brand>${BRAND}</g:brand>\n`;
  xml += `      <g:identifier_exists>no</g:identifier_exists>\n`;
  if (categoryName) xml += `      <g:product_type>${escapeFeedXml(plainText(categoryName, 150))}</g:product_type>\n`;
  xml += "    </item>\n";
  return xml;
}

// Free Google Shopping / Merchant Center product feed. Public catalogue data only.
router.get("/feeds/google-products.xml", async (_req, res) => {
  try {
    const products = (await db.select().from(productsTable).orderBy(desc(productsTable.createdAt))) as unknown as FeedProduct[];
    let categories: { id: number; name: string }[] = [];
    try {
      categories = (await db.select({ id: categoriesTable.id, name: categoriesTable.name }).from(categoriesTable)) as { id: number; name: string }[];
    } catch (err) {
      logger.warn({ err }, "Product feed: categories unavailable; product_type omitted");
    }
    const names = new Map(categories.map((c) => [c.id, c.name]));

    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
    xml += `<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">\n  <channel>\n`;
    xml += `    <title>${escapeFeedXml(BRAND)}</title>\n`;
    xml += `    <link>${escapeFeedXml(SITE_URL)}</link>\n`;
    xml += `    <description>${escapeFeedXml(`${BRAND} product catalogue`)}</description>\n`;
    for (const p of products) {
      const item = buildFeedItem(p, p.categoryId != null ? names.get(p.categoryId) ?? null : null);
      if (item) xml += item;
    }
    xml += "  </channel>\n</rss>\n";

    res.set("Content-Type", "application/xml; charset=utf-8");
    res.set("Cache-Control", "public, max-age=900, s-maxage=900");
    res.send(xml);
  } catch (err) {
    logger.error({ err, route: "GET /feeds/google-products.xml" }, "Product feed failed");
    res.status(503).set("Retry-After", "300").json({ error: "feed_unavailable" });
  }
});

export default router;
