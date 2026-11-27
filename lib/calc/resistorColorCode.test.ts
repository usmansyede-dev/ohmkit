import { describe, expect, it } from "vitest";
import { bandRoles, decodeBands, encodeValue } from "./resistorColorCode";

describe("decodeBands (colours → value)", () => {
  it("brown black red gold = 1 kΩ ±5%", () => {
    expect(decodeBands(["brown", "black", "red", "gold"])).toMatchObject({
      ohms: 1000,
      tolerance: 5,
      min: 950,
      max: 1050,
    });
  });

  it("yellow violet red gold = 4.7 kΩ", () => {
    expect(decodeBands(["yellow", "violet", "red", "gold"])).toMatchObject({ ohms: 4700 });
  });

  it("gold and silver multipliers give values below 10 Ω", () => {
    expect(decodeBands(["yellow", "violet", "gold", "gold"])).toMatchObject({ ohms: 4.7 });
    expect(decodeBands(["yellow", "violet", "silver", "gold"])).toMatchObject({ ohms: 0.47 });
  });

  it("5-band: brown black black red brown = 10 kΩ ±1%", () => {
    expect(decodeBands(["brown", "black", "black", "red", "brown"])).toMatchObject({
      ohms: 10_000,
      tolerance: 1,
    });
  });

  it("6-band adds the temperature coefficient", () => {
    expect(decodeBands(["red", "red", "black", "black", "brown", "red"])).toMatchObject({
      ohms: 220,
      tolerance: 1,
      tempco: 50,
    });
  });

  it("rejects a colour in the wrong place", () => {
    expect(decodeBands(["gold", "black", "red", "gold"])).toHaveProperty("error");
    expect(decodeBands(["brown", "black", "red", "white"])).toHaveProperty("error");
  });
});

describe("encodeValue (value → colours)", () => {
  it.each([
    [4700, ["yellow", "violet", "red", "gold"]],
    [10_000, ["brown", "black", "orange", "gold"]],
    [220, ["red", "red", "brown", "gold"]],
    [1, ["brown", "black", "gold", "gold"]],
    [0.47, ["yellow", "violet", "silver", "gold"]],
    [1_000_000, ["brown", "black", "green", "gold"]],
  ] as const)("4-band %d Ω", (ohms, bands) => {
    expect(encodeValue(ohms, 4)).toEqual({ ok: true, bands, shownOhms: ohms, exact: true });
  });

  it("5-band 4.7 kΩ = yellow violet black brown brown", () => {
    expect(encodeValue(4700, 5)).toMatchObject({
      bands: ["yellow", "violet", "black", "brown", "brown"],
    });
  });

  it("6-band adds the tempco band", () => {
    const result = encodeValue(4750, 6, "brown", "red");
    expect(result).toMatchObject({ bands: ["yellow", "violet", "green", "brown", "brown", "red"] });
  });

  it("rounds values that need more digits and says so", () => {
    expect(encodeValue(4750, 4)).toMatchObject({ ok: true, shownOhms: 4800, exact: false });
  });

  it("round-trips through decodeBands", () => {
    for (const ohms of [1.2, 33, 680, 5600, 82_000, 2_200_000]) {
      const encoded = encodeValue(ohms, 4);
      if (!encoded.ok) throw new Error(encoded.error);
      expect(decodeBands(encoded.bands)).toMatchObject({ ohms });
    }
  });

  it("rejects zero", () => {
    expect(encodeValue(0, 4).ok).toBe(false);
  });
});

describe("bandRoles", () => {
  it("describes each band position", () => {
    expect(bandRoles(4)).toEqual(["digit", "digit", "multiplier", "tolerance"]);
    expect(bandRoles(6)).toEqual(["digit", "digit", "digit", "multiplier", "tolerance", "tempco"]);
  });
});
