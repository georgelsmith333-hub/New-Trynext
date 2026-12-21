import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const src = (file: string) => fs.readFileSync(path.resolve(here, file), "utf8");

describe("storefront motion regressions", () => {
  it("scopes premium press feedback to explicit motion targets and away from generic controls", () => {
    const app = src("../App.tsx");
    const css = src("../index.css");
    expect(app).toContain('document.body.classList.toggle("storefront-motion-enabled", enabled)');
    expect(app).toContain('!/^\\/admin(?:\\/|$)/.test(location)');
    expect(css).toContain("body.storefront-motion-enabled .storefront-motion-target");
    expect(css).not.toContain("body.storefront-motion-enabled a[href]:active");
    expect(css).not.toContain("body.storefront-motion-enabled button:not(:disabled):not([aria-disabled=\"true\"]):active");
    expect(css).not.toContain("body.storefront-motion-enabled a[href]:hover");
  });

  it("does not retain pointer-state card tilt or looping checkout shimmer", () => {
    const card = src("ProductCard.tsx");
    const css = src("../index.css");
    expect(card).not.toContain("handleMouseMove");
    expect(card).not.toContain("rotateX(");
    expect(card).toContain("product-card-quick-view");
    expect(card).toContain("w-11 h-11 rounded-full");
    expect(css).not.toContain("animation: shimmer-sweep 2.8s infinite linear");
  });

  it("keeps reduced-motion configuration and semantic hero links explicit", () => {
    const app = src("../App.tsx");
    const hero = src("home/TypewriterHero.tsx");
    expect(app).toContain('<MotionConfig reducedMotion="user">');
    expect(hero).toContain("<Link");
    expect(hero).toContain("aria-label={`You Imagine, We Craft");
  });

  it("keeps the hero ambient spotlight scoped to the hero surface and reduced-motion aware", () => {
    const hero = src("home/TypewriterHero.tsx");
    const css = src("../index.css");
    // Never attaches to document/body/window — only the hero section ref.
    // Only the non-pointer "visibilitychange" listener may touch document.
    const docListeners = hero.match(/document\.addEventListener\("[^"]+"/g) ?? [];
    expect(docListeners).toEqual(['document.addEventListener("visibilitychange"']);
    expect(hero).not.toMatch(/(document|window)\.addEventListener\("(pointer|mouse|touch)/);
    expect(hero).not.toContain("document.body.style");
    expect(hero).not.toContain("window.addEventListener(\"mousemove\"");
    expect(hero).not.toContain("window.addEventListener(\"pointermove\"");
    // Disabled outright under reduced motion, both in JS and CSS.
    expect(hero).toContain("useHeroSpotlight(!reduced)");
    expect(css).toContain("@media (prefers-reduced-motion: reduce) {\n    .hero-spotlight { display: none; }\n  }");
    // Decorative-only: never blocks clicks, scroll, or page-wide touch.
    expect(css).toContain(".hero-spotlight {\n    position: absolute;\n    inset: 0;\n    pointer-events: none;");
    expect(hero).not.toContain("preventDefault");
  });

  it("keeps the global click-burst/hover-glow decorative, reduced-motion aware, and off Design Studio's drag handles", () => {
    const app = src("../App.tsx");
    const css = src("../index.css");
    const canvas = src("../pages/studio/CanvasArea.tsx");
    const cropDialog = src("../pages/studio/panels/ImageCropExtendDialog.tsx");
    // Purely decorative overlay — never blocks the click it's celebrating.
    expect(app).toContain('{ passive: true }');
    expect(app).not.toContain("preventDefault");
    expect(css).toContain(".trynext-click-burst-layer {\n    position: fixed;\n    inset: 0;\n    pointer-events: none;");
    // Reduced motion disables it outright, both paths.
    expect(app).toContain('window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;');
    expect(css).toContain("@media (prefers-reduced-motion: reduce) {\n    .trynext-click-burst-layer { display: none; }\n  }");
    // Design Studio's continuous drag gestures (resize/rotate/crop handles)
    // are explicitly excluded from the discrete click/hover effect, even
    // though they're <button> elements for accessibility.
    expect(app).toContain('[data-studio-drag-handle]');
    expect(css).toContain('[data-studio-drag-handle]');
    expect(canvas).toContain('data-studio-drag-handle="true"');
    expect(cropDialog).toContain('data-studio-drag-handle="true"');
  });

  it("keeps hero depth scoped to a fine mouse, the hero section, and non-reduced motion", () => {
    const hero = src("home/TypewriterHero.tsx");
    const css = src("../index.css");
    // Pointer variables are written on the section element and spotlight only.
    expect(hero).toContain('section.style.setProperty("--hero-tilt-x"');
    expect(hero).not.toContain("document.documentElement.style");
    expect(hero).not.toContain("document.body.style");
    // The tilt transform only exists for fine hover pointers with motion allowed.
    expect(css).toContain("@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {\n    .hero-depth {");
    const outsideMedia = css.split("@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)")[0];
    expect(outsideMedia).not.toMatch(/\.hero-depth\s*\{[^}]*rotateX/);
    // Mouse-only: touch uses the short tap glow, never continuous tracking.
    expect(hero).toContain('if (e.pointerType !== "mouse") return;');
  });

  it("pauses hero rotation when hidden or off screen instead of running forever", () => {
    const hero = src("home/TypewriterHero.tsx");
    expect(hero).toContain("IntersectionObserver");
    expect(hero).toContain('document.addEventListener("visibilitychange"');
    expect(hero).toContain('document.removeEventListener("visibilitychange"');
    expect(hero).toContain("observer.disconnect()");
  });
});
