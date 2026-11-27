import { describe, expect, it } from "vitest";
import { CALCULATORS, filterCalculators } from "./calculators";

const names = (query: string) => filterCalculators(CALCULATORS, query).map((c) => c.name);

describe("filterCalculators", () => {
  it("returns everything for an empty query", () => {
    expect(filterCalculators(CALCULATORS, "  ")).toHaveLength(CALCULATORS.length);
  });

  it("matches names, keywords and is case-insensitive", () => {
    expect(names("LED")).toEqual(["LED resistor"]);
    expect(names("capacitor")).toEqual(["RC time constant"]);
    expect(names("ne555")).toEqual(["555 timer (astable)"]);
  });

  it("requires every word to match", () => {
    expect(names("timer frequency")).toEqual(["555 timer (astable)"]);
    expect(names("timer bananas")).toEqual([]);
  });

  it("has unique URLs", () => {
    const hrefs = CALCULATORS.map((c) => c.href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });
});
