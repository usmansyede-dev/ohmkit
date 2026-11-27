import { describe, expect, it } from "vitest";
import { ledResistor, powerRatingLabel, recommendedRating } from "./ledResistor";

describe("ledResistor", () => {
  it("textbook case: 5 V supply, red LED 1.7 V, 10 mA → 330 Ω", () => {
    const out = ledResistor(5, 1.7, 0.01);
    if (!out.ok) throw new Error(out.error);
    expect(out.result.exact.ohms).toBeCloseTo(330, 9);
    expect(out.result.e12.ohms).toBe(330);
    expect(out.result.e24.ohms).toBe(330);
    expect(out.result.exact.power).toBeCloseTo(0.033, 9); // 33 mW
    expect(out.result.exact.rating).toBe(0.125); // 1/8 W is fine
  });

  it("5 V, 2 V LED, 10 mA → 300 Ω exact, 330 Ω (E12), 300 Ω (E24)", () => {
    const out = ledResistor(5, 2, 0.01);
    if (!out.ok) throw new Error(out.error);
    expect(out.result.exact.ohms).toBeCloseTo(300, 9);
    expect(out.result.e12.ohms).toBe(330);
    expect(out.result.e24.ohms).toBe(300);
    // With 330 Ω the current drops slightly: 3 V / 330 Ω ≈ 9.09 mA
    expect(out.result.e12.current).toBeCloseTo(0.0090909, 6);
  });

  it("9 V, 2 V, 20 mA: 126 mW is just over half of 1/4 W, so it needs 1/2 W", () => {
    const out = ledResistor(9, 2, 0.02);
    if (!out.ok) throw new Error(out.error);
    expect(out.result.exact.ohms).toBeCloseTo(350, 9);
    expect(out.result.e12.ohms).toBe(390);
    expect(out.result.e12.power).toBeCloseTo(0.1256, 3);
    expect(out.result.e12.rating).toBe(0.5);
    expect(out.result.ledPower).toBeCloseTo(0.04, 9);
  });

  it("rejects a supply that can't light the LED", () => {
    expect(ledResistor(3, 3.2, 0.02).ok).toBe(false);
    expect(ledResistor(5, 2, 0).ok).toBe(false);
  });
});

describe("power ratings", () => {
  it("picks at least 2× the dissipation", () => {
    expect(recommendedRating(0.05)).toBe(0.125);
    expect(recommendedRating(0.1)).toBe(0.25);
    expect(recommendedRating(0.2)).toBe(0.5);
    expect(recommendedRating(0.3)).toBe(1);
    expect(recommendedRating(10)).toBeNull();
  });

  it("labels fractions the way they're sold", () => {
    expect(powerRatingLabel(0.25)).toBe("1/4 W");
    expect(powerRatingLabel(2)).toBe("2 W");
  });
});
