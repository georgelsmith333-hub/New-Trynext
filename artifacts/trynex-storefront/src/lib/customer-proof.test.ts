import { describe, expect, it } from "vitest";
import { CUSTOMER_BADGE, customerCount, lastOrderLabel, splitCount } from "./customer-proof";

describe("customer count", () => {
  it("is read from the trust badge, so the admin panel changes it everywhere", () => {
    expect(customerCount(CUSTOMER_BADGE)).toBe("20,000+");
    expect(customerCount("25k+ customers")).toBe("25k+");
    expect(customerCount("Design Studio Ready")).toBeNull();
    expect(customerCount("")).toBeNull();
    expect(customerCount(undefined)).toBeNull();
  });
});

describe("counting up", () => {
  it("does not stop reading at the comma", () => {
    expect(splitCount("20,000+")).toEqual({ number: 20000, tail: "+" });
    expect(splitCount("64")).toEqual({ number: 64, tail: "" });
    expect(splitCount("25k+")).toEqual({ number: 25, tail: "k+" });
  });
});

describe("last order", () => {
  it("is not shown when it is older than a day", () => {
    expect(lastOrderLabel(0)).toBe("Last order just now");
    expect(lastOrderLabel(59)).toBe("Last order 59m ago");
    expect(lastOrderLabel(1439)).toBe("Last order 23h ago");
    expect(lastOrderLabel(1440)).toBeNull();
    expect(lastOrderLabel(20212)).toBeNull();
    expect(lastOrderLabel(null)).toBeNull();
  });
});
