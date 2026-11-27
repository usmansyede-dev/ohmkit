import { describe, expect, it } from "vitest";
import { formatEng, formatEngInput, parseEng, parseEngValue } from "./engineering";

describe("parseEng: reading engineering notation", () => {
  it.each([
    ["220", 220],
    ["4.7k", 4700],
    ["4.7K", 4700],
    ["10u", 10e-6],
    ["10µ", 10e-6],
    ["100n", 100e-9],
    ["22p", 22e-12],
    ["1M", 1e6],
    ["1meg", 1e6],
    ["1m", 1e-3],
    ["1.5G", 1.5e9],
    [".5", 0.5],
    ["1e-6", 1e-6],
    ["2.2e3", 2200],
    ["  33 k ", 33000],
  ])("%s → %d", (input, expected) => {
    expect(parseEngValue(input)).toBe(expected);
  });

  it("reads resistor RKM codes like 4k7, 2R2 and R47", () => {
    expect(parseEngValue("4k7")).toBe(4700);
    expect(parseEngValue("2R2")).toBe(2.2);
    expect(parseEngValue("R47")).toBe(0.47);
    expect(parseEngValue("1M5")).toBe(1.5e6);
  });

  it("ignores the unit when the field has one", () => {
    expect(parseEngValue("4.7kΩ", { unit: "Ω" })).toBe(4700);
    expect(parseEngValue("10kohm", { unit: "Ω" })).toBe(10000);
    expect(parseEngValue("10uF", { unit: "F" })).toBe(10e-6);
    expect(parseEngValue("20mA", { unit: "A" })).toBe(0.02);
    expect(parseEngValue("5 V", { unit: "V" })).toBe(5);
    expect(parseEngValue("1MHz", { unit: "Hz" })).toBe(1e6);
    expect(parseEngValue("10ms", { unit: "s" })).toBe(0.01);
  });

  it("keeps m (milli) and M (mega) apart", () => {
    expect(parseEngValue("1m")).toBe(0.001);
    expect(parseEngValue("1M")).toBe(1_000_000);
  });

  it("treats an empty field as empty, not as an error", () => {
    expect(parseEng("")).toEqual({ status: "empty" });
    expect(parseEng("   ")).toEqual({ status: "empty" });
  });

  it("explains what went wrong", () => {
    const garbage = parseEng("abc");
    expect(garbage.status).toBe("error");

    const badPrefix = parseEng("10x");
    expect(badPrefix).toMatchObject({ status: "error" });
    if (badPrefix.status === "error") expect(badPrefix.message).toContain('"x"');

    expect(parseEng("4.7.3").status).toBe("error");
    // A capacitor unit in a resistor field is a mistake worth flagging.
    expect(parseEng("10uF", { unit: "Ω" }).status).toBe("error");
  });

  it("rejects negative values unless allowed", () => {
    expect(parseEng("-5").status).toBe("error");
    expect(parseEngValue("-5", { allowNegative: true })).toBe(-5);
  });
});

describe("formatEng: writing engineering notation", () => {
  it.each([
    [4700, "Ω", "4.7 kΩ"],
    [330, "Ω", "330 Ω"],
    [1e6, "Ω", "1 MΩ"],
    [22e-6, "F", "22 µF"],
    [100e-9, "F", "100 nF"],
    [0.02, "A", "20 mA"],
    [0.5, "W", "500 mW"],
    [1000, "Hz", "1 kHz"],
    [0, "V", "0 V"],
  ] as const)("%d %s → %s", (value, unit, expected) => {
    expect(formatEng(value, unit)).toBe(expected);
  });

  it("rounds to significant figures", () => {
    expect(formatEng(1 / 3, "V", { digits: 3 })).toBe("333 mV");
    expect(formatEng(4.7123456e3, "Ω")).toBe("4.712 kΩ");
  });

  it("moves to the next prefix when rounding reaches 1000", () => {
    expect(formatEng(999_999, "Ω")).toBe("1 MΩ");
  });

  it("handles negatives, infinity and tiny values", () => {
    expect(formatEng(-0.0033, "A")).toBe("-3.3 mA");
    expect(formatEng(Infinity, "Ω")).toBe("∞ Ω");
    expect(formatEng(1.5e-15, "F")).toBe("1.5e-15 F");
  });
});

describe("formatEngInput", () => {
  it("writes a value that parseEng can read back", () => {
    expect(formatEngInput(0.022727)).toBe("22.73m");
    expect(formatEngInput(4700)).toBe("4.7k");
    expect(formatEngInput(5)).toBe("5");
    expect(parseEngValue(formatEngInput(0.000047))).toBe(0.000047);
  });
});
