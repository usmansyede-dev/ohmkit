/**
 * RC circuit: a resistor charging a capacitor from a DC supply.
 *
 *   τ = R · C                         (time constant, seconds)
 *   Vc(t) = Vs · (1 − e^(−t/τ))       (capacitor voltage while charging)
 *   fc = 1 / (2π · R · C)             (−3 dB point if used as a filter)
 */

export function timeConstant(r: number, c: number): number {
  return r * c;
}

export function cutoffFrequency(r: number, c: number): number {
  return 1 / (2 * Math.PI * r * c);
}

/** Fraction of the supply voltage reached after `multiples` time constants. */
export function chargeFraction(multiples: number): number {
  return 1 - Math.exp(-multiples);
}

export type TauStep = {
  multiple: number; // 1..5
  time: number; // seconds
  percent: number; // 63.2, 86.5, ...
  voltage: number;
};

/** The classic 1τ–5τ table: 63%, 86%, 95%, 98%, 99%. */
export function tauTable(r: number, c: number, vs: number): TauStep[] {
  const tau = timeConstant(r, c);
  return [1, 2, 3, 4, 5].map((n) => ({
    multiple: n,
    time: n * tau,
    percent: chargeFraction(n) * 100,
    voltage: vs * chargeFraction(n),
  }));
}

/** Points for the charging chart, from 0 to `untilTau` time constants. */
export function chargingCurve(vs: number, untilTau = 5, steps = 100) {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = (i / steps) * untilTau; // in units of τ
    return { t, v: vs * chargeFraction(t), percent: chargeFraction(t) * 100 };
  });
}
