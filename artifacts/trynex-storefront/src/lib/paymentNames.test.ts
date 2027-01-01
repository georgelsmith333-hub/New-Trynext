import { describe, expect, it } from "vitest";
import { acceptedWallets, joinNames } from "./paymentNames";

describe("accepted wallets", () => {
  it("names only wallets that have a number", () => {
    expect(acceptedWallets({ bkashNumber: "x", nagadNumber: " ", rocketNumber: "y", upayNumber: "" })).toEqual(["bKash", "Rocket"]);
  });
  it("reads as a sentence", () => {
    expect(joinNames(["bKash", "Nagad", "Rocket"])).toBe("bKash, Nagad and Rocket");
    expect(joinNames(["bKash", "Nagad"], "or")).toBe("bKash or Nagad");
    expect(joinNames(["bKash"])).toBe("bKash");
  });
});
