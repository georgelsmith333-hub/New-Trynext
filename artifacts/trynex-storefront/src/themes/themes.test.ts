import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DEFAULT_SITE_THEME, SITE_THEMES, readThemePreview, resolveSiteTheme } from "./registry";
import { LEAD_PRINTS, printLines, sceneFor } from "./three-d/scenes";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
function memory() {
  const map = new Map<string, string>();
  return { getItem: (key: string) => map.get(key) ?? null, setItem: (key: string, value: string) => void map.set(key, value), removeItem: (key: string) => void map.delete(key) };
}

describe("site themes", () => {
  it("uses General unless a known theme is saved", () => {
    expect(DEFAULT_SITE_THEME).toBe("general");
    for (const value of [undefined, null, "", "3D", "neon"]) expect(resolveSiteTheme(value)).toBe("general");
    expect(resolveSiteTheme("3d-dynamic")).toBe("3d-dynamic");
  });
  it("shows a picture for every theme in the admin panel", () => {
    for (const theme of SITE_THEMES) expect(existsSync(new URL(`../../public${theme.image}`, import.meta.url)), theme.id).toBe(true);
  });
  it("keeps a preview in its tab until it is ended", () => {
    const store = memory();
    expect(readThemePreview("", store)).toBeNull();
    expect(readThemePreview("?preview_theme=evil", store)).toBeNull();
    expect(readThemePreview("?preview_theme=3d-dynamic", store)).toBe("3d-dynamic");
    expect(readThemePreview("", store)).toBe("3d-dynamic");
    expect(readThemePreview("?preview_theme=off", store)).toBeNull();
  });
  it("never puts 3D code or styles in the General download", () => {
    for (const file of ["./SiteTheme.tsx", "../pages/Home.tsx", "../components/home/LiveMaker.tsx", "../App.tsx"]) {
      expect(read(file), file).not.toMatch(/^import [^;]*from "(three|[^"]*three-d)[^"]*"/m);
    }
    expect(read("../index.css")).not.toContain("3d-dynamic");
    const css = read("./three-d/theme.css").replace(/\/\*[\s\S]*?\*\//g, "").trim();
    expect(css.startsWith('[data-site-theme="3d-dynamic"]')).toBe(true);
  });
});

describe("3D scenes", () => {
  it("keeps payment, design and admin pages calm", () => {
    for (const path of ["/checkout", "/design-studio", "/admin/theme"]) {
      expect([...sceneFor(path).wide, ...sceneFor(path).narrow], path).toHaveLength(0);
    }
    expect(sceneFor("/").home).toBe(true);
    expect(sceneFor("/product/x").id).toBe("shop");
    expect(sceneFor("/hampers").id).toBe("gift");
  });
  it("prints only on garments that have a photo", () => {
    for (const { kind, color, text } of LEAD_PRINTS) {
      expect(existsSync(new URL(`../../public/images/maker/${kind}-${color}.webp`, import.meta.url))).toBe(true);
      expect(printLines(text).join(" ")).toBe(text);
    }
  });
});
