import { describe, expect, it } from "vitest";
import { currentCustomerBadge } from "./customerBadge";

describe("customer badge", () => {
  it("replaces only the old built-in text and keeps the owner's own words", () => {
    expect(currentCustomerBadge(undefined)).toBe("20,000+ Happy Customers");
    expect(currentCustomerBadge("")).toBe("20,000+ Happy Customers");
    expect(currentCustomerBadge("5,000+ Happy Customers")).toBe("20,000+ Happy Customers");
    expect(currentCustomerBadge("30,000+ Happy Customers")).toBe("30,000+ Happy Customers");
  });
});
