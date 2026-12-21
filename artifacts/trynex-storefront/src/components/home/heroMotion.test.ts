import { describe, expect, it } from "vitest";
import { shouldRotatePhrases, toLocalPoint, toTilt } from "./heroMotion";

const on = { reducedMotion: false, documentHidden: false, heroInView: true, phraseCount: 9 };

describe("shouldRotatePhrases", () => {
  it("rotates on a normal visible hero, with no mouse involved", () => {
    expect(shouldRotatePhrases(on)).toBe(true);
  });
  it("stays static under reduced motion", () => {
    expect(shouldRotatePhrases({ ...on, reducedMotion: true })).toBe(false);
  });
  it("pauses when the tab is hidden or the hero is off screen", () => {
    expect(shouldRotatePhrases({ ...on, documentHidden: true })).toBe(false);
    expect(shouldRotatePhrases({ ...on, heroInView: false })).toBe(false);
  });
  it("does not rotate a single phrase", () => {
    expect(shouldRotatePhrases({ ...on, phraseCount: 1 })).toBe(false);
    expect(shouldRotatePhrases({ ...on, phraseCount: 0 })).toBe(false);
  });
});

describe("pointer coordinates stay local to the hero", () => {
  const rect = { left: 100, top: 50, width: 800, height: 400 };
  it("converts viewport coordinates to surface coordinates", () => {
    expect(toLocalPoint(rect, 100, 50)).toEqual({ x: 0, y: 0 });
    expect(toLocalPoint(rect, 500, 250)).toEqual({ x: 400, y: 200 });
  });
  it("normalises tilt to -1..1 and clamps outside the surface", () => {
    expect(toTilt(rect, 500, 250)).toEqual({ x: 0, y: 0 });
    expect(toTilt(rect, 100, 50)).toEqual({ x: -1, y: -1 });
    expect(toTilt(rect, 900, 450)).toEqual({ x: 1, y: 1 });
    expect(toTilt(rect, 5000, -5000)).toEqual({ x: 1, y: -1 });
  });
  it("returns no tilt for an empty surface", () => {
    expect(toTilt({ left: 0, top: 0, width: 0, height: 0 }, 10, 10)).toEqual({ x: 0, y: 0 });
  });
});
