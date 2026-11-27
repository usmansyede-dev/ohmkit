/**
 * Resistors in series and in parallel.
 *
 *   Series:    Rt = R1 + R2 + ... + Rn        (same current through each)
 *   Parallel:  1/Rt = 1/R1 + 1/R2 + ... + 1/Rn  (same voltage across each)
 */

export type Connection = "series" | "parallel";

export type CombineOutcome = { ok: true; total: number } | { ok: false; error: string };

export function combineResistors(values: number[], connection: Connection): CombineOutcome {
  if (values.length === 0) return { ok: false, error: "Add at least one resistor." };
  if (values.some((r) => !(r > 0) || !Number.isFinite(r))) {
    return { ok: false, error: "Every resistor must be greater than zero." };
  }
  const total =
    connection === "series"
      ? values.reduce((sum, r) => sum + r, 0)
      : 1 / values.reduce((sum, r) => sum + 1 / r, 0);
  return { ok: true, total };
}

/**
 * How the total current splits (parallel) or the total voltage splits (series),
 * as a fraction of the whole for each resistor. Handy for the diagram labels.
 */
export function shareOfTotal(values: number[], connection: Connection): number[] {
  const outcome = combineResistors(values, connection);
  if (!outcome.ok) return values.map(() => NaN);
  return values.map((r) => (connection === "series" ? r / outcome.total : outcome.total / r));
}
