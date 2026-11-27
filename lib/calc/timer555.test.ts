import { describe, expect, it } from "vitest";
import { astable555, astableWaveform } from "./timer555";

describe("astable555", () => {
  it("textbook example: R1 = 1k, R2 = 2k, C = 10 µF → 28.8 Hz, 60% duty", () => {
    const out = astable555(1e3, 2e3, 10e-6);
    if (!out.ok) throw new Error(out.error);
    const { tHigh, tLow, frequency, duty } = out.result;
    expect(tHigh).toBeCloseTo(0.02079, 5); // 0.693 × 3k × 10 µF ≈ 20.8 ms
    expect(tLow).toBeCloseTo(0.01386, 5); // 0.693 × 2k × 10 µF ≈ 13.9 ms
    expect(frequency).toBeCloseTo(28.85, 2);
    expect(duty).toBeCloseTo(60, 9);
  });

  it("agrees with the 1.44 / ((R1 + 2R2)·C) shortcut", () => {
    const out = astable555(10e3, 47e3, 100e-9);
    if (!out.ok) throw new Error(out.error);
    const shortcut = 1.44 / ((10e3 + 2 * 47e3) * 100e-9);
    // 1.44 is a rounded 1/ln(2) = 1.4427, so allow 0.2%.
    expect(Math.abs(out.result.frequency - shortcut) / shortcut).toBeLessThan(0.002);
  });

  it("duty cycle is always above 50%", () => {
    const out = astable555(1, 1e6, 1e-6);
    if (!out.ok) throw new Error(out.error);
    expect(out.result.duty).toBeGreaterThan(50);
  });

  it("rejects zero values", () => {
    expect(astable555(0, 1e3, 1e-6).ok).toBe(false);
    expect(astable555(1e3, 1e3, 0).ok).toBe(false);
  });
});

describe("astableWaveform", () => {
  it("capacitor swings between 1/3 and 2/3 of Vcc", () => {
    const points = astableWaveform(1e3, 2e3, 10e-6, 2);
    expect(points[0].cap).toBeCloseTo(1 / 3, 9);
    const caps = points.map((p) => p.cap);
    expect(Math.max(...caps)).toBeCloseTo(2 / 3, 9);
    expect(Math.min(...caps)).toBeCloseTo(1 / 3, 9);
  });
});
