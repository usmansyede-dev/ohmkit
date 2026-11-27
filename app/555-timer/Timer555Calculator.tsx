"use client";

import { CalculatorLayout } from "@/components/CalculatorLayout";
import { Timer555Chart } from "@/components/charts/Timer555Chart";
import { Timer555Diagram } from "@/components/diagrams/Timer555Diagram";
import { FormulaBox } from "@/components/FormulaBox";
import { Panel } from "@/components/Panel";
import { PresetButtons } from "@/components/PresetButtons";
import { ResultCard } from "@/components/ResultCard";
import { ValueInput } from "@/components/ValueInput";
import { useUrlState } from "@/hooks/useUrlState";
import { astable555 } from "@/lib/calc/timer555";
import { formatEng, parseEngValue } from "@/lib/units/engineering";

const DEFAULTS = { r1: "1k", r2: "2k", c: "10u" };

/** Common starting points. */
const EXAMPLES = [
  { id: "textbook", label: "Textbook", detail: "≈29 Hz", r1: "1k", r2: "2k", c: "10u" },
  { id: "blink", label: "LED blinker", detail: "≈1 Hz", r1: "10k", r2: "68k", c: "10u" },
  { id: "tone", label: "Audio tone", detail: "≈1 kHz", r1: "1k", r2: "6.8k", c: "100n" },
];

export function Timer555Calculator() {
  const [state, update, reset] = useUrlState(DEFAULTS);

  const r1 = parseEngValue(state.r1, { unit: "Ω" });
  const r2 = parseEngValue(state.r2, { unit: "Ω" });
  const c = parseEngValue(state.c, { unit: "F" });

  const outcome = r1 !== null && r2 !== null && c !== null ? astable555(r1, r2, c) : null;
  const result = outcome?.ok ? outcome.result : null;
  const error = outcome && !outcome.ok ? outcome.error : outcome ? null : "Fill in R1, R2 and C to see the result.";
  const activeExample = EXAMPLES.find((e) => e.r1 === state.r1 && e.r2 === state.r2 && e.c === state.c)?.id ?? null;

  return (
    <CalculatorLayout
      href="/555-timer"
      title="555 timer (astable)"
      description="A free-running 555 oscillator. R1, R2 and C set how long the output stays high and low."
      onReset={reset}
      resultText={
        result
          ? `555 astable: f = ${formatEng(result.frequency, "Hz")}, duty ${result.duty.toFixed(1)}%, high ${formatEng(result.tHigh, "s")}, low ${formatEng(result.tLow, "s")} (R1 ${state.r1}, R2 ${state.r2}, C ${state.c})`
          : null
      }
      inputs={
        <>
          <PresetButtons
            label="Examples"
            presets={EXAMPLES}
            activeId={activeExample}
            onSelect={(id) => {
              const e = EXAMPLES.find((x) => x.id === id)!;
              update({ r1: e.r1, r2: e.r2, c: e.c });
            }}
          />
          <ValueInput
            label="R1"
            hint="pin 7 to Vcc"
            unit="Ω"
            value={state.r1}
            onChange={(v) => update({ r1: v })}
            placeholder="1k"
            error={r1 !== null && r1 > 0 && r1 < 1000 ? "Below 1 kΩ the discharge pin carries a lot of current. 1 kΩ or more is safer." : null}
          />
          <ValueInput label="R2" hint="pin 7 to pins 6, 2" unit="Ω" value={state.r2} onChange={(v) => update({ r2: v })} placeholder="2k" />
          <ValueInput label="C" hint="timing capacitor" unit="F" value={state.c} onChange={(v) => update({ c: v })} placeholder="10u" />
        </>
      }
    >
      <Timer555Diagram
        r1={r1 !== null ? formatEng(r1, "Ω") : "?"}
        r2={r2 !== null ? formatEng(r2, "Ω") : "?"}
        c={c !== null ? formatEng(c, "F") : "?"}
        f={result ? formatEng(result.frequency, "Hz", { digits: 3 }) : "?"}
      />
      <ResultCard
        error={error}
        primary={result ? { label: "Frequency", value: formatEng(result.frequency, "Hz") } : undefined}
        rows={
          result
            ? [
                { label: "Duty cycle", value: `${result.duty.toFixed(1)}%`, note: "always above 50% in this circuit" },
                { label: "High time", value: formatEng(result.tHigh, "s") },
                { label: "Low time", value: formatEng(result.tLow, "s") },
                { label: "Period", value: formatEng(result.period, "s") },
              ]
            : []
        }
      />
      {result && r1 !== null && r2 !== null && c !== null && (
        <Panel title="Waveform">
          <Timer555Chart r1={r1} r2={r2} c={c} />
        </Panel>
      )}
      <FormulaBox
        formulas={["t_high = 0.693 · (R1 + R2) · C", "t_low  = 0.693 · R2 · C", "f = 1.44 / ((R1 + 2·R2) · C)"]}
        worked={
          result && r1 !== null && r2 !== null && c !== null
            ? [`f = 1.44 / ((${formatEng(r1, "Ω")} + 2·${formatEng(r2, "Ω")}) · ${formatEng(c, "F")}) ≈ ${formatEng(result.frequency, "Hz")}`]
            : []
        }
        note="0.693 is ln 2: the time for the capacitor to charge from ⅓ to ⅔ of Vcc. Results use the exact ln 2."
      />
    </CalculatorLayout>
  );
}
