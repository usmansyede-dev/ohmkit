/**
 * Unloaded voltage divider: two resistors in series, output taken across R2.
 *
 *   Vout = Vin · R2 / (R1 + R2)
 *   R2   = Vout · R1 / (Vin − Vout)      (rearranged to solve for R2)
 */

export type DividerResult = {
  vin: number;
  vout: number;
  r1: number;
  r2: number;
  /** Current through both resistors (same current, they're in series). */
  current: number;
  p1: number;
  p2: number;
  ratio: number;
};

export type DividerOutcome = { ok: true; result: DividerResult } | { ok: false; error: string };

export function dividerVout(vin: number, r1: number, r2: number): DividerOutcome {
  if (!(r1 > 0) || !(r2 > 0)) return { ok: false, error: "R1 and R2 must be greater than zero." };
  if (!(vin > 0)) return { ok: false, error: "Vin must be greater than zero." };
  return { ok: true, result: build(vin, r1, r2) };
}

export function dividerSolveR2(vin: number, vout: number, r1: number): DividerOutcome {
  if (!(vin > 0)) return { ok: false, error: "Vin must be greater than zero." };
  if (!(r1 > 0)) return { ok: false, error: "R1 must be greater than zero." };
  if (!(vout > 0) || vout >= vin) {
    return { ok: false, error: "Vout must be between 0 and Vin. A divider can only step down." };
  }
  const r2 = (vout * r1) / (vin - vout);
  return { ok: true, result: build(vin, r1, r2) };
}

function build(vin: number, r1: number, r2: number): DividerResult {
  const current = vin / (r1 + r2);
  return {
    vin,
    r1,
    r2,
    vout: (vin * r2) / (r1 + r2),
    current,
    p1: current * current * r1,
    p2: current * current * r2,
    ratio: r2 / (r1 + r2),
  };
}
