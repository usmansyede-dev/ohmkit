import { describe, expect, it } from "vitest";
import { combineResistors, shareOfTotal } from "./seriesParallel";

const total = (values: number[], c: "series" | "parallel") => {
  const out = combineResistors(values, c);
  if (!out.ok) throw new Error(out.error);
  return out.total;
};

describe("combineResistors", () => {
  it("series adds: 100 + 220 + 330 = 650 Ω", () => {
    expect(total([100, 220, 330], "series")).toBe(650);
  });

  it("two equal resistors in parallel give half: 1k ‖ 1k = 500 Ω", () => {
    expect(total([1000, 1000], "parallel")).toBeCloseTo(500, 9);
  });

  it("three 10k in parallel ≈ 3.333k", () => {
    expect(total([10e3, 10e3, 10e3], "parallel")).toBeCloseTo(3333.333, 3);
  });

  it("100 ‖ 220 = 68.75 Ω (product over sum)", () => {
    expect(total([100, 220], "parallel")).toBeCloseTo((100 * 220) / (100 + 220), 9);
  });

  it("parallel total is always smaller than the smallest resistor", () => {
    expect(total([47, 1e3, 1e6], "parallel")).toBeLessThan(47);
  });

  it("a single resistor is just itself", () => {
    expect(total([470], "series")).toBe(470);
    expect(total([470], "parallel")).toBe(470);
  });

  it("rejects empty lists and zero values", () => {
    expect(combineResistors([], "series").ok).toBe(false);
    expect(combineResistors([100, 0], "parallel").ok).toBe(false);
  });
});

describe("shareOfTotal", () => {
  it("series: voltage splits in proportion to resistance", () => {
    expect(shareOfTotal([1000, 3000], "series")).toEqual([0.25, 0.75]);
  });

  it("parallel: current splits inversely to resistance", () => {
    const shares = shareOfTotal([1000, 3000], "parallel");
    expect(shares[0]).toBeCloseTo(0.75, 9);
    expect(shares[1]).toBeCloseTo(0.25, 9);
  });
});
