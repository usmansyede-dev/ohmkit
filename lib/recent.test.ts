import { describe, expect, it } from "vitest";
import { parseRecent, pushRecent } from "./recent";

describe("pushRecent", () => {
  it("puts the newest first without duplicates", () => {
    expect(pushRecent(["/a", "/b"], "/b")).toEqual(["/b", "/a"]);
    expect(pushRecent(["/a"], "/c")).toEqual(["/c", "/a"]);
  });

  it("keeps at most max entries", () => {
    expect(pushRecent(["/a", "/b", "/c", "/d"], "/e", 4)).toEqual(["/e", "/a", "/b", "/c"]);
  });
});

describe("parseRecent", () => {
  const known = ["/ohms-law", "/led-resistor"];

  it("reads valid JSON and drops unknown pages", () => {
    expect(parseRecent('["/led-resistor","/gone"]', known)).toEqual(["/led-resistor"]);
  });

  it("survives empty or corrupted storage", () => {
    expect(parseRecent(null, known)).toEqual([]);
    expect(parseRecent("not json", known)).toEqual([]);
    expect(parseRecent('{"a":1}', known)).toEqual([]);
  });
});
