import { describe, expect, it } from "vitest";
import { MAX_PIECES, buildBulkMessage, bulkDiscount, bulkTotal, clampPieces, daysUntil, lowestPrice, occasionFromQuery, scheduleAdvice } from "./bulkOrder";

const NOW = Date.parse("2026-12-30T04:00:00Z");

describe("bulk order planner", () => {
  it("accepts a single piece and keeps the quantity sane", () => {
    expect(clampPieces(1)).toBe(1);
    expect(clampPieces(0)).toBe(1);
    expect(clampPieces(Number.NaN)).toBe(1);
    expect(clampPieces(999_999)).toBe(MAX_PIECES);
  });

  it("shows the lowest price a customer can really pay, never an invented one", () => {
    expect(lowestPrice([
      { price: 750, discountPrice: 649, stock: 4 },
      { price: 550, discountPrice: undefined, stock: 2 },
      { price: 100, stock: 0 },
    ])).toBe(550);
    expect(lowestPrice([])).toBeNull();
  });

  it("follows the owner's discount rule at every edge", () => {
    expect([1, 19].map((n) => bulkDiscount(n).percent)).toEqual([0, 0]);
    expect([20, 99].map((n) => bulkDiscount(n))).toEqual([{ percent: 15, upTo: 15 }, { percent: 15, upTo: 15 }]);
    expect(bulkDiscount(100)).toEqual({ percent: 15, upTo: 25 });
    expect(bulkTotal(500, 20)).toBe(8500);
    expect(bulkTotal(499, 1)).toBe(499);
  });

  it("counts days on the Bangladesh calendar", () => {
    expect(daysUntil("2026-12-30", NOW)).toBe(0);
    expect(daysUntil("2026-12-31", Date.parse("2026-12-30T19:00:00Z"))).toBe(0);
    expect(daysUntil("not a date", NOW)).toBeNull();
  });

  it("is honest about short dates", () => {
    expect(scheduleAdvice("", NOW).tone).toBe("none");
    expect(scheduleAdvice("2026-12-31", NOW).tone).toBe("special");
    expect(scheduleAdvice("2027-01-03", NOW).tone).toBe("tight");
    expect(scheduleAdvice("2027-01-20", NOW).tone).toBe("ok");
    expect(scheduleAdvice("2026-12-01", NOW).text).toContain("passed");
  });

  it("opens on the occasion from the link and falls back safely", () => {
    expect(occasionFromQuery("?for=factory")).toBe("factory");
    expect(occasionFromQuery("?for=<script>")).toBe("reunion");
  });

  it("writes a message with every choice in it", () => {
    const text = buildBulkMessage({ occasion: "reunion", productId: "hoodie", pieces: 42, names: true, date: "2027-01-20" });
    for (const part of ["Reunion or batch", "Hoodies", "42", "Yes", "2027-01-20"]) expect(text).toContain(part);
    expect(buildBulkMessage({ occasion: "team", productId: "cap", pieces: 1, names: false, date: "" })).toContain("Flexible");
  });
});
