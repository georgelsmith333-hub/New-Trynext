/**
 * Storefront themes. The chosen id is stored in the `siteTheme` setting.
 * To add a theme: add it here and to SITE_THEME_IDS in the API
 * (artifacts/api-server/src/lib/siteThemes.ts); a test keeps the two equal.
 */
export const SITE_THEMES = [
  {
    id: "general",
    name: "General",
    summary: "The clean, light design. Fastest on every phone.",
    points: ["Your own homepage with turning product cards", "Products on a round table and gift hampers that slide in depth", "Smallest download"],
    image: "/images/themes/general.webp",
  },
  {
    id: "3d-dynamic",
    name: "3D Dynamic",
    summary: "A lit 3D stage on every page, built from your own product photos.",
    points: ["Customers turn real shirts, hoodies, mugs and gifts with a finger or the mouse", "Products stand out of their cards, and buttons press down", "Older phones and data-saver mode show the same photos without the 3D drawing"],
    image: "/images/themes/3d-dynamic.webp",
  },
] as const;

export type SiteThemeId = (typeof SITE_THEMES)[number]["id"];
export const DEFAULT_SITE_THEME: SiteThemeId = "general";

export function isSiteTheme(value: unknown): value is SiteThemeId {
  return SITE_THEMES.some((theme) => theme.id === value);
}

/** Unknown or missing values always mean General. */
export function resolveSiteTheme(value: unknown): SiteThemeId {
  return isSiteTheme(value) ? value : DEFAULT_SITE_THEME;
}

export const PREVIEW_PARAM = "preview_theme";
const PREVIEW_KEY = "trynext_theme_preview";

/** A preview from the admin panel. It lives in one browser tab and changes nothing for anybody else. */
export function readThemePreview(search: string, store: Pick<Storage, "getItem" | "setItem" | "removeItem">): SiteThemeId | null {
  const asked = new URLSearchParams(search).get(PREVIEW_PARAM);
  if (asked === "off") store.removeItem(PREVIEW_KEY);
  else if (isSiteTheme(asked)) store.setItem(PREVIEW_KEY, asked);
  const kept = store.getItem(PREVIEW_KEY);
  return isSiteTheme(kept) ? kept : null;
}
