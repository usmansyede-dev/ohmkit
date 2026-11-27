"use client";

import { Plus, X } from "lucide-react";
import { CalculatorLayout } from "@/components/CalculatorLayout";
import { SeriesParallelDiagram } from "@/components/diagrams/SeriesParallelDiagram";
import { FormulaBox } from "@/components/FormulaBox";
import { ResultCard } from "@/components/ResultCard";
import { Segmented } from "@/components/Segmented";
import { ValueInput } from "@/components/ValueInput";
import { useUrlState } from "@/hooks/useUrlState";
import { combineResistors, shareOfTotal, type Connection } from "@/lib/calc/seriesParallel";
import { formatEng, parseEngValue } from "@/lib/units/engineering";

const MAX_RESISTORS = 8;

// The list is stored as one comma-separated string so it fits in the URL: ?r=100,220,330
const DEFAULTS = { mode: "series", r: "100,220,330" };

export function SeriesParallelCalculator() {
  const [state, update, reset] = useUrlState(DEFAULTS);
  const mode: Connection = state.mode === "parallel" ? "parallel" : "series";
  const raws = state.r.split(",").slice(0, MAX_RESISTORS);

  const values = raws.map((raw) => parseEngValue(raw, { unit: "Ω" }));
  const allValid = values.every((v): v is number => v !== null);
  const outcome = allValid ? combineResistors(values, mode) : null;
  const total = outcome?.ok ? outcome.total : null;
  const shares = allValid && total !== null ? shareOfTotal(values, mode) : [];

  const setAt = (index: number, raw: string) => {
    // Commas would break the stored list, and aren't valid in a value anyway.
    const next = [...raws];
    next[index] = raw.replace(/,/g, "");
    update({ r: next.join(",") });
  };
  const add = () => update({ r: [...raws, "1k"].join(",") });
  const remove = (index: number) => update({ r: raws.filter((_, i) => i !== index).join(",") });

  const error = !allValid
    ? "Every resistor needs a valid value."
    : outcome && !outcome.ok
      ? outcome.error
      : null;

  const symbol = mode === "series" ? " + " : " ‖ ";

  return (
    <CalculatorLayout
      href="/series-parallel"
      title="Series & parallel"
      description="Add as many resistors as you need and switch between series and parallel."
      onReset={reset}
      resultText={total !== null && allValid ? `${values.map((v) => formatEng(v, "Ω")).join(mode === "series" ? " + " : " || ")} = ${formatEng(total, "Ω")} (${mode})` : null}
      inputs={
        <>
          <Segmented<Connection>
            label="Connection"
            value={mode}
            onChange={(m) => update({ mode: m })}
            options={[
              { value: "series", label: "Series" },
              { value: "parallel", label: "Parallel" },
            ]}
          />
          {raws.map((raw, index) => (
            <div key={index} className="flex items-start gap-2">
              <div className="flex-1">
                <ValueInput
                  label={`R${index + 1}`}
                  unit="Ω"
                  value={raw}
                  onChange={(v) => setAt(index, v)}
                  placeholder="1k"
                  error={values[index] === 0 ? "Must be greater than zero." : null}
                />
              </div>
              <button
                type="button"
                onClick={() => remove(index)}
                disabled={raws.length <= 1}
                aria-label={`Remove R${index + 1}`}
                className="mt-7 flex size-10 items-center justify-center rounded-md border border-border text-muted transition-colors hover:border-border-strong hover:text-fg disabled:opacity-40"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={add}
            disabled={raws.length >= MAX_RESISTORS}
            className="flex h-10 w-full items-center justify-center gap-1.5 rounded-md border border-dashed border-border-strong text-sm text-muted transition-colors hover:border-accent hover:text-accent disabled:opacity-40"
          >
            <Plus size={16} aria-hidden="true" />
            {raws.length >= MAX_RESISTORS ? `Up to ${MAX_RESISTORS} resistors` : "Add resistor"}
          </button>
        </>
      }
    >
      <SeriesParallelDiagram
        mode={mode}
        labels={values.map((v) => (v !== null ? formatEng(v, "Ω", { digits: 3 }) : "?"))}
      />
      <ResultCard
        error={error}
        primary={total !== null ? { label: `Total (${mode})`, value: formatEng(total, "Ω") } : undefined}
        rows={
          total !== null
            ? values.map((v, i) => ({
                label: `R${i + 1}  ${formatEng(v as number, "Ω")}`,
                value: `${(shares[i] * 100).toFixed(1)}%`,
                note: mode === "series" ? "of the voltage" : "of the current",
              }))
            : []
        }
      />
      <FormulaBox
        formulas={mode === "series" ? ["Rt = R1 + R2 + … + Rn"] : ["1/Rt = 1/R1 + 1/R2 + … + 1/Rn"]}
        worked={total !== null && allValid ? [`Rt = ${values.map((v) => formatEng(v, "Ω")).join(symbol)} = ${formatEng(total, "Ω")}`] : []}
        note={
          mode === "series"
            ? "Series: the same current flows through every resistor, so resistances add."
            : "Parallel: the total is always smaller than the smallest resistor. Two equal resistors give half."
        }
      />
    </CalculatorLayout>
  );
}
