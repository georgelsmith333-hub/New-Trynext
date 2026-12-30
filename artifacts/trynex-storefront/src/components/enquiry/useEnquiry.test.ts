import { describe, expect, it } from "vitest";
import { changeLine, enquiryMessage, readLines } from "./useEnquiry";

const item = { slug: "a", name: "Sunscreen" };

describe("price enquiry list", () => {
  it("adds, counts and removes", () => {
    let lines = changeLine([], item, 1);
    lines = changeLine(lines, item, 1);
    expect(lines).toEqual([{ ...item, quantity: 2 }]);
    expect(changeLine(lines, item, -2)).toEqual([]);
    expect(changeLine([], item, -1)).toEqual([]);
  });

  it("survives damaged storage", () => {
    expect(readLines("not json")).toEqual([]);
    expect(readLines('{"a":1}')).toEqual([]);
    expect(readLines('[{"slug":"a","name":"A","quantity":-1},{"slug":"b","name":"B","quantity":500}]')).toEqual([{ slug: "b", name: "B", quantity: 99 }]);
  });

  it("writes every line and only the details that exist", () => {
    expect(enquiryMessage("Hi", [{ ...item, quantity: 2 }], ["Budget: 3000", ""])).toBe("Hi\n- Sunscreen x 2\nBudget: 3000");
  });
});
