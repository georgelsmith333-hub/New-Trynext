import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { waNumber } from "./whatsapp";

describe("waNumber", () => {
  it("adds the Bangladesh country code to every way the number is saved", () => {
    for (const saved of ["01700000000", "01700-000000", "+880 1700 000000", "8801700000000", "1700000000", "008801700000000"]) {
      expect(waNumber(saved)).toBe("8801700000000");
    }
  });
  it("uses the phone when there is no WhatsApp number", () => {
    expect(waNumber(" ", "01700000000")).toBe("8801700000000");
    expect(waNumber(undefined, "")).toBe("");
  });
  it("is used by every customer WhatsApp link", () => {
    const root = new URL("..", import.meta.url);
    const files = (readdirSync(root, { recursive: true }) as string[]).filter((f) => f.endsWith(".tsx") && !f.includes("admin/"));
    const offenders = files.filter((f) => {
      const text = readFileSync(new URL(f, root), "utf8");
      return text.includes("wa.me/${") && !text.includes("waNumber(");
    });
    expect(offenders).toEqual([]);
  });
});
