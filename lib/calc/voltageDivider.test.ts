import { describe, expect, it } from "vitest";
import { dividerSolveR2, dividerVout } from "./voltageDivider";

describe("dividerVout", () => {
  it("equal resistors halve the voltage: 12 V, 10k, 10k → 6 V", () => {
    const out = dividerVout(12, 10e3, 10e3);
    if (!out.ok) throw new Error(out.error);
    expect(out.result.vout).toBe(6);
    expect(out.result.current).toBeCloseTo(0.6e-3, 12);
    expect(out.result.p1).toBeCloseTo(3.6e-3, 12);
  });

  it("9 V with 1k over 2k gives 6 V", () => {
    const out = dividerVout(9, 1e3, 2e3);
    if (!out.ok) throw new Error(out.error);
    expect(out.result.vout).toBeCloseTo(6, 12);
  });

  it("5 V, R1 = 10k, R2 = 20k → 3.333 V (common 5 V → 3.3 V level shift)", () => {
    const out = dividerVout(5, 10e3, 20e3);
    if (!out.ok) throw new Error(out.error);
    expect(out.result.vout).toBeCloseTo(3.3333, 4);
  });

  it("rejects zero resistance", () => {
    expect(dividerVout(5, 0, 10e3).ok).toBe(false);
  });
});

describe("dividerSolveR2", () => {
  it("5 V → 3.3 V with R1 = 10k needs R2 ≈ 19.41k", () => {
    const out = dividerSolveR2(5, 3.3, 10e3);
    if (!out.ok) throw new Error(out.error);
    expect(out.result.r2).toBeCloseTo(19_411.76, 2);
    expect(out.result.vout).toBeCloseTo(3.3, 12);
  });

  it("refuses Vout ≥ Vin", () => {
    expect(dividerSolveR2(5, 5, 10e3).ok).toBe(false);
    expect(dividerSolveR2(5, 6, 10e3).ok).toBe(false);
  });
});
