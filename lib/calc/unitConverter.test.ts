import { describe, expect, it } from "vitest";
import { dbToRatio, inPrefix, plainNumber, ratioToDb } from "./unitConverter";

describe("inPrefix", () => {
  it("4700 Ω is 4.7 kΩ and 0.0047 MΩ", () => {
    expect(inPrefix(4700, 3)).toBe(4.7);
    expect(inPrefix(4700, 6)).toBe(0.0047);
  });

  it("22 µF is 22000 nF", () => {
    expect(inPrefix(22e-6, -9)).toBe(22000);
  });
});

describe("plainNumber", () => {
  it("adds separators and avoids e-notation for normal values", () => {
    expect(plainNumber(4_700_000)).toBe("4,700,000");
    expect(plainNumber(0.0047)).toBe("0.0047");
    expect(plainNumber(1e-9)).toBe("1e-9");
  });
});

describe("decibels", () => {
  it("voltage ratio of 10 is 20 dB, power ratio of 10 is 10 dB", () => {
    expect(ratioToDb(10, "voltage")).toBeCloseTo(20, 12);
    expect(ratioToDb(10, "power")).toBeCloseTo(10, 12);
  });

  it("doubling voltage ≈ +6.02 dB, doubling power ≈ +3.01 dB", () => {
    expect(ratioToDb(2, "voltage")).toBeCloseTo(6.0206, 4);
    expect(ratioToDb(2, "power")).toBeCloseTo(3.0103, 4);
  });

  it("−3 dB is half power and 0.707 of the voltage", () => {
    expect(dbToRatio(-3, "power")).toBeCloseTo(0.501, 3);
    expect(dbToRatio(-3, "voltage")).toBeCloseTo(0.708, 3);
  });

  it("converts back and forth", () => {
    for (const db of [-40, -6, 0, 3, 20, 60]) {
      expect(ratioToDb(dbToRatio(db, "voltage"), "voltage")).toBeCloseTo(db, 9);
    }
  });
});
