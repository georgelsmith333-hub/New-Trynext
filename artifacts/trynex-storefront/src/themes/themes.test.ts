import { existsSync, readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DEFAULT_SITE_THEME, SITE_THEMES, readThemePreview, resolveSiteTheme } from "./registry";
import { CUTOUT_NAMES, cutoutUrl, depthUrl } from "../data/cutouts";
import { HERO_PHOTOS, STAGES } from "./three-d/cast";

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
    for (const file of ["./SiteTheme.tsx", "../pages/Home.tsx", "./PageIntro.tsx", "../components/ProductCard.tsx", "../pages/ProductDetail.tsx", "../pages/KeywordLanding.tsx", "../App.tsx"]) {
      expect(read(file), file).not.toMatch(/^import (?!type )[^;]*from "(three|[^"]*three-d)[^"]*"/m);
    }
    expect(read("../index.css")).not.toContain("3d-dynamic");
    const css = read("./three-d/theme.css").replace(/\/\*[\s\S]*?\*\//g, "").trim();
    expect(css.startsWith('[data-site-theme="3d-dynamic"]')).toBe(true);
  });
});

describe("3D stages", () => {
  const pub = (path: string) => new URL(`../../public${path}`, import.meta.url);
  it("has a photo and a depth map for every product that stands on a stage", () => {
    for (const photo of new Set([...HERO_PHOTOS, ...Object.values(STAGES).flat()])) {
      expect(CUTOUT_NAMES, photo).toContain(photo);
      expect(existsSync(pub(depthUrl(photo))), photo).toBe(true);
    }
  });
  it("lists only cut-outs that exist, in both sizes", () => {
    for (const name of CUTOUT_NAMES) {
      expect(existsSync(pub(cutoutUrl(name, "large"))), name).toBe(true);
      expect(existsSync(pub(cutoutUrl(name, "small"))), name).toBe(true);
    }
  });
  it("gives every customer page a stage and its own General heading, and keeps payment and design calm", () => {
    const pages = ["Products", "Hampers", "HamperBuilder", "Beauty", "Blog", "BulkOrders", "TrackOrder", "Referral", "FAQ", "About", "Contact", "SizeGuide", "SalePage", "Cart", "Wishlist", "Login", "Signup", "PasswordReset", "KeywordLanding", "CommerceCategoryLanding", "ShippingPolicy", "ReturnPolicy", "PrivacyPolicy", "TermsOfService", "not-found"];
    for (const page of pages) {
      const source = read(`../pages/${page}.tsx`);
      expect(source, page).toContain("<PageIntro ");
      expect(source, page).toContain("<GeneralOnly>");
    }
    for (const page of ["Checkout", "studio/DesignStudioV2"]) expect(read(`../pages/${page}.tsx`), page).not.toContain("PageIntro");
  });
  it("keeps the turning table and the cards out of the way of scrolling", () => {
    const css = read("./three-d/theme.css") + read("../index.css");
    expect(css.match(/touch-action: pan-y/g)?.length ?? 0).toBeGreaterThanOrEqual(3);
    expect(readdirSync(new URL("./three-d/", import.meta.url)).length).toBeGreaterThan(5);
  });
});

describe("public pages", () => {
  it("has the menu and the footer on every landing page", () => {
    for (const page of ["KeywordLanding", "CommerceCategoryLanding"]) {
      expect(read(`../pages/${page}.tsx`)).toContain("<Navbar />");
      expect(read(`../pages/${page}.tsx`)).toContain("<Footer />");
    }
  });
  it("opens WhatsApp with a normal link, never with the page router", () => {
    expect(read("../pages/CommerceCategoryLanding.tsx")).not.toContain("<Link href={supportHref}");
  });
});
