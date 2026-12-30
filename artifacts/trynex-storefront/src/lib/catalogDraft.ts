import type { CatalogEntry, CatalogExtras } from "./catalogExtras";

export type Section = "beauty" | "hampers";
/** Unsaved changes. `null` for an item removes it. */
export type Draft = Record<Section, Record<string, CatalogEntry | null>>;

export function mergeDraft(saved: CatalogExtras, draft: Draft): CatalogExtras {
  const next: CatalogExtras = { beauty: { ...saved.beauty }, hampers: { ...saved.hampers } };
  for (const section of ["beauty", "hampers"] as const) {
    for (const [slug, change] of Object.entries(draft[section])) {
      if (change === null) delete next[section][slug];
      else next[section][slug] = { ...next[section][slug], ...change };
    }
  }
  return next;
}

/** First problem in the changed items, in words the owner can act on. */
export function validateDraft(current: CatalogExtras, draft: Draft): string | null {
  for (const section of ["beauty", "hampers"] as const) {
    for (const [slug, change] of Object.entries(draft[section])) {
      if (change === null) continue;
      const entry = current[section][slug] ?? {};
      const label = entry.name || slug.replace(/-/g, " ");
      if (entry.price === 0 || entry.oldPrice === 0) return `${label}: a price must be at least ৳1. Clear the box to use the standard price.`;
      if (entry.oldPrice && !entry.price) return `${label}: type the new price as well as the old price.`;
      if (entry.oldPrice && entry.price && entry.oldPrice <= entry.price) return `${label}: the old price must be higher than the new price.`;
    }
  }
  return null;
}

export function makeSlug(name: string, taken: Set<string>): string {
  const base = name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60).replace(/-+$/, "");
  if (!base) return "";
  let slug = base;
  for (let n = 2; taken.has(slug); n += 1) slug = `${base}-${n}`;
  return slug;
}
