/**
 * Prefix conversion and decibels.
 *
 *   Voltage / current ratio:  dB = 20 · log10(ratio)
 *   Power ratio:              dB = 10 · log10(ratio)
 *
 * The factor is 20 for voltage because power ∝ V², and log(V²) = 2·log(V).
 */

export const PREFIX_STEPS = [
  { symbol: "p", name: "pico", exponent: -12 },
  { symbol: "n", name: "nano", exponent: -9 },
  { symbol: "µ", name: "micro", exponent: -6 },
  { symbol: "m", name: "milli", exponent: -3 },
  { symbol: "", name: "(base)", exponent: 0 },
  { symbol: "k", name: "kilo", exponent: 3 },
  { symbol: "M", name: "mega", exponent: 6 },
  { symbol: "G", name: "giga", exponent: 9 },
] as const;

/** Express a base-unit value in a given prefix: 4700 Ω in k → 4.7 */
export function inPrefix(value: number, exponent: number): number {
  return Number((value / 10 ** exponent).toPrecision(12));
}

/** Print a plain number without scientific notation where reasonable. */
export function plainNumber(n: number, significant = 6): string {
  if (n === 0) return "0";
  const abs = Math.abs(n);
  if (abs >= 1e15 || abs < 1e-6) return Number(n.toPrecision(significant)).toExponential();
  return Number(n.toPrecision(significant)).toLocaleString("en-US", { maximumFractionDigits: 12 });
}

export type RatioKind = "voltage" | "power";

const FACTOR: Record<RatioKind, number> = { voltage: 20, power: 10 };

export function ratioToDb(ratio: number, kind: RatioKind): number {
  return FACTOR[kind] * Math.log10(ratio);
}

export function dbToRatio(db: number, kind: RatioKind): number {
  return 10 ** (db / FACTOR[kind]);
}
