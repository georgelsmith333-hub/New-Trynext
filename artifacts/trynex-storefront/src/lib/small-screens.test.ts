import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const read = (file: string) => readFileSync(path.resolve(import.meta.dirname, "..", file), "utf8");

describe("small screens", () => {
  it("lets every bar at the bottom of the screen push the floating buttons up", () => {
    for (const file of ["components/StickyAddToCart.tsx", "pages/Cart.tsx", "pages/studio/StudioStickyPurchaseBar.tsx"]) {
      expect(read(file), file).toContain("useBottomBar");
      expect(read(file), file).toContain("ref={bar}");
    }
    for (const file of ["components/WhatsAppButton.tsx", "components/BackToTop.tsx"]) expect(read(file), file).toContain("--mobile-sticky-offset");
  });

  it("keeps the floating buttons under the menu and every pop-up", () => {
    const layer = (file: string) => Number(/className="fixed (?:left|right)-\d+ z-\[(\d+)\]/.exec(read(file))?.[1]);
    expect(layer("components/WhatsAppButton.tsx")).toBeLessThan(40);
    expect(layer("components/BackToTop.tsx")).toBeLessThan(40);
  });

  it("uses 16px text in fields on touch screens, so iPhones do not zoom in", () => {
    const css = read("index.css");
    const rule = css.slice(css.indexOf("(max-width: 767px), (pointer: coarse)"));
    expect(rule.slice(0, 400)).toMatch(/select,\s*textarea \{\s*font-size: 16px !important/);
  });
});
