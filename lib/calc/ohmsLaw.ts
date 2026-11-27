/**
 * Ohm's law + power law. Give any two of V, I, R, P and get all four.
 *
 *   V = I·R      P = V·I
 * Every other formula below is one of those two rearranged.
 */

export type OhmsQuantity = "V" | "I" | "R" | "P";
export type OhmsValues = Record<OhmsQuantity, number>;

export type OhmsLawResult =
  | { ok: true; values: OhmsValues; formulas: string[] }
  | { ok: false; error: string };

export function solveOhmsLaw(given: Partial<OhmsValues>): OhmsLawResult {
  const keys = (Object.keys(given) as OhmsQuantity[]).filter((k) => given[k] !== undefined);
  if (keys.length !== 2) {
    return { ok: false, error: "Enter exactly two values." };
  }
  if (keys.some((k) => !((given[k] as number) > 0))) {
    return { ok: false, error: "Values must be greater than zero." };
  }

  const { V, I, R, P } = given as OhmsValues;
  const has = (a: OhmsQuantity, b: OhmsQuantity) => keys.includes(a) && keys.includes(b);

  if (has("V", "I")) return done({ V, I, R: V / I, P: V * I }, ["R = V / I", "P = V · I"]);
  if (has("V", "R")) return done({ V, R, I: V / R, P: (V * V) / R }, ["I = V / R", "P = V² / R"]);
  if (has("V", "P")) return done({ V, P, I: P / V, R: (V * V) / P }, ["I = P / V", "R = V² / P"]);
  if (has("I", "R")) return done({ I, R, V: I * R, P: I * I * R }, ["V = I · R", "P = I² · R"]);
  if (has("I", "P")) return done({ I, P, V: P / I, R: P / (I * I) }, ["V = P / I", "R = P / I²"]);
  // Only R and P are left.
  return done({ R, P, V: Math.sqrt(P * R), I: Math.sqrt(P / R) }, ["V = √(P · R)", "I = √(P / R)"]);
}

function done(values: OhmsValues, formulas: string[]): OhmsLawResult {
  return { ok: true, values, formulas };
}
