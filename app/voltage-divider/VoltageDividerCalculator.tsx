"use client";

import { CalculatorLayout } from "@/components/CalculatorLayout";
import { VoltageDividerDiagram } from "@/components/diagrams/VoltageDividerDiagram";
import { FormulaBox } from "@/components/FormulaBox";
import { ResultCard } from "@/components/ResultCard";
import { Segmented } from "@/components/Segmented";
import { ValueInput } from "@/components/ValueInput";
import { useUrlState } from "@/hooks/useUrlState";
import { nearestStandard } from "@/lib/calc/eSeries";
import { dividerSolveR2, dividerVout } from "@/lib/calc/voltageDivider";
import { formatEng, parseEngValue } from "@/lib/units/engineering";

type Mode = "vout" | "r2";

const DEFAULTS = { mode: "vout", vin: "12", r1: "10k", r2: "4.7k", vout: "3.3" };

export function VoltageDividerCalculator() {
  const [state, update, reset] = useUrlState(DEFAULTS);
  const mode: Mode = state.mode === "r2" ? "r2" : "vout";

  const vin = parseEngValue(state.vin, { unit: "V" });
  const r1 = parseEngValue(state.r1, { unit: "Ω" });
  const r2 = parseEngValue(state.r2, { unit: "Ω" });
  const vout = parseEngValue(state.vout, { unit: "V" });

  const outcome =
    mode === "vout"
      ? vin !== null && r1 !== null && r2 !== null
        ? dividerVout(vin, r1, r2)
        : null
      : vin !== null && r1 !== null && vout !== null
        ? dividerSolveR2(vin, vout, r1)
        : null;

  const result = outcome?.ok ? outcome.result : null;
  const error = outcome && !outcome.ok ? outcome.error : outcome ? null : "Fill in every value to see the result.";

  // When solving for R2, the exact value is rarely one you can buy. Show the
  // nearest standard one and the Vout it would really give.
  const e24 = mode === "r2" && result ? nearestStandard(result.r2, "E24") : null;
  const e24Vout = e24 && result ? (result.vin * e24) / (result.r1 + e24) : null;

  const f = (v: number, unit: "V" | "Ω" | "A" | "W") => formatEng(v, unit);

  return (
    <CalculatorLayout
      href="/voltage-divider"
      title="Voltage divider"
      description="Two resistors in series split a voltage. Find Vout, or the R2 you need for a target Vout."
      onReset={reset}
      resultText={
        result
          ? mode === "vout"
            ? `Vout = ${f(result.vout, "V")} (Vin ${f(result.vin, "V")}, R1 ${f(result.r1, "Ω")}, R2 ${f(result.r2, "Ω")})`
            : `R2 = ${f(result.r2, "Ω")} for Vout ${f(result.vout, "V")} (Vin ${f(result.vin, "V")}, R1 ${f(result.r1, "Ω")})`
          : null
      }
      inputs={
        <>
          <Segmented<Mode>
            label="Solve for"
            value={mode}
            onChange={(m) => update({ mode: m })}
            options={[
              { value: "vout", label: "Vout" },
              { value: "r2", label: "R2" },
            ]}
          />
          <ValueInput label="Input voltage (Vin)" unit="V" value={state.vin} onChange={(v) => update({ vin: v })} placeholder="12" />
          <ValueInput label="R1 (top)" unit="Ω" value={state.r1} onChange={(v) => update({ r1: v })} placeholder="10k" />
          {mode === "vout" ? (
            <ValueInput label="R2 (bottom)" unit="Ω" value={state.r2} onChange={(v) => update({ r2: v })} placeholder="4.7k" />
          ) : (
            <ValueInput
              label="Target output (Vout)"
              unit="V"
              value={state.vout}
              onChange={(v) => update({ vout: v })}
              placeholder="3.3"
              error={vout !== null && vin !== null && vout >= vin ? "Vout must be lower than Vin." : null}
            />
          )}
        </>
      }
    >
      <VoltageDividerDiagram
        vin={result ? f(result.vin, "V") : "?"}
        r1={result ? f(result.r1, "Ω") : "?"}
        r2={result ? f(result.r2, "Ω") : "?"}
        vout={result ? f(result.vout, "V") : "?"}
        highlight={mode === "vout" ? "vout" : "r2"}
      />
      <ResultCard
        error={error}
        primary={
          result
            ? mode === "vout"
              ? { label: "Output voltage", value: f(result.vout, "V"), note: `${(result.ratio * 100).toFixed(1)}% of Vin` }
              : { label: "R2", value: f(result.r2, "Ω"), note: "Exact value. See the nearest standard value below." }
            : undefined
        }
        rows={
          result
            ? [
                ...(e24 && e24Vout !== null
                  ? [
                      { label: "Nearest E24 R2", value: f(e24, "Ω"), note: `gives Vout = ${f(e24Vout, "V")}` },
                      { label: "Nearest E12 R2", value: f(nearestStandard(result.r2, "E12"), "Ω") },
                    ]
                  : []),
                { label: "Current", value: f(result.current, "A") },
                { label: "Power in R1", value: f(result.p1, "W") },
                { label: "Power in R2", value: f(result.p2, "W") },
              ]
            : []
        }
      />
      <FormulaBox
        formulas={mode === "vout" ? ["Vout = Vin · R2 / (R1 + R2)"] : ["R2 = Vout · R1 / (Vin − Vout)"]}
        worked={
          result
            ? mode === "vout"
              ? [`Vout = ${f(result.vin, "V")} · ${f(result.r2, "Ω")} / (${f(result.r1, "Ω")} + ${f(result.r2, "Ω")}) = ${f(result.vout, "V")}`]
              : [`R2 = ${f(result.vout, "V")} · ${f(result.r1, "Ω")} / (${f(result.vin, "V")} − ${f(result.vout, "V")}) = ${f(result.r2, "Ω")}`]
            : []
        }
        note="Assumes nothing draws current from Vout. A load in parallel with R2 lowers the output."
      />
    </CalculatorLayout>
  );
}
