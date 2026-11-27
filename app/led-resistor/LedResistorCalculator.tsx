"use client";

import { CalculatorLayout } from "@/components/CalculatorLayout";
import { LedDiagram } from "@/components/diagrams/LedDiagram";
import { FormulaBox } from "@/components/FormulaBox";
import { Panel } from "@/components/Panel";
import { PresetButtons } from "@/components/PresetButtons";
import { ResultCard } from "@/components/ResultCard";
import { ValueInput } from "@/components/ValueInput";
import { useUrlState } from "@/hooks/useUrlState";
import { LED_PRESETS, ledResistor, powerRatingLabel, type LedSide } from "@/lib/calc/ledResistor";
import { formatEng, parseEngValue } from "@/lib/units/engineering";

const DEFAULTS = { vs: "5", vf: "2", i: "20m", led: "red" };

const CURRENT_PRESETS = ["2m", "5m", "10m", "20m"].map((c) => ({ id: c, label: `${c.replace("m", "")} mA` }));

export function LedResistorCalculator() {
  const [state, update, reset] = useUrlState(DEFAULTS);

  const vs = parseEngValue(state.vs, { unit: "V" });
  const vf = parseEngValue(state.vf, { unit: "V" });
  const current = parseEngValue(state.i, { unit: "A" });

  const outcome = vs !== null && vf !== null && current !== null ? ledResistor(vs, vf, current) : null;
  const result = outcome?.ok ? outcome.result : null;
  const error = outcome && !outcome.ok ? outcome.error : outcome ? null : "Fill in every value to see the result.";

  // If the typed Vf no longer matches the chosen colour's preset, don't highlight a preset.
  const preset = LED_PRESETS.find((p) => p.id === state.led);
  const activeLed = preset && vf === preset.vf ? preset.id : null;
  const ledColor = preset?.color ?? "#e0362c";

  const pick = result?.e12;

  return (
    <CalculatorLayout
      href="/led-resistor"
      title="LED resistor"
      description="The resistor that limits LED current, rounded up to a value you can buy, with the power rating it needs."
      onReset={reset}
      resultText={
        result && pick
          ? `LED resistor: ${formatEng(pick.ohms, "Ω")} (E12), ${pick.rating ? powerRatingLabel(pick.rating) : "> 5 W"}. Exact ${formatEng(result.exact.ohms, "Ω")} for ${state.vs} V supply, ${state.vf} V LED, ${formatEng(current!, "A")}`
          : null
      }
      inputs={
        <>
          <ValueInput label="Supply voltage (Vs)" unit="V" value={state.vs} onChange={(v) => update({ vs: v })} placeholder="5" />
          <ValueInput
            label="LED forward voltage (Vf)"
            unit="V"
            value={state.vf}
            onChange={(v) => update({ vf: v })}
            placeholder="2"
            error={vs !== null && vf !== null && vf >= vs ? "Must be below the supply voltage." : null}
          />
          <PresetButtons
            label="Typical Vf by colour (check your datasheet)"
            presets={LED_PRESETS.map((p) => ({ id: p.id, label: p.label, swatch: p.color, detail: `${p.vf.toFixed(1)} V` }))}
            activeId={activeLed}
            onSelect={(id) => {
              const p = LED_PRESETS.find((x) => x.id === id)!;
              update({ led: p.id, vf: String(p.vf) });
            }}
          />
          <ValueInput
            label="LED current (If)"
            hint="20m = 20 mA"
            unit="A"
            value={state.i}
            onChange={(v) => update({ i: v })}
            placeholder="20m"
          />
          <PresetButtons
            label="Common currents"
            presets={CURRENT_PRESETS}
            activeId={CURRENT_PRESETS.find((c) => parseEngValue(c.id) === current)?.id ?? null}
            onSelect={(id) => update({ i: id })}
          />
        </>
      }
    >
      <LedDiagram
        vs={vs !== null ? formatEng(vs, "V") : "?"}
        r={pick ? formatEng(pick.ohms, "Ω") : "?"}
        vf={vf !== null ? formatEng(vf, "V") : "?"}
        i={pick ? formatEng(pick.current, "A") : "?"}
        color={ledColor}
      />
      <ResultCard
        error={error}
        primary={
          result && pick
            ? {
                label: "Use this resistor (E12, rounded up)",
                value: formatEng(pick.ohms, "Ω"),
                note: pick.rating
                  ? `${powerRatingLabel(pick.rating)} or larger. Rounded up so the LED gets slightly less current, never more.`
                  : "Dissipation is too high for a normal resistor. Lower the supply or use a constant-current driver.",
              }
            : undefined
        }
        rows={result ? [{ label: "Exact value", value: formatEng(result.exact.ohms, "Ω") }, { label: "LED power", value: formatEng(result.ledPower, "W") }] : []}
      />
      {result && (
        <Panel title="Standard values">
          <div className="-mx-1 overflow-x-auto">
            <table className="w-full min-w-[420px] text-sm">
              <thead>
                <tr className="text-left text-xs text-muted">
                  <th className="px-1 pb-2 font-normal">Series</th>
                  <th className="px-1 pb-2 font-normal">Resistor</th>
                  <th className="px-1 pb-2 font-normal">Current</th>
                  <th className="px-1 pb-2 font-normal">Dissipation</th>
                  <th className="px-1 pb-2 font-normal">Rating</th>
                </tr>
              </thead>
              <tbody className="font-mono">
                <Row name="Exact" side={result.exact} />
                <Row name="E12" side={result.e12} />
                <Row name="E24" side={result.e24} />
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-muted">Rating picks the smallest standard part rated at least twice the dissipation.</p>
        </Panel>
      )}
      <FormulaBox
        formulas={["R = (Vs − Vf) / If", "P = I² · R"]}
        worked={
          result && vs !== null && vf !== null && current !== null
            ? [
                `R = (${formatEng(vs, "V")} − ${formatEng(vf, "V")}) / ${formatEng(current, "A")} = ${formatEng(result.exact.ohms, "Ω")}`,
                `P = (${formatEng(result.e12.current, "A")})² · ${formatEng(result.e12.ohms, "Ω")} = ${formatEng(result.e12.power, "W")}`,
              ]
            : []
        }
      />
    </CalculatorLayout>
  );
}

function Row({ name, side }: { name: string; side: LedSide }) {
  return (
    <tr className="border-t border-border">
      <td className="px-1 py-2 font-sans text-muted">{name}</td>
      <td className="px-1 py-2">{formatEng(side.ohms, "Ω")}</td>
      <td className="px-1 py-2">{formatEng(side.current, "A", { digits: 3 })}</td>
      <td className="px-1 py-2">{formatEng(side.power, "W", { digits: 3 })}</td>
      <td className="px-1 py-2">{side.rating ? powerRatingLabel(side.rating) : "> 5 W"}</td>
    </tr>
  );
}
