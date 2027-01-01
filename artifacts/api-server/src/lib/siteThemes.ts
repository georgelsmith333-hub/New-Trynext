/** Storefront themes an admin can choose. Keep equal to SITE_THEMES in the storefront's src/themes/registry.ts. */
export const SITE_THEME_IDS = ["general", "3d-dynamic"] as const;
export type SiteThemeId = (typeof SITE_THEME_IDS)[number];

export function isSiteThemeId(value: unknown): value is SiteThemeId {
  return typeof value === "string" && (SITE_THEME_IDS as readonly string[]).includes(value);
}

/** Missing or unknown stored values mean the General theme. */
export function resolveSiteThemeId(value: unknown): SiteThemeId {
  return isSiteThemeId(value) ? value : "general";
}
