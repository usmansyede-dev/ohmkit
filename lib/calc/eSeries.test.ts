import { describe, expect, it } from "vitest";
import { E12, E24, nearestStandard } from "./eSeries";

describe("E-series tables", () => {
  it("have 12 and 24 values per decade", () => {
    expect(E12).toHaveLength(12);
    expect(E24).toHaveLength(24);
  });
});

describe("nearestStandard", () => {
  it("rounds up to the next standard value", () => {
    expect(nearestStandard(300, "E12", "up")).toBe(330);
    expect(nearestStandard(300, "E24", "up")).toBe(300);
    expect(nearestStandard(350, "E12", "up")).toBe(390);
    expect(nearestStandard(9500, "E12", "up")).toBe(10000);
  });

  it("returns exact standard values unchanged", () => {
    expect(nearestStandard(4700, "E12")).toBe(4700);
    expect(nearestStandard(470, "E24", "up")).toBe(470);
  });

  it("finds the nearest value", () => {
    expect(nearestStandard(19_410, "E24")).toBe(20_000);
    expect(nearestStandard(19_410, "E12")).toBe(18_000);
    expect(nearestStandard(1.04, "E12")).toBe(1);
  });

  it("returns NaN for nonsense input", () => {
    expect(nearestStandard(0, "E12")).toBeNaN();
    expect(nearestStandard(-5, "E12")).toBeNaN();
  });
});
