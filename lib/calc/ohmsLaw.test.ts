import { describe, expect, it } from "vitest";
import { solveOhmsLaw } from "./ohmsLaw";

// Textbook case used for every pair: 12 V across 6 Ω → 2 A, 24 W.
const expected = { V: 12, I: 2, R: 6, P: 24 };

describe("solveOhmsLaw", () => {
  it.each([
    ["V", "I"],
    ["V", "R"],
    ["V", "P"],
    ["I", "R"],
    ["I", "P"],
    ["R", "P"],
  ] as const)("solves from %s and %s", (a, b) => {
    const result = solveOhmsLaw({ [a]: expected[a], [b]: expected[b] });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    for (const key of ["V", "I", "R", "P"] as const) {
      expect(result.values[key]).toBeCloseTo(expected[key], 10);
    }
    expect(result.formulas).toHaveLength(2);
  });

  it("5 V across 220 Ω gives about 22.7 mA and 114 mW", () => {
    const result = solveOhmsLaw({ V: 5, R: 220 });
    if (!result.ok) throw new Error(result.error);
    expect(result.values.I).toBeCloseTo(0.022727, 5);
    expect(result.values.P).toBeCloseTo(0.113636, 5);
  });

  it("needs exactly two positive values", () => {
    expect(solveOhmsLaw({ V: 5 }).ok).toBe(false);
    expect(solveOhmsLaw({ V: 5, I: 1, R: 5 }).ok).toBe(false);
    expect(solveOhmsLaw({ V: 5, R: 0 }).ok).toBe(false);
  });
});
