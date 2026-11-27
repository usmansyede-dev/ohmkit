/**
 * Engineering notation: reading "4.7k" as 4700, and writing 4700 as "4.7 kΩ".
 *
 * This file has no React in it. It is plain TypeScript so every calculator
 * (and every test) can use the same rules.
 */

/** The units Ohmkit works with. '' means "no unit" (e.g. a ratio). */
export type Unit = "Ω" | "F" | "V" | "A" | "W" | "Hz" | "s" | "dB" | "";

/** What parseEng() gives back. Three cases, so the UI can tell "empty" apart from "wrong". */
export type ParseResult =
  | { status: "empty" }
  | { status: "ok"; value: number }
  | { status: "error"; message: string };

export type ParseOptions = {
  /** If set, a trailing unit is allowed and ignored: "10uF", "4.7kΩ", "5 V". */
  unit?: Unit;
  /** Most electronics values (R, C, I) can't be negative, so this is off by default. */
  allowNegative?: boolean;
};

/** Prefix letter → power of ten. 'u' is the keyboard-friendly way to type µ. */
const PREFIX_EXPONENT: Record<string, number> = {
  p: -12,
  n: -9,
  u: -6,
  m: -3,
  "": 0,
  k: 3,
  K: 3, // people often type a capital K; there is no other meaning for it
  M: 6,
  meg: 6, // SPICE style, case-insensitive (handled below)
  G: 9,
  T: 12,
};

/** Unit spellings we accept at the end of an input, longest first. */
const UNIT_ALIASES: Record<Exclude<Unit, "">, string[]> = {
  "Ω": ["ohms", "ohm", "Ω", "Ω"], // Ω is the separate "Ohm sign" character
  F: ["F"],
  V: ["V"],
  A: ["A"],
  W: ["W"],
  Hz: ["Hz"],
  s: ["sec", "s"],
  dB: ["dB"],
};

const EXAMPLES = "Try 4.7k, 220, 10u or 1e-6.";

/**
 * Turn what the user typed into a number.
 *
 *   parseEng("4.7k")            → { status: "ok", value: 4700 }
 *   parseEng("4k7")             → 4700   (resistor "RKM" code: letter = decimal point)
 *   parseEng("10uF", {unit:"F"}) → 0.00001
 *   parseEng("")                → { status: "empty" }
 *   parseEng("abc")             → { status: "error", message: "..." }
 */
export function parseEng(input: string, options: ParseOptions = {}): ParseResult {
  // 1. Normalise: drop spaces, turn both µ characters into 'u'.
  let s = input.replace(/\s+/g, "").replace(/[µμ]/g, "u");
  if (s === "") return { status: "empty" };

  // 2. Remove a trailing unit if this field has one ("10uF" → "10u").
  if (options.unit) {
    for (const alias of UNIT_ALIASES[options.unit]) {
      if (s.length > alias.length && s.toLowerCase().endsWith(alias.toLowerCase())) {
        s = s.slice(0, -alias.length);
        break;
      }
    }
  }

  // 3. Split into a number part and a prefix part.
  const split = splitNumberAndPrefix(s);
  if (!split) {
    return { status: "error", message: `Couldn't read "${input.trim()}". ${EXAMPLES}` };
  }

  const exponent = prefixExponent(split.prefix);
  if (exponent === undefined) {
    return {
      status: "error",
      message: `"${split.prefix}" isn't a prefix. Use p, n, u (µ), m, k, M or G.`,
    };
  }

  // 4. Build the number. We add the exponent as text ("4.7" + "e3") instead of
  //    multiplying (4.7 * 1000 = 4700.000000000001 in floating point).
  const value = withExponent(split.number, exponent);

  if (!Number.isFinite(value)) {
    return { status: "error", message: "That number is too large." };
  }
  if (value < 0 && !options.allowNegative) {
    return { status: "error", message: "Negative values aren't allowed here." };
  }
  return { status: "ok", value };
}

/** Shortcut when you only need the number: returns null for empty or invalid input. */
export function parseEngValue(input: string, options?: ParseOptions): number | null {
  const result = parseEng(input, options);
  return result.status === "ok" ? result.value : null;
}

function splitNumberAndPrefix(s: string): { number: string; prefix: string } | null {
  // RKM code used on resistors and schematics: "4k7" = 4.7k, "2R2" = 2.2, "R47" = 0.47.
  const rkm = s.match(/^(\d*)([pnumkKMGR])(\d+)$/);
  if (rkm && (rkm[1] !== "" || rkm[2] === "R")) {
    const [, whole, letter, fraction] = rkm;
    return { number: `${whole || "0"}.${fraction}`, prefix: letter === "R" ? "" : letter };
  }

  // Normal form: optional sign, digits with optional decimal point, optional e-exponent,
  // then whatever is left over is the prefix ("4.7k", ".5m", "1e-6", "-3.3").
  const normal = s.match(/^([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)(.*)$/);
  if (!normal) return null;

  const prefix = normal[2];
  // Leftover text that isn't letters (e.g. "4.7.3") is a typo, not a bad prefix.
  if (prefix !== "" && !/^[a-zA-Z]+$/.test(prefix)) return null;
  return { number: normal[1], prefix };
}

function prefixExponent(prefix: string): number | undefined {
  if (prefix.toLowerCase() === "meg") return 6;
  return PREFIX_EXPONENT[prefix];
}

function withExponent(numberText: string, extraExponent: number): number {
  const [mantissa, exp = "0"] = numberText.toLowerCase().split("e");
  return Number(`${mantissa}e${Number(exp) + extraExponent}`);
}

/* ------------------------------------------------------------------------- */

/** Prefixes we display, from small to large. */
const DISPLAY_PREFIXES: { exponent: number; symbol: string }[] = [
  { exponent: -12, symbol: "p" },
  { exponent: -9, symbol: "n" },
  { exponent: -6, symbol: "µ" },
  { exponent: -3, symbol: "m" },
  { exponent: 0, symbol: "" },
  { exponent: 3, symbol: "k" },
  { exponent: 6, symbol: "M" },
  { exponent: 9, symbol: "G" },
  { exponent: 12, symbol: "T" },
];

export type FormatOptions = {
  /** Significant figures. 4 is enough for component values and avoids fake precision. */
  digits?: number;
};

/**
 * Write a number the way an engineer would.
 *
 *   formatEng(4700, "Ω")     → "4.7 kΩ"
 *   formatEng(0.000022, "F") → "22 µF"
 *   formatEng(0.5, "W")      → "500 mW"
 */
export function formatEng(value: number, unit: Unit = "", options: FormatOptions = {}): string {
  const digits = options.digits ?? 4;

  if (Number.isNaN(value)) return "—";
  if (!Number.isFinite(value)) return `${value < 0 ? "-" : ""}∞ ${unit}`.trim();
  if (value === 0) return `0 ${unit}`.trim();

  // Pick the power of 1000 that puts the number between 1 and 999.
  let exponent = Math.floor(Math.log10(Math.abs(value)) / 3) * 3;
  let mantissa = round(value / 10 ** exponent, digits);

  // Rounding can push 999.99 up to 1000; move to the next prefix.
  if (Math.abs(mantissa) >= 1000) {
    exponent += 3;
    mantissa = round(value / 10 ** exponent, digits);
  }

  const prefix = DISPLAY_PREFIXES.find((p) => p.exponent === exponent);
  if (!prefix) {
    // Outside p..T: fall back to scientific notation, e.g. "1.5e-15 F".
    return `${Number(value.toPrecision(digits)).toExponential()} ${unit}`.trim();
  }
  return `${mantissa} ${prefix.symbol}${unit}`.trim();
}

/** Round to N significant figures and drop trailing zeros (4.700 → 4.7). */
function round(n: number, digits: number): number {
  return Number(n.toPrecision(digits));
}

/**
 * Short form that can be typed back into an input: 0.02273 → "22.73m".
 * Used when a calculated value is shown inside an input box.
 */
export function formatEngInput(value: number): string {
  return formatEng(value, "").replace(" ", "");
}
