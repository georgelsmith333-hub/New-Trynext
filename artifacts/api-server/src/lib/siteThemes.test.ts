import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SITE_THEME_IDS, isSiteThemeId, resolveSiteThemeId } from "./siteThemes";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

describe("site themes", () => {
  it("falls back to General for missing or unknown values", () => {
    for (const value of [undefined, null, "", "neon", 3]) expect(resolveSiteThemeId(value)).toBe("general");
    expect(resolveSiteThemeId("3d-dynamic")).toBe("3d-dynamic");
    expect(isSiteThemeId("GENERAL")).toBe(false);
  });
  it("lists the same themes as the storefront", () => {
    const storefront = read("../../../trynex-storefront/src/themes/registry.ts");
    expect([...storefront.matchAll(/^    id: "([^"]+)"/gm)].map((match) => match[1])).toEqual([...SITE_THEME_IDS]);
  });
  it("is writable by admins only, validated, and public to read", () => {
    const route = read("../routes/settings.ts");
    expect(route).toContain('"siteTheme",');
    expect(route).toContain('siteTheme: resolveSiteThemeId(map["siteTheme"])');
    expect(route.indexOf("isSiteThemeId(req.body.siteTheme)")).toBeGreaterThan(route.indexOf('router.put("/settings", requireAdmin'));
  });
});
