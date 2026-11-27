/**
 * 555 timer in astable (free-running) mode.
 *
 * The capacitor charges through R1 + R2 and discharges through R2 only,
 * swinging between 1/3 and 2/3 of Vcc. Charging from 1/3 to 2/3 takes
 * ln(2)·RC, which is where the familiar 0.693 comes from.
 *
 *   t_high = 0.693 · (R1 + R2) · C
 *   t_low  = 0.693 · R2 · C
 *   f      = 1 / (t_high + t_low) ≈ 1.44 / ((R1 + 2·R2) · C)
 *   duty   = t_high / (t_high + t_low)
 */

export type AstableResult = {
  tHigh: number;
  tLow: number;
  period: number;
  frequency: number;
  /** Percent of the period the output is high. Always > 50% in this basic circuit. */
  duty: number;
};

export type AstableOutcome = { ok: true; result: AstableResult } | { ok: false; error: string };

export function astable555(r1: number, r2: number, c: number): AstableOutcome {
  if (!(r1 > 0) || !(r2 > 0)) return { ok: false, error: "R1 and R2 must be greater than zero." };
  if (!(c > 0)) return { ok: false, error: "C must be greater than zero." };

  const tHigh = Math.LN2 * (r1 + r2) * c;
  const tLow = Math.LN2 * r2 * c;
  const period = tHigh + tLow;
  return {
    ok: true,
    result: { tHigh, tLow, period, frequency: 1 / period, duty: (tHigh / period) * 100 },
  };
}

/**
 * Points for the waveform chart: the output square wave and the capacitor
 * voltage (in units of Vcc) over a few periods.
 */
export function astableWaveform(r1: number, r2: number, c: number, periods = 3, stepsPerPhase = 30) {
  const outcome = astable555(r1, r2, c);
  if (!outcome.ok) return [];
  const { tHigh, tLow, period } = outcome.result;
  const tauCharge = (r1 + r2) * c;
  const tauDischarge = r2 * c;

  const points: { t: number; out: number; cap: number }[] = [];
  for (let p = 0; p < periods; p++) {
    const start = p * period;
    // Charging: from 1/3 towards Vcc, output high.
    for (let i = 0; i <= stepsPerPhase; i++) {
      const t = (i / stepsPerPhase) * tHigh;
      points.push({ t: start + t, out: 1, cap: 1 - (2 / 3) * Math.exp(-t / tauCharge) });
    }
    // Discharging: from 2/3 towards 0, output low.
    for (let i = 0; i <= stepsPerPhase; i++) {
      const t = (i / stepsPerPhase) * tLow;
      points.push({ t: start + tHigh + t, out: 0, cap: (2 / 3) * Math.exp(-t / tauDischarge) });
    }
  }
  return points;
}
