import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { BEAUTY_CATEGORIES, BEAUTY_PRODUCTS, type BeautyCategory, type BeautyProduct } from "@/data/beautyProducts";
import { HAMPER_IDEAS, HAMPER_MOODS, type HamperIdea, type HamperMood } from "@/data/hamperIdeas";
import { getApiUrl, resolveImageUrl } from "@/lib/utils";

// The owner's changes to the beauty range and hampers (Admin > Beauty & Hamper
// Prices) on top of the items that ship with the site.

export type CatalogEntry = {
  price?: number | null; oldPrice?: number | null; imageUrl?: string | null; soldOut?: boolean; hidden?: boolean; custom?: boolean;
  brand?: string; name?: string; nameBn?: string; size?: string; group?: string; about?: string; key?: string; use?: string; items?: string[];
};
export type CatalogExtras = { beauty: Record<string, CatalogEntry>; hampers: Record<string, CatalogEntry> };
export const NO_EXTRAS: CatalogExtras = { beauty: {}, hampers: {} };

const shared = (entry: CatalogEntry) => ({
  ...(entry.price ? { price: entry.price } : {}),
  ...(entry.oldPrice ? { oldPrice: entry.oldPrice } : {}),
  ...(entry.imageUrl ? { imageUrl: resolveImageUrl(entry.imageUrl) } : {}),
  ...(entry.soldOut ? { soldOut: true } : {}),
});
const words = (entry: CatalogEntry, fields: Array<keyof CatalogEntry>) => Object.fromEntries(fields.filter((field) => entry[field]).map((field) => [field, entry[field]]));

export function applyBeauty(extras: CatalogExtras, includeHidden = false): BeautyProduct[] {
  const base = BEAUTY_PRODUCTS
    .filter((item) => includeHidden || !extras.beauty[item.slug]?.hidden)
    .map((item) => {
      const entry = extras.beauty[item.slug];
      return entry ? { ...item, ...words(entry, ["brand", "name", "size", "about", "key", "use"]), ...shared(entry) } : item;
    });
  const added = Object.entries(extras.beauty)
    .filter(([, entry]) => entry.custom && entry.name && (includeHidden || !entry.hidden))
    .map(([slug, entry]): BeautyProduct => ({
      slug, brand: entry.brand || "Trynext pick", name: entry.name!, size: entry.size || "See pack",
      category: BEAUTY_CATEGORIES.some((item) => item.id === entry.group) ? (entry.group as BeautyCategory) : "body",
      needs: [], shape: "bottle", colors: ["#FBE3E6", "#8E2F45"], key: entry.key || "Ask us for the ingredient list",
      about: entry.about || "", use: entry.use || "Follow the instructions on the pack.", ...shared(entry),
    }));
  return [...added, ...base];
}

export function applyHampers(extras: CatalogExtras, includeHidden = false): HamperIdea[] {
  const base = HAMPER_IDEAS
    .filter((item) => includeHidden || !extras.hampers[item.slug]?.hidden)
    .map((item) => {
      const entry = extras.hampers[item.slug];
      if (!entry) return item;
      return { ...item, ...words(entry, ["name", "nameBn"]), ...(entry.about ? { line: entry.about } : {}), ...(entry.items?.length ? { items: entry.items } : {}), ...shared(entry) };
    });
  const added = Object.entries(extras.hampers)
    .filter(([, entry]) => entry.custom && entry.name && (includeHidden || !entry.hidden))
    .map(([slug, entry]): HamperIdea => ({
      slug, name: entry.name!, nameBn: entry.nameBn || "", line: entry.about || "",
      mood: HAMPER_MOODS.some((item) => item.id === entry.group) ? (entry.group as HamperMood) : "love",
      items: entry.items ?? [], art: ["mixedflowers", "goldchoc", "card"], base: "box", colors: ["#B4532A", "#FBE4CF"], ...shared(entry),
    }));
  return [...added, ...base];
}

async function fetchExtras(): Promise<CatalogExtras> {
  const response = await fetch(getApiUrl("/api/catalog-extras"));
  if (!response.ok) throw new Error("Could not load prices");
  const data = await response.json();
  return { beauty: data?.beauty ?? {}, hampers: data?.hampers ?? {} };
}

/** Falls back to the built-in list when the API is slow or down. */
export function useCatalog() {
  const { data } = useQuery({ queryKey: ["catalog-extras"], queryFn: fetchExtras, staleTime: 60_000 });
  return useMemo(() => ({ beauty: applyBeauty(data ?? NO_EXTRAS), hampers: applyHampers(data ?? NO_EXTRAS) }), [data]);
}
