import type { BeautyProduct } from "../data/beautyProducts";

/** Search title and description of one beauty product. Shared by the page and the crawler HTML. */
export function beautyItemMeta(item: Pick<BeautyProduct, "brand" | "name" | "size" | "about" | "key">) {
  const short = item.name.replace(/ SPF50.*$/, "").replace(/:.*$/, "");
  const full = `${item.brand} ${item.name}`;
  return {
    title: `${item.brand} ${short} Price in Bangladesh`,
    description: `${full} (${item.size}) in Bangladesh. ${item.about} Known for: ${item.key}.`.slice(0, 300),
    h1: full,
    keywords: `${full} price in bangladesh, ${item.brand} bd, ${short} price bd`,
  };
}
