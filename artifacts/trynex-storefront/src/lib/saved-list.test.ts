import { describe, expect, it } from "vitest";
import { openSaved } from "./saved-list";

function browser(start?: string) {
  const data = new Map<string, string>(start === undefined ? [] : [["cart", start]]);
  const writes: string[] = [];
  const store = () => ({ getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => { data.set(key, value); writes.push(value); } });
  return { tab: () => openSaved("cart", store), writes, data };
}

describe("a cart shared by two open tabs", () => {
  it("does not lose what the second tab added when the first tab is used again", () => {
    const { tab, data } = browser();
    const first = tab(), second = tab();
    second.write('[{"id":"mug"}]');
    first.write("[]");
    expect(data.get("cart")).toBe('[{"id":"mug"}]');
  });

  it("hands the first tab what the second tab saved, once", () => {
    const { tab } = browser();
    const first = tab(), second = tab();
    second.write('[{"id":"mug"}]');
    expect(first.incoming()).toBe('[{"id":"mug"}]');
    expect(first.incoming()).toBeNull();
  });

  it("writes only when the list has changed", () => {
    const { tab, writes } = browser('[{"id":"mug"}]');
    const first = tab();
    first.write('[{"id":"mug"}]');
    expect(writes).toEqual([]);
    first.write("[]");
    expect(writes).toEqual(["[]"]);
  });

  it("keeps working when the browser has storage switched off", () => {
    const closed = openSaved("cart", () => { throw new Error("denied"); });
    expect(closed.text()).toBe("[]");
    expect(() => closed.write('[{"id":"mug"}]')).not.toThrow();
  });
});
