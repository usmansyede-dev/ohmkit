"use client";

import { CalculatorLayout } from "@/components/CalculatorLayout";
import { RcChargeChart } from "@/components/charts/RcChargeChart";
import { RcDiagram } from "@/components/diagrams/RcDiagram";
import { FormulaBox } from "@/components/FormulaBox";
import { Panel } from "@/components/Panel";
import { ResultCard } from "@/components/ResultCard";
import { ValueInput } from "@/components/ValueInput";
import { useUrlState } from "@/hooks/useUrlState";
import { cutoffFrequency, tauTable, timeConstant } from "@/lib/calc/rcTimeConstant";
import { formatEng, parseEngValue } from "@/lib/units/engineering";

const DEFAULTS = { r: "10k", c: "100u", vs: "5" };

export function RcCalculator() {
  const [state, update, reset] = useUrlState(DEFAULTS);

  const r = parseEngValue(state.r, { unit: "Ω" });
  const c = parseEngValue(state.c, { unit: "F" });
  const vs = parseEngValue(state.vs, { unit: "V" });

  const valid = r !== null && c !== null && vs !== null && r > 0 && c > 0 && vs > 0;
  const tau = valid ? timeConstant(r, c) : null;
  const table = valid ? tauTable(r, c, vs) : [];

  return (
    <CalculatorLayout
      href="/rc-time-constant"
      title="RC time constant"
      description="How fast a capacitor charges through a resistor. After 5τ it's considered fully charged."
      onReset={reset}
      resultText={valid && tau !== null ? `τ = ${formatEng(tau, "s")} (R ${formatEng(r, "Ω")}, C ${formatEng(c, "F")}); 5τ = ${formatEng(5 * tau, "s")}` : null}
      inputs={
        <>
          <ValueInput label="Resistance (R)" unit="Ω" value={state.r} onChange={(v) => update({ r: v })} placeholder="10k" />
          <ValueInput label="Capacitance (C)" unit="F" value={state.c} onChange={(v) => update({ c: v })} placeholder="100u" />
          <ValueInput
            label="Supply voltage (Vs)"
            hint="for the voltage column"
            unit="V"
            value={state.vs}
            onChange={(v) => update({ vs: v })}
            placeholder="5"
          />
        </>
      }
    >
      <RcDiagram
        r={r !== null ? formatEng(r, "Ω") : "?"}
        c={c !== null ? formatEng(c, "F") : "?"}
        vs={vs !== null ? formatEng(vs, "V") : "?"}
      />
      <ResultCard
        error={valid ? null : "Enter R, C and Vs greater than zero."}
        primary={tau !== null ? { label: "Time constant τ", value: formatEng(tau, "s") } : undefined}
        rows={
          valid && tau !== null
            ? [
                { label: "Fully charged (5τ)", value: formatEng(5 * tau, "s") },
                { label: "Cutoff frequency fc", value: formatEng(cutoffFrequency(r, c), "Hz"), note: "if used as an RC filter" },
              ]
            : []
        }
      />
      {valid && tau !== null && (
        <Panel title="Charging curve">
          <RcChargeChart tau={tau} vs={vs} />
          <div className="-mx-1 mt-4 overflow-x-auto">
            <table className="w-full min-w-[360px] text-sm">
              <thead>
                <tr className="text-left text-xs text-muted">
                  <th className="px-1 pb-2 font-normal">Time</th>
                  <th className="px-1 pb-2 font-normal" />
                  <th className="px-1 pb-2 text-right font-normal">Charge</th>
                  <th className="px-1 pb-2 text-right font-normal">Vc</th>
                </tr>
              </thead>
              <tbody className="font-mono">
                {table.map((row) => (
                  <tr key={row.multiple} className="border-t border-border">
                    <td className="px-1 py-2 text-muted">{row.multiple}τ</td>
                    <td className="px-1 py-2">{formatEng(row.time, "s")}</td>
                    <td className="px-1 py-2 text-right">{row.percent.toFixed(1)}%</td>
                    <td className="px-1 py-2 text-right">{formatEng(row.voltage, "V", { digits: 3 })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
      <FormulaBox
        formulas={["τ = R · C", "Vc(t) = Vs · (1 − e^(−t/τ))", "fc = 1 / (2π · R · C)"]}
        worked={valid && tau !== null ? [`τ = ${formatEng(r, "Ω")} · ${formatEng(c, "F")} = ${formatEng(tau, "s")}`] : []}
      />
    </CalculatorLayout>
  );
}
