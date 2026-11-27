/**
 * Standard resistor values (IEC 60063). Resistors are only sold in these
 * values, repeated in every decade: 4.7 Ω, 47 Ω, 470 Ω, 4.7 kΩ ...
 * E12 = 10% tolerance parts, E24 = 5% parts.
 */
export const E12 = [1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];

export const E24 = [
  1.0, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2.0, 2.2, 2.4, 2.7, 3.0, 3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6,
  6.2, 6.8, 7.5, 8.2, 9.1,
];

export type ESeriesName = "E12" | "E24";
export const E_SERIES: Record<ESeriesName, number[]> = { E12, E24 };

/**
 * Find a standard value close to `value`.
 *   mode "nearest": closest value (compared as a ratio, so 1.05k is nearer 1k than 1.1k)
 *   mode "up":      the next value at or above, e.g. for an LED resistor, where
 *                   rounding down would push too much current through the LED.
 */
export function nearestStandard(
  value: number,
  series: ESeriesName,
  mode: "nearest" | "up" = "nearest",
): number {
  if (!(value > 0) || !Number.isFinite(value)) return NaN;

  const decade = 10 ** Math.floor(Math.log10(value));
  // Candidates: this decade's values plus the first value of the next decade.
  const candidates = [...E_SERIES[series].map((v) => v * decade), 10 * decade].map(clean);
  const target = clean(value);

  if (mode === "up") {
    return candidates.find((c) => c >= target) ?? candidates[candidates.length - 1];
  }
  return candidates.reduce((best, c) =>
    Math.abs(Math.log(c / value)) < Math.abs(Math.log(best / value)) ? c : best,
  );
}

/** Remove floating-point noise: 4.7 * 100 = 470.00000000000006 → 470. */
function clean(n: number): number {
  return Number(n.toPrecision(10));
}
