/**
 * Current-limiting resistor for an LED.
 *
 * The LED drops roughly a fixed voltage (Vf). The resistor takes the rest,
 * and Ohm's law on the resistor alone gives:
 *
 *   R = (Vs − Vf) / If
 */
import { nearestStandard } from "./eSeries";

export type LedPreset = { id: string; label: string; vf: number; color: string };

/** Typical forward voltages. Real parts vary, so check the datasheet. */
export const LED_PRESETS: LedPreset[] = [
  { id: "red", label: "Red", vf: 2.0, color: "#e0362c" },
  { id: "yellow", label: "Yellow", vf: 2.1, color: "#f2c21b" },
  { id: "green", label: "Green", vf: 2.2, color: "#2fa84f" },
  { id: "blue", label: "Blue", vf: 3.2, color: "#2f6bd8" },
  { id: "white", label: "White", vf: 3.2, color: "#f1efe6" },
];

/** Resistor power ratings you can buy, in watts. */
export const POWER_RATINGS = [0.125, 0.25, 0.5, 1, 2, 3, 5];

export function powerRatingLabel(watts: number): string {
  const fractions: Record<number, string> = { 0.125: "1/8 W", 0.25: "1/4 W", 0.5: "1/2 W" };
  return fractions[watts] ?? `${watts} W`;
}

/**
 * Smallest standard rating that is at least twice the actual dissipation.
 * Running a resistor at half its rating keeps it cool and is the usual rule of thumb.
 */
export function recommendedRating(watts: number, safetyFactor = 2): number | null {
  return POWER_RATINGS.find((r) => r >= watts * safetyFactor) ?? null;
}

export type LedSide = {
  ohms: number;
  current: number;
  power: number;
  rating: number | null;
};

export type LedResult = {
  /** The exact calculated resistance. */
  exact: LedSide;
  /** Next standard value up (never round down: that would increase the current). */
  e12: LedSide;
  e24: LedSide;
  /** Power used by the LED itself. */
  ledPower: number;
};

export type LedOutcome = { ok: true; result: LedResult } | { ok: false; error: string };

export function ledResistor(vs: number, vf: number, current: number): LedOutcome {
  if (!(current > 0)) return { ok: false, error: "LED current must be greater than zero." };
  if (!(vf > 0)) return { ok: false, error: "Forward voltage must be greater than zero." };
  if (!(vs > vf)) {
    return { ok: false, error: "Supply voltage must be higher than the LED forward voltage." };
  }

  const drop = vs - vf;
  const side = (ohms: number): LedSide => {
    const i = drop / ohms;
    const power = i * i * ohms;
    return { ohms, current: i, power, rating: recommendedRating(power) };
  };

  const exact = drop / current;
  return {
    ok: true,
    result: {
      exact: side(exact),
      e12: side(nearestStandard(exact, "E12", "up")),
      e24: side(nearestStandard(exact, "E24", "up")),
      ledPower: vf * current,
    },
  };
}
