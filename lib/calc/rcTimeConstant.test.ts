import { describe, expect, it } from "vitest";
import { chargeFraction, chargingCurve, cutoffFrequency, tauTable, timeConstant } from "./rcTimeConstant";

describe("RC time constant", () => {
  it("10 kΩ and 100 µF give τ = 1 s", () => {
    expect(timeConstant(10e3, 100e-6)).toBeCloseTo(1, 12);
  });

  it("4.7 kΩ and 100 nF give τ = 470 µs", () => {
    expect(timeConstant(4.7e3, 100e-9)).toBeCloseTo(470e-6, 12);
  });

  it("matches the textbook percentages at 1τ to 5τ", () => {
    const percents = [1, 2, 3, 4, 5].map((n) => chargeFraction(n) * 100);
    expect(percents[0]).toBeCloseTo(63.2, 1);
    expect(percents[1]).toBeCloseTo(86.5, 1);
    expect(percents[2]).toBeCloseTo(95.0, 1);
    expect(percents[3]).toBeCloseTo(98.2, 1);
    expect(percents[4]).toBeCloseTo(99.3, 1);
  });

  it("builds the table with times and voltages", () => {
    const table = tauTable(10e3, 100e-6, 5);
    expect(table).toHaveLength(5);
    expect(table[0].time).toBeCloseTo(1, 12);
    expect(table[4].time).toBeCloseTo(5, 12);
    expect(table[0].voltage).toBeCloseTo(3.16, 2); // 63.2% of 5 V
  });

  it("cutoff frequency of 1 kΩ and 1 µF ≈ 159.2 Hz", () => {
    expect(cutoffFrequency(1e3, 1e-6)).toBeCloseTo(159.155, 3);
  });

  it("curve starts at 0 V and ends near the supply", () => {
    const curve = chargingCurve(10);
    expect(curve[0].v).toBe(0);
    expect(curve.at(-1)!.t).toBe(5);
    expect(curve.at(-1)!.v).toBeCloseTo(9.93, 2);
  });
});
