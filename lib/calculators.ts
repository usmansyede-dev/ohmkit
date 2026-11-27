/**
 * The list of calculators. The home page grid, the search box and (later) the
 * "recently used" list all read from this one array, so adding a calculator
 * means adding one entry here.
 */
export type CalculatorInfo = {
  /** URL path, also used as a stable id (e.g. for localStorage). */
  href: `/${string}`;
  name: string;
  description: string;
  /** The key formula, shown on the card in monospace. */
  formula: string;
  /** Extra words people might search for that aren't in the name. */
  keywords: string[];
};

export const CALCULATORS: CalculatorInfo[] = [
  {
    href: "/ohms-law",
    name: "Ohm's law",
    description: "Enter any two of V, I, R and P to get the other two.",
    formula: "V = I·R,  P = V·I",
    keywords: ["voltage", "current", "resistance", "power", "watt"],
  },
  {
    href: "/resistor-color-code",
    name: "Resistor colour code",
    description: "4, 5 and 6 band resistors, from bands to value and back.",
    formula: "AB × 10ᶜ ± tol",
    keywords: ["color", "bands", "tolerance", "tempco", "ppm"],
  },
  {
    href: "/voltage-divider",
    name: "Voltage divider",
    description: "Find Vout from Vin, R1 and R2, or solve for R2.",
    formula: "Vout = Vin·R2 / (R1+R2)",
    keywords: ["divider", "potential", "bias", "resistor"],
  },
  {
    href: "/led-resistor",
    name: "LED resistor",
    description: "Current-limiting resistor, nearest E12/E24 value and power rating.",
    formula: "R = (Vs − Vf) / If",
    keywords: ["led", "diode", "current limiting", "e12", "e24", "forward voltage"],
  },
  {
    href: "/series-parallel",
    name: "Series & parallel",
    description: "Combine any number of resistors in series or parallel.",
    formula: "1/Rt = Σ 1/Rn",
    keywords: ["resistors", "network", "equivalent", "total"],
  },
  {
    href: "/rc-time-constant",
    name: "RC time constant",
    description: "τ from R and C, with the charging curve from 1τ to 5τ.",
    formula: "τ = R·C",
    keywords: ["capacitor", "charging", "tau", "rc", "filter", "exponential"],
  },
  {
    href: "/555-timer",
    name: "555 timer (astable)",
    description: "Frequency, duty cycle, high and low time from R1, R2 and C.",
    formula: "f = 1.44 / ((R1+2R2)·C)",
    keywords: ["ne555", "oscillator", "astable", "frequency", "duty cycle", "square wave"],
  },
  {
    href: "/unit-converter",
    name: "Unit converter",
    description: "Engineering prefixes for Ω, F, V and A, plus dB to ratio.",
    formula: "dB = 20·log10(V2/V1)",
    keywords: ["prefix", "decibel", "db", "ratio", "pico", "nano", "micro", "milli", "kilo", "mega"],
  },
  {
    href: "/formulas",
    name: "Formula reference",
    description: "Every formula used in Ohmkit, grouped by topic.",
    formula: "V, I, R, P, τ, f, dB",
    keywords: ["reference", "cheat sheet", "equations"],
  },
];

/**
 * Filter calculators by a search query. Every word in the query must appear
 * somewhere in the name, description, formula or keywords.
 *   "led"          → LED resistor
 *   "timer freq"   → 555 timer
 */
export function filterCalculators(list: CalculatorInfo[], query: string): CalculatorInfo[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return list;

  return list.filter((calc) => {
    const haystack = [calc.name, calc.description, calc.formula, ...calc.keywords]
      .join(" ")
      .toLowerCase();
    return words.every((word) => haystack.includes(word));
  });
}
