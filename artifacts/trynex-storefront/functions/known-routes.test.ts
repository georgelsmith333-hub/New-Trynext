import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
const pages = [...read("../src/App.tsx").matchAll(/<Route path="(\/[^":*]*)"/g)].map((match) => match[1]);

describe("every page in the app is known to the edge", () => {
  // Cloudflare runs the copy at the repository root. A page missing there is
  // answered with "Page not found" although the app has it.
  it.each(["./_middleware.ts", "../../../functions/_middleware.ts"])("%s", (file) => {
    const middleware = read(file);
    expect(pages.length).toBeGreaterThan(40);
    expect(pages.filter((page) => !middleware.includes(`"${page}"`))).toEqual([]);
  });
});
