/**
 * Resistor colour code (IEC 60062).
 *
 *   4-band: digit, digit, multiplier, tolerance
 *   5-band: digit, digit, digit, multiplier, tolerance
 *   6-band: 5-band + temperature coefficient (ppm/K)
 */

export type BandColor =
  | "black" | "brown" | "red" | "orange" | "yellow" | "green"
  | "blue" | "violet" | "grey" | "white" | "gold" | "silver";

export type BandCount = 4 | 5 | 6;

type ColorInfo = {
  name: string;
  hex: string;
  digit?: number;
  multiplier?: number;
  tolerance?: number; // percent
  tempco?: number; // ppm/K
};

export const COLORS: Record<BandColor, ColorInfo> = {
  black: { name: "Black", hex: "#1f1f1f", digit: 0, multiplier: 1, tempco: 250 },
  brown: { name: "Brown", hex: "#7b4a26", digit: 1, multiplier: 10, tolerance: 1, tempco: 100 },
  red: { name: "Red", hex: "#d1342f", digit: 2, multiplier: 100, tolerance: 2, tempco: 50 },
  orange: { name: "Orange", hex: "#ee7b1e", digit: 3, multiplier: 1e3, tempco: 15 },
  yellow: { name: "Yellow", hex: "#f3c51a", digit: 4, multiplier: 1e4, tempco: 25 },
  green: { name: "Green", hex: "#2f8c3f", digit: 5, multiplier: 1e5, tolerance: 0.5, tempco: 20 },
  blue: { name: "Blue", hex: "#2b63c9", digit: 6, multiplier: 1e6, tolerance: 0.25, tempco: 10 },
  violet: { name: "Violet", hex: "#7e4cb6", digit: 7, multiplier: 1e7, tolerance: 0.1, tempco: 5 },
  grey: { name: "Grey", hex: "#8b8b8b", digit: 8, multiplier: 1e8, tolerance: 0.05, tempco: 1 },
  white: { name: "White", hex: "#f4f4f2", digit: 9, multiplier: 1e9 },
  gold: { name: "Gold", hex: "#c8a13b", multiplier: 0.1, tolerance: 5 },
  silver: { name: "Silver", hex: "#b9bdc3", multiplier: 0.01, tolerance: 10 },
};

const ALL = Object.keys(COLORS) as BandColor[];

/** Which colours are allowed in each kind of band. */
export const DIGIT_COLORS = ALL.filter((c) => COLORS[c].digit !== undefined);
export const MULTIPLIER_COLORS = ALL.filter((c) => COLORS[c].multiplier !== undefined);
export const TOLERANCE_COLORS = ALL.filter((c) => COLORS[c].tolerance !== undefined);
export const TEMPCO_COLORS = ALL.filter((c) => COLORS[c].tempco !== undefined);

export type BandRole = "digit" | "multiplier" | "tolerance" | "tempco";

/** The role of each band position for a 4, 5 or 6 band resistor. */
export function bandRoles(count: BandCount): BandRole[] {
  const digits: BandRole[] = Array(count === 4 ? 2 : 3).fill("digit");
  const roles: BandRole[] = [...digits, "multiplier", "tolerance"];
  return count === 6 ? [...roles, "tempco"] : roles;
}

export function colorsForRole(role: BandRole): BandColor[] {
  return {
    digit: DIGIT_COLORS,
    multiplier: MULTIPLIER_COLORS,
    tolerance: TOLERANCE_COLORS,
    tempco: TEMPCO_COLORS,
  }[role];
}

export type DecodedResistor = {
  ohms: number;
  tolerance: number; // percent
  min: number;
  max: number;
  tempco?: number; // ppm/K, 6-band only
};

/** Bands → value. e.g. ["yellow","violet","red","gold"] → 4.7 kΩ ±5% */
export function decodeBands(bands: BandColor[]): DecodedResistor | { error: string } {
  if (bands.length < 4 || bands.length > 6) return { error: "A resistor has 4, 5 or 6 bands." };
  const roles = bandRoles(bands.length as BandCount);

  let digits = 0;
  let multiplier = 1;
  let tolerance = 20;
  let tempco: number | undefined;

  for (let i = 0; i < bands.length; i++) {
    const info = COLORS[bands[i]];
    const role = roles[i];
    const value = role === "digit" ? info.digit : info[role];
    if (value === undefined) {
      return { error: `${info.name} can't be used as a ${role} band.` };
    }
    if (role === "digit") digits = digits * 10 + value;
    if (role === "multiplier") multiplier = value;
    if (role === "tolerance") tolerance = value;
    if (role === "tempco") tempco = value;
  }

  // Multiply as text to avoid 47 * 0.1 = 4.7000000000000002
  const ohms = Number((digits * multiplier).toPrecision(12));
  return {
    ohms,
    tolerance,
    min: ohms * (1 - tolerance / 100),
    max: ohms * (1 + tolerance / 100),
    tempco,
  };
}

export type EncodeResult =
  | { ok: true; bands: BandColor[]; shownOhms: number; exact: boolean }
  | { ok: false; error: string };

/**
 * Value → bands. 4-band resistors have 2 significant digits, 5 and 6-band have 3.
 * If the value needs more digits than that (e.g. 4.75k on a 4-band), it's rounded
 * and `exact` is false so the UI can say so.
 */
export function encodeValue(
  ohms: number,
  count: BandCount,
  tolerance: BandColor = count === 4 ? "gold" : "brown",
  tempco: BandColor = "brown",
): EncodeResult {
  if (!(ohms > 0) || !Number.isFinite(ohms)) {
    return { ok: false, error: "Enter a resistance greater than zero." };
  }
  const significant = count === 4 ? 2 : 3;

  // Write ohms as (whole number with N digits) × 10^exponent.
  let exponent = Math.floor(Math.log10(ohms)) - (significant - 1);
  let mantissa = Math.round(ohms / 10 ** exponent);
  if (mantissa >= 10 ** significant) {
    // e.g. 999.7 rounded to 2 digits is 100, one digit too many
    mantissa = Math.round(mantissa / 10);
    exponent += 1;
  }

  const multiplierColor = MULTIPLIER_COLORS.find(
    (c) => Math.round(Math.log10(COLORS[c].multiplier!)) === exponent,
  );
  if (!multiplierColor) {
    return {
      ok: false,
      error: `Out of range for ${count}-band codes (${count === 4 ? "0.1 Ω" : "1 Ω"} to 99 GΩ).`,
    };
  }

  const digitColors = String(mantissa)
    .padStart(significant, "0")
    .split("")
    .map((d) => DIGIT_COLORS.find((c) => COLORS[c].digit === Number(d))!);

  const bands: BandColor[] = [...digitColors, multiplierColor, tolerance];
  if (count === 6) bands.push(tempco);

  const shownOhms = Number((mantissa * 10 ** exponent).toPrecision(12));
  return { ok: true, bands, shownOhms, exact: Math.abs(shownOhms - ohms) / ohms < 1e-9 };
}
