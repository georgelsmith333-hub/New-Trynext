import { isRetiredMockupUrl, PRODUCT_IMAGE_PLACEHOLDER } from "./legacy-mockup-url";

/**
 * Pure checker for product image quality. It is used by the admin "Image
 * health" panel (which sees the live catalogue) and by tests, so the same
 * rules flag a problem wherever the catalogue is reviewed.
 */

export type ProductImageIssue =
  | "no-image" // nothing to show; the placeholder will be used
  | "placeholder" // the record points at the placeholder itself
  | "single-image" // only one picture, so there is no gallery
  | "stock-photo" // generic stock photo, not a Trynext design
  | "external-host" // image hosted outside Trynext (can disappear)
  | "retired-mockup" // old /mockups/ URL that production answers 410 for
  | "duplicate-image"; // the same picture is used by another product

export interface ImageHealthProduct {
  id: number;
  name: string;
  imageUrl?: string | null;
  images?: readonly (string | null | undefined)[] | null;
}

export interface ProductImageHealthRow {
  id: number;
  name: string;
  imageCount: number;
  issues: ProductImageIssue[];
  /** Other products that use the same primary picture. */
  sharedWith: string[];
}

export interface ProductImageHealthSummary {
  total: number;
  healthy: number;
  withIssues: number;
  counts: Record<ProductImageIssue, number>;
}

const OWN_HOST_PATTERN = /(^|\.)(trynext\.shop|trynex\.shop|pages\.dev|r2\.dev|r2\.cloudflarestorage\.com)$/i;
const STOCK_HOST_PATTERN = /(^|\.)(unsplash\.com|pexels\.com|pixabay\.com|imgur\.com)$/i;

function hostOf(url: string): string | null {
  if (!/^(https?:)?\/\//i.test(url)) return null;
  try {
    return new URL(url.startsWith("//") ? `https:${url}` : url).hostname;
  } catch {
    return null;
  }
}

/** Same picture, ignoring size/quality query strings and fragments. */
export function normalizeImageKey(url: string): string {
  return url.trim().split(/[?#]/, 1)[0].toLowerCase();
}

function cleanList(product: ImageHealthProduct): string[] {
  const out: string[] = [];
  for (const candidate of [product.imageUrl, ...(product.images ?? [])]) {
    if (typeof candidate !== "string") continue;
    const value = candidate.trim();
    if (value && !out.some((existing) => normalizeImageKey(existing) === normalizeImageKey(value))) out.push(value);
  }
  return out;
}

export function auditProductImages(products: readonly ImageHealthProduct[]): ProductImageHealthRow[] {
  const owners = new Map<string, string[]>();
  for (const product of products) {
    const primary = cleanList(product)[0];
    if (!primary) continue;
    const key = normalizeImageKey(primary);
    owners.set(key, [...(owners.get(key) ?? []), product.name]);
  }

  return products.map((product) => {
    const images = cleanList(product);
    const issues: ProductImageIssue[] = [];
    const primary = images[0];

    if (!primary) {
      issues.push("no-image");
    } else {
      if (normalizeImageKey(primary) === PRODUCT_IMAGE_PLACEHOLDER || /product-placeholder/i.test(primary)) issues.push("placeholder");
      if (images.length === 1) issues.push("single-image");
    }

    for (const image of images) {
      const host = hostOf(image);
      if (host && STOCK_HOST_PATTERN.test(host)) {
        if (!issues.includes("stock-photo")) issues.push("stock-photo");
      } else if (host && !OWN_HOST_PATTERN.test(host)) {
        if (!issues.includes("external-host")) issues.push("external-host");
      }
      if (isRetiredMockupUrl(image) && !issues.includes("retired-mockup")) issues.push("retired-mockup");
    }

    const sharedWith = primary ? (owners.get(normalizeImageKey(primary)) ?? []).filter((name) => name !== product.name) : [];
    if (sharedWith.length > 0) issues.push("duplicate-image");

    return { id: product.id, name: product.name, imageCount: images.length, issues, sharedWith };
  });
}

export function summarizeImageHealth(rows: readonly ProductImageHealthRow[]): ProductImageHealthSummary {
  const counts: Record<ProductImageIssue, number> = {
    "no-image": 0,
    placeholder: 0,
    "single-image": 0,
    "stock-photo": 0,
    "external-host": 0,
    "retired-mockup": 0,
    "duplicate-image": 0,
  };
  let healthy = 0;
  for (const row of rows) {
    if (row.issues.length === 0) healthy += 1;
    for (const issue of row.issues) counts[issue] += 1;
  }
  return { total: rows.length, healthy, withIssues: rows.length - healthy, counts };
}

export const IMAGE_ISSUE_LABELS: Record<ProductImageIssue, { label: string; hint: string; severity: "high" | "medium" | "low" }> = {
  "no-image": { label: "No image", hint: "Customers see the placeholder. Add a primary image.", severity: "high" },
  placeholder: { label: "Placeholder", hint: "The record points at the placeholder. Upload a real image.", severity: "high" },
  "retired-mockup": { label: "Retired mockup URL", hint: "This /mockups/ path returns 410 in production. Replace it.", severity: "high" },
  "duplicate-image": { label: "Shared picture", hint: "Another product uses the same primary picture. Give each design its own.", severity: "medium" },
  "stock-photo": { label: "Stock photo", hint: "Generic stock image, not your design. Replace with a Trynext mockup.", severity: "medium" },
  "external-host": { label: "External host", hint: "Hosted outside Trynext storage; it can disappear. Move it to your own storage.", severity: "medium" },
  "single-image": { label: "Single image", hint: "Add back/detail/lifestyle images in the gallery for a richer product page.", severity: "low" },
};
