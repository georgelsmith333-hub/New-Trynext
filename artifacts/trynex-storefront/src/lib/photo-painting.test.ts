import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const SRC = join(__dirname, "..");

/**
 * With decoding="async" Chrome shows a card before its photo is ready, and in
 * cards that move or tilt it then never draws the photo: the customer sees an
 * empty card although the file has loaded.
 */
describe("product photos", () => {
  it("never ask the browser to draw the page without them", () => {
    const files = readdirSync(SRC, { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".tsx"));
    expect(files.length).toBeGreaterThan(50);
    const wrong = files.filter((file) => /decoding=["'{]+async/.test(readFileSync(join(SRC, file), "utf8")));
    expect(wrong).toEqual([]);
  });
});
