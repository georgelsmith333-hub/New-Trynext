import { describe, expect, it } from "vitest";
import { makeSlug, mergeDraft, validateDraft } from "./catalogDraft";

describe("admin price drafts", () => {
  const saved = { beauty: { a: { price: 100, custom: true, name: "A" } }, hampers: {} };
  it("merges changes without touching what was saved", () => {
    const next = mergeDraft(saved, { beauty: { a: { soldOut: true }, b: { price: 5 } }, hampers: {} });
    expect(next.beauty).toEqual({ a: { price: 100, custom: true, name: "A", soldOut: true }, b: { price: 5 } });
    expect(mergeDraft(saved, { beauty: { a: null }, hampers: {} }).beauty).toEqual({});
    expect(saved.beauty.a).toEqual({ price: 100, custom: true, name: "A" });
  });
  it("explains price mistakes", () => {
    const check = (entry: object) => { const draft = { beauty: { a: entry }, hampers: {} }; return validateDraft(mergeDraft(saved, draft), draft); };
    expect(check({ price: 0 })).toContain("at least");
    expect(check({ oldPrice: 90 })).toContain("higher");
    expect(check({ price: null, oldPrice: 90 })).toContain("new price");
    expect(check({ price: 80, oldPrice: 90 })).toBeNull();
  });
  it("makes unique web addresses", () => {
    expect(makeSlug("  Rosé Serum 30ml! ", new Set())).toBe("rose-serum-30ml");
    expect(makeSlug("Rose", new Set(["rose", "rose-2"]))).toBe("rose-3");
    expect(makeSlug("ফুল", new Set())).toBe("");
  });
});
