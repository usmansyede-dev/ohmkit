/**
 * Data for the formula reference page. Kept as plain data (not JSX) so the
 * page just loops over it, and adding a formula doesn't touch any layout.
 */
export type Formula = {
  name: string;
  expression: string;
  /** What each symbol means. */
  where?: string;
};

export type FormulaGroup = {
  topic: string;
  /** Calculator that uses these formulas. */
  href?: string;
  formulas: Formula[];
};

export const FORMULA_GROUPS: FormulaGroup[] = [
  {
    topic: "Ohm's law and power",
    href: "/ohms-law",
    formulas: [
      { name: "Ohm's law", expression: "V = I · R", where: "V volts, I amps, R ohms" },
      { name: "Current", expression: "I = V / R" },
      { name: "Resistance", expression: "R = V / I" },
      { name: "Power", expression: "P = V · I = I² · R = V² / R", where: "P watts" },
    ],
  },
  {
    topic: "Resistor networks",
    href: "/series-parallel",
    formulas: [
      { name: "Series", expression: "Rt = R1 + R2 + … + Rn" },
      { name: "Parallel", expression: "1/Rt = 1/R1 + 1/R2 + … + 1/Rn" },
      { name: "Two in parallel", expression: "Rt = R1 · R2 / (R1 + R2)", where: "product over sum" },
    ],
  },
  {
    topic: "Resistor colour code",
    href: "/resistor-color-code",
    formulas: [
      { name: "4-band value", expression: "R = (d1 d2) × multiplier", where: "d = digit band" },
      { name: "5/6-band value", expression: "R = (d1 d2 d3) × multiplier" },
      { name: "Tolerance range", expression: "R · (1 ± tol/100)" },
    ],
  },
  {
    topic: "Voltage divider",
    href: "/voltage-divider",
    formulas: [
      { name: "Output voltage", expression: "Vout = Vin · R2 / (R1 + R2)", where: "no load on Vout" },
      { name: "Solve for R2", expression: "R2 = Vout · R1 / (Vin − Vout)" },
      { name: "Divider current", expression: "I = Vin / (R1 + R2)" },
    ],
  },
  {
    topic: "LED resistor",
    href: "/led-resistor",
    formulas: [
      { name: "Series resistor", expression: "R = (Vs − Vf) / If", where: "Vf forward voltage, If LED current" },
      { name: "Resistor power", expression: "P = If² · R" },
      { name: "Power rating", expression: "rating ≥ 2 · P", where: "rule of thumb" },
    ],
  },
  {
    topic: "RC circuits",
    href: "/rc-time-constant",
    formulas: [
      { name: "Time constant", expression: "τ = R · C", where: "τ seconds" },
      { name: "Charging", expression: "Vc(t) = Vs · (1 − e^(−t/τ))" },
      { name: "Discharging", expression: "Vc(t) = V0 · e^(−t/τ)" },
      { name: "Cutoff frequency", expression: "fc = 1 / (2π · R · C)" },
    ],
  },
  {
    topic: "555 timer (astable)",
    href: "/555-timer",
    formulas: [
      { name: "High time", expression: "t_high = 0.693 · (R1 + R2) · C" },
      { name: "Low time", expression: "t_low = 0.693 · R2 · C" },
      { name: "Frequency", expression: "f = 1.44 / ((R1 + 2·R2) · C)" },
      { name: "Duty cycle", expression: "D = (R1 + R2) / (R1 + 2·R2)" },
    ],
  },
  {
    topic: "Decibels",
    href: "/unit-converter",
    formulas: [
      { name: "Voltage / current", expression: "dB = 20 · log10(V2 / V1)" },
      { name: "Power", expression: "dB = 10 · log10(P2 / P1)" },
      { name: "Back to a ratio", expression: "ratio = 10^(dB / 20)  or  10^(dB / 10)" },
    ],
  },
];
