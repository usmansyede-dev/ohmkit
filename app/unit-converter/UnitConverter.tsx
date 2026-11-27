"use client";

import { CalculatorLayout } from "@/components/CalculatorLayout";
import { FormulaBox } from "@/components/FormulaBox";
import { Panel } from "@/components/Panel";
import { ResultCard } from "@/components/ResultCard";
import { Segmented } from "@/components/Segmented";
import { ValueInput } from "@/components/ValueInput";
import { useUrlState } from "@/hooks/useUrlState";
import { dbToRatio, inPrefix, plainNumber, PREFIX_STEPS, ratioToDb, type RatioKind } from "@/lib/calc/unitConverter";
import { formatEng, formatEngInput, parseEngValue } from "@/lib/units/engineering";

type QuantityUnit = "Ω" | "F" | "V" | "A";
const UNIT_NAMES: Record<QuantityUnit, string> = { "Ω": "ohms", F: "farads", V: "volts", A: "amps" };

// `from` remembers which dB box was typed in last; the other one is calculated.
const DEFAULTS = { v: "4.7k", u: "Ω", kind: "voltage", db: "20", ratio: "", from: "db" };

export function UnitConverter() {
  const [state, update, reset] = useUrlState(DEFAULTS);
  const unit: QuantityUnit = (["Ω", "F", "V", "A"] as const).find((u) => u === state.u) ?? "Ω";
  const kind: RatioKind = state.kind === "power" ? "power" : "voltage";
  const fromDb = state.from !== "ratio";

  const value = parseEngValue(state.v, { unit, allowNegative: true });

  const db = fromDb ? parseEngValue(state.db, { unit: "dB", allowNegative: true }) : null;
  const ratio = fromDb ? null : parseEngValue(state.ratio);
  const dbResult = fromDb ? (db !== null ? dbToRatio(db, kind) : null) : ratio !== null && ratio > 0 ? ratioToDb(ratio, kind) : null;
  const ratioValue = fromDb ? dbResult : ratio;
  const dbValue = fromDb ? db : dbResult;

  const bestPrefix = value !== null && value !== 0 ? formatEng(value, unit).split(" ")[1]?.replace(unit, "") ?? "" : "";

  return (
    <CalculatorLayout
      href="/unit-converter"
      title="Unit converter"
      description="Engineering prefixes for ohms, farads, volts and amps, and decibels to ratios and back."
      onReset={reset}
      resultText={
        value !== null
          ? `${formatEng(value, unit)} = ${PREFIX_STEPS.map((p) => `${plainNumber(inPrefix(value, p.exponent))} ${p.symbol}${unit}`).join(" = ")}`
          : null
      }
      inputs={
        <>
          <Segmented<QuantityUnit>
            label="Quantity"
            value={unit}
            onChange={(u) => update({ u })}
            options={(Object.keys(UNIT_NAMES) as QuantityUnit[]).map((u) => ({ value: u, label: `${u}  ${UNIT_NAMES[u]}` }))}
          />
          <ValueInput label="Value" unit={unit} value={state.v} onChange={(v) => update({ v })} placeholder="4.7k" allowNegative />

          <div className="!mt-6 border-t border-border pt-5">
            <Segmented<RatioKind>
              label="Decibels for a"
              value={kind}
              onChange={(k) => update({ kind: k })}
              options={[
                { value: "voltage", label: "Voltage / current ratio" },
                { value: "power", label: "Power ratio" },
              ]}
            />
            <ValueInput
              label="Decibels"
              unit="dB"
              allowNegative
              value={fromDb ? state.db : dbValue !== null ? formatEngInput(dbValue) : ""}
              computed={!fromDb && dbValue !== null}
              onChange={(v) => update({ db: v, from: "db" })}
              placeholder="20"
            />
            <ValueInput
              label="Ratio (out / in)"
              value={fromDb ? (ratioValue !== null ? formatEngInput(ratioValue) : "") : state.ratio}
              computed={fromDb && ratioValue !== null}
              onChange={(v) => update({ ratio: v, from: "ratio" })}
              placeholder="10"
              error={!fromDb && ratio === 0 ? "A ratio of 0 is −∞ dB." : null}
            />
          </div>
        </>
      }
    >
      <Panel title={`${unit} in every prefix`}>
        {value === null ? (
          <p className="text-sm text-muted">Type a value to convert it.</p>
        ) : (
          <div className="-mx-1 overflow-x-auto">
            <table className="w-full text-sm">
              <tbody className="font-mono">
                {PREFIX_STEPS.map((p) => {
                  const best = p.symbol === bestPrefix;
                  return (
                    <tr key={p.name} className={`border-t border-border first:border-t-0 ${best ? "text-accent" : ""}`}>
                      <td className="w-20 px-1 py-2 font-sans text-muted">{p.name}</td>
                      <td className="px-1 py-2 text-right break-all">{plainNumber(inPrefix(value, p.exponent), 9)}</td>
                      <td className="w-14 px-1 py-2 pl-2">
                        {p.symbol}
                        {unit}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
      <ResultCard
        title="Decibels"
        error={dbValue === null || ratioValue === null ? "Enter a dB value or a positive ratio." : null}
        primary={
          dbValue !== null && ratioValue !== null
            ? { label: `${kind === "voltage" ? "Voltage" : "Power"} ratio`, value: `${formatEng(dbValue, "dB")} = ×${plainNumber(ratioValue, 4)}` }
            : undefined
        }
        rows={
          dbValue !== null
            ? [
                { label: "Same dB as voltage ratio", value: `×${plainNumber(dbToRatio(dbValue, "voltage"), 4)}` },
                { label: "Same dB as power ratio", value: `×${plainNumber(dbToRatio(dbValue, "power"), 4)}` },
              ]
            : []
        }
      />
      <FormulaBox
        formulas={["Voltage, current:  dB = 20 · log10(V2 / V1)", "Power:  dB = 10 · log10(P2 / P1)"]}
        note="Power goes with V², and log(V²) = 2·log(V). That's why voltage uses 20 and power uses 10. −3 dB is half power."
      />
    </CalculatorLayout>
  );
}
