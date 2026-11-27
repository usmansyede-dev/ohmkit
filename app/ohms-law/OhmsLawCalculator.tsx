"use client";

import { useState } from "react";
import { CalculatorLayout } from "@/components/CalculatorLayout";
import { OhmsLawDiagram } from "@/components/diagrams/OhmsLawDiagram";
import { FormulaBox } from "@/components/FormulaBox";
import { ResultCard } from "@/components/ResultCard";
import { ValueInput } from "@/components/ValueInput";
import { useUrlState } from "@/hooks/useUrlState";
import { solveOhmsLaw, type OhmsQuantity, type OhmsValues } from "@/lib/calc/ohmsLaw";
import { formatEng, formatEngInput, parseEngValue, type Unit } from "@/lib/units/engineering";

const FIELDS: { key: OhmsQuantity; label: string; unit: Unit; placeholder: string }[] = [
  { key: "V", label: "Voltage (V)", unit: "V", placeholder: "5" },
  { key: "I", label: "Current (I)", unit: "A", placeholder: "20m" },
  { key: "R", label: "Resistance (R)", unit: "Ω", placeholder: "220" },
  { key: "P", label: "Power (P)", unit: "W", placeholder: "250m" },
];
const UNIT: Record<OhmsQuantity, Unit> = { V: "V", I: "A", R: "Ω", P: "W" };

// Only typed values are stored (and put in the URL); the other two are calculated.
const DEFAULTS = { V: "5", I: "", R: "220", P: "" };

export function OhmsLawCalculator() {
  const [state, update, reset] = useUrlState(DEFAULTS);
  // Which fields the user edited, oldest first. Used to decide which input to
  // drop when they start typing in a third field.
  const [editOrder, setEditOrder] = useState<OhmsQuantity[]>([]);

  const given = FIELDS.map((f) => f.key).filter((k) => state[k].trim() !== "");
  const parsed: Partial<OhmsValues> = {};
  for (const key of given) {
    const value = parseEngValue(state[key], { unit: UNIT[key] });
    if (value !== null) parsed[key] = value;
  }

  const allParsed = Object.keys(parsed).length === given.length;
  const result = given.length === 2 && allParsed ? solveOhmsLaw(parsed) : null;
  const values = result?.ok ? result.values : null;

  function handleChange(key: OhmsQuantity, raw: string) {
    const patch: Partial<typeof DEFAULTS> = { [key]: raw };
    const isNewInput = !given.includes(key) && raw.trim() !== "";
    if (isNewInput && given.length >= 2) {
      // Typing in a calculated box turns it into an input; forget the oldest input.
      const oldest = [...given].sort((a, b) => editOrder.indexOf(a) - editOrder.indexOf(b))[0];
      patch[oldest] = "";
    }
    update(patch);
    setEditOrder((order) => [...order.filter((k) => k !== key), key]);
  }

  let error: string | null = null;
  if (given.length < 2) error = "Enter any two values. The other two are calculated.";
  else if (given.length > 2) error = "Enter only two values. Clear one of the boxes.";
  else if (!allParsed) error = "Fix the highlighted value to see the result.";
  else if (result && !result.ok) error = result.error;

  const fmt = (k: OhmsQuantity) => (values ? formatEng(values[k], UNIT[k]) : "");

  return (
    <CalculatorLayout
      href="/ohms-law"
      title="Ohm's law"
      description="Enter any two of voltage, current, resistance and power. The other two are calculated."
      onReset={() => {
        reset();
        setEditOrder([]);
      }}
      resultText={values ? `V = ${fmt("V")}, I = ${fmt("I")}, R = ${fmt("R")}, P = ${fmt("P")}` : null}
      inputs={FIELDS.map((field) => {
        const isGiven = given.includes(field.key);
        return (
          <ValueInput
            key={field.key}
            label={field.label}
            unit={field.unit}
            placeholder={field.placeholder}
            value={isGiven ? state[field.key] : values ? formatEngInput(values[field.key]) : ""}
            computed={!isGiven && values !== null}
            onChange={(raw) => handleChange(field.key, raw)}
          />
        );
      })}
    >
      <OhmsLawDiagram
        v={values ? fmt("V") : "?"}
        i={values ? fmt("I") : "?"}
        r={values ? fmt("R") : "?"}
        p={values ? fmt("P") : "?"}
      />
      <ResultCard
        error={error}
        rows={FIELDS.map((f) => ({
          label: f.label,
          value: fmt(f.key),
          note: given.includes(f.key) ? "input" : "calculated",
        }))}
      />
      <FormulaBox
        formulas={result?.ok ? result.formulas : ["V = I · R", "P = V · I"]}
        worked={result?.ok && values ? result.formulas.map((f) => substitute(f, values, given)) : []}
        note="Every formula here is V = I·R or P = V·I rearranged."
      />
    </CalculatorLayout>
  );
}

/** "I = V / R" → "I = 5 V / 220 Ω = 22.73 mA" */
function substitute(formula: string, values: OhmsValues, given: OhmsQuantity[]): string {
  const [left, right] = formula.split(" = ");
  const key = left.trim() as OhmsQuantity;
  const filled = right.replace(/([VIRP])(²?)/g, (_, k: OhmsQuantity, squared: string) => {
    if (!given.includes(k)) return k + squared;
    const text = formatEng(values[k], UNIT[k]);
    return squared ? `(${text})²` : text;
  });
  return `${key} = ${filled} = ${formatEng(values[key], UNIT[key])}`;
}
