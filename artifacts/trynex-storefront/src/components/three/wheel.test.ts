import { describe, expect, it } from "vitest";
import { around, coverSpot, landOn, ringSpot } from "./wheel";

describe("turning rows", () => {
  it("always takes the short way round", () => {
    expect(around(9, 10)).toBe(-1);
    expect(around(-9, 10)).toBe(1);
    expect(around(23, 10)).toBe(3);
  });
  it("puts the front card in the middle, nearest and unshaded", () => {
    for (const spot of [ringSpot(0, 10, 400), coverSpot(0, 300)]) expect([spot.x, Math.abs(spot.z), Math.abs(spot.turn), spot.shade]).toEqual([0, 0, 0, 0]);
    expect(ringSpot(5, 10, 400).z).toBeLessThan(ringSpot(1, 10, 400).z);
    expect(coverSpot(2, 300).x).toBe(-coverSpot(-2, 300).x);
  });
  it("lands on a whole card and never flies away", () => {
    expect(landOn(2.4, 0)).toBe(2);
    expect(landOn(2.4, 3)).toBe(3);
    expect(landOn(0, 900)).toBeLessThanOrEqual(3);
  });
});
