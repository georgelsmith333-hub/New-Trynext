import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DRAFT_STORAGE_KEY } from "./studio/types";

const src = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

describe("the site only claims what it does", () => {
  it("looks for an unfinished design where the studio saves it", () => {
    expect(src("components/DesignDraftReminder.tsx")).toContain(`"${DRAFT_STORAGE_KEY}"`);
  });

  it("counts a free-delivery code in the total shown and in the order sent", () => {
    const checkout = src("pages/Checkout.tsx");
    expect(checkout).toContain("!qualifiesForFreeShipping && !promoFreeShipping ? shippingFee : 0");
    expect(checkout).toContain("!snapQualifies && !promoFreeShipping ? shippingFee : 0");
    expect(checkout).toContain("promoPricedForRef.current === liveSubtotal");
  });

  it("has no invented countdowns or reserved-cart claims", () => {
    for (const file of ["components/ExitIntentPopup.tsx", "components/AbandonedCartPopup.tsx"]) {
      expect(src(file)).not.toMatch(/countdown|reserved for/i);
    }
  });

  it("gives every wheel prize a code that takes money off any order", () => {
    const wheel = src("components/SpinWheel.tsx");
    const prizes = wheel.slice(wheel.indexOf("const PRIZES"), wheel.indexOf("const SLICES"));
    expect([...prizes.matchAll(/code: "(\w+)"/g)].map((m) => m[1]).every((code) => /^SPIN\d+$/.test(code))).toBe(true);
  });

  it("shows only real reductions on the offers and sale pages", () => {
    expect(src("components/home/ProductOffersSection.tsx")).not.toContain("SHOWCASE_PRODUCTS");
    expect(src("pages/SalePage.tsx")).toContain("Number(p.discountPrice) < Number(p.price)");
  });

  it("names wallets from the saved settings", () => {
    for (const file of ["pages/FAQ.tsx", "pages/TermsOfService.tsx", "pages/ReturnPolicy.tsx", "components/TrustBadges.tsx"]) {
      expect(src(file)).toContain("useAcceptedWallets");
    }
  });

  it("confirms a back-in-stock request only when it was saved", () => {
    expect(src("pages/ProductDetail.tsx")).toContain("if (response.ok) setNotifySubmitted(true);");
  });
});
