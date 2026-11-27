"use client";

import { CalculatorLayout } from "@/components/CalculatorLayout";
import { ResistorBands } from "@/components/diagrams/ResistorBands";
import { FormulaBox } from "@/components/FormulaBox";
import { ResultCard, type ResultRow } from "@/components/ResultCard";
import { Segmented } from "@/components/Segmented";
import { ValueInput } from "@/components/ValueInput";
import { useUrlState } from "@/hooks/useUrlState";
import { nearestStandard } from "@/lib/calc/eSeries";
import {
  bandRoles,
  COLORS,
  colorsForRole,
  decodeBands,
  encodeValue,
  TEMPCO_COLORS,
  TOLERANCE_COLORS,
  type BandColor,
  type BandCount,
  type BandRole,
} from "@/lib/calc/resistorColorCode";
import { formatEng, formatEngInput, parseEng } from "@/lib/units/engineering";

type Mode = "bands" | "value";

const DEFAULT_BANDS: Record<BandCount, BandColor[]> = {
  4: ["yellow", "violet", "red", "gold"],
  5: ["yellow", "violet", "black", "brown", "brown"],
  6: ["yellow", "violet", "black", "brown", "brown", "red"],
};

const DEFAULTS = {
  mode: "bands" as string,
  n: "4",
  bands: DEFAULT_BANDS[4].join(","),
  value: "4.7k",
  tol: "gold",
  tc: "red",
};

const ROLE_LABEL: Record<BandRole, string> = {
  digit: "digit",
  multiplier: "Multiplier",
  tolerance: "Tolerance",
  tempco: "Temp. coefficient",
};

export function ColorCodeCalculator() {
  const [state, update, reset] = useUrlState(DEFAULTS);

  const mode: Mode = state.mode === "value" ? "value" : "bands";
  const count = toBandCount(state.n);
  const roles = bandRoles(count);
  const tolerance = isColor(state.tol) && TOLERANCE_COLORS.includes(state.tol) ? state.tol : "gold";
  const tempco = isColor(state.tc) && TEMPCO_COLORS.includes(state.tc) ? state.tc : "red";

  // Bands mode: the bands come from the URL/state. Value mode: they're calculated.
  const pickedBands = readBands(state.bands, count);
  const parsedValue = parseEng(state.value, { unit: "Ω" });
  const encoded =
    mode === "value" && parsedValue.status === "ok" ? encodeValue(parsedValue.value, count, tolerance, tempco) : null;

  const bands = mode === "bands" ? pickedBands : encoded?.ok ? encoded.bands : null;
  const decoded = bands ? decodeBands(bands) : null;
  const ok = decoded && !("error" in decoded) ? decoded : null;

  function setCount(next: BandCount) {
    // Keep the same resistance when switching between 4, 5 and 6 bands.
    const re = ok ? encodeValue(ok.ohms, next, next === 4 ? "gold" : "brown", tempco) : null;
    update({
      n: String(next),
      bands: (re?.ok ? re.bands : DEFAULT_BANDS[next]).join(","),
      tol: next === 4 ? "gold" : "brown",
    });
  }

  function setMode(next: Mode) {
    if (next === "value" && ok) {
      // Carry the current bands over so the result doesn't jump.
      const tolIndex = count === 6 ? 4 : count - 1;
      update({ mode: next, value: formatEngInput(ok.ohms), tol: bands![tolIndex], tc: count === 6 ? bands![5] : tempco });
    } else if (next === "bands" && bands) {
      update({ mode: next, bands: bands.join(",") });
    } else {
      update({ mode: next });
    }
  }

  function setBand(index: number, color: BandColor) {
    const next = [...pickedBands];
    next[index] = color;
    update({ bands: next.join(",") });
  }

  let error: string | null = null;
  if (mode === "value") {
    if (parsedValue.status === "empty") error = "Type a resistance, e.g. 4.7k or 220.";
    else if (parsedValue.status === "error") error = "Fix the value to see the bands.";
    else if (encoded && !encoded.ok) error = encoded.error;
  } else if (decoded && "error" in decoded) {
    error = decoded.error;
  }

  const rows: ResultRow[] = ok
    ? [
        { label: "Tolerance", value: `±${ok.tolerance}%` },
        { label: "Range", value: `${formatEng(ok.min, "Ω")} – ${formatEng(ok.max, "Ω")}` },
        ...(ok.tempco !== undefined ? [{ label: "Temp. coefficient", value: `${ok.tempco} ppm/K` }] : []),
        { label: "Bands", value: bands!.map((b) => COLORS[b].name).join(" · ") },
        { label: "Standard value", value: standardNote(ok.ohms) },
      ]
    : [];

  const digitsText = bands ? bands.slice(0, count === 4 ? 2 : 3).map((b) => COLORS[b].digit).join("") : "";
  const multiplier = bands ? COLORS[bands[count === 4 ? 2 : 3]].multiplier : undefined;

  return (
    <CalculatorLayout
      href="/resistor-color-code"
      title="Resistor colour code"
      description="Pick the bands to read a resistor, or type a value to see its bands. 4, 5 and 6 band."
      onReset={reset}
      resultText={ok ? `${formatEng(ok.ohms, "Ω")} ±${ok.tolerance}% (${bands!.map((b) => COLORS[b].name).join(", ")})` : null}
      inputs={
        <>
          <Segmented<Mode>
            label="Direction"
            value={mode}
            onChange={setMode}
            options={[
              { value: "bands", label: "Bands → value" },
              { value: "value", label: "Value → bands" },
            ]}
          />
          <Segmented<string>
            label="Number of bands"
            value={String(count)}
            onChange={(v) => setCount(toBandCount(v))}
            options={[
              { value: "4", label: "4 band" },
              { value: "5", label: "5 band" },
              { value: "6", label: "6 band" },
            ]}
          />

          {mode === "bands" ? (
            <div className="space-y-4 pt-1">
              {roles.map((role, index) => (
                <BandPicker
                  key={index}
                  label={role === "digit" ? `${ordinal(index + 1)} ${ROLE_LABEL.digit}` : ROLE_LABEL[role]}
                  role={role}
                  selected={pickedBands[index]}
                  onSelect={(c) => setBand(index, c)}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-4 pt-1">
              <ValueInput
                label="Resistance"
                unit="Ω"
                value={state.value}
                onChange={(value) => update({ value })}
                placeholder="4.7k"
              />
              <BandPicker
                label="Tolerance"
                role="tolerance"
                selected={tolerance}
                onSelect={(c) => update({ tol: c })}
              />
              {count === 6 && (
                <BandPicker label="Temp. coefficient" role="tempco" selected={tempco} onSelect={(c) => update({ tc: c })} />
              )}
            </div>
          )}
        </>
      }
    >
      <ResistorBands bands={bands ?? []} />
      <ResultCard
        error={error}
        primary={ok ? { label: "Resistance", value: formatEng(ok.ohms, "Ω"), note: roundingNote(encoded) } : undefined}
        rows={rows}
      />
      <FormulaBox
        formulas={[count === 4 ? "R = (d1 d2) × multiplier" : "R = (d1 d2 d3) × multiplier"]}
        worked={ok && multiplier !== undefined ? [`R = ${digitsText} × ${multiplierText(multiplier)} = ${formatEng(ok.ohms, "Ω")}`] : []}
        note="Read from the end with the bands bunched together. The tolerance band is usually set apart, and gold or silver is never first."
      />
    </CalculatorLayout>
  );
}

function BandPicker({
  label,
  role,
  selected,
  onSelect,
}: {
  label: string;
  role: BandRole;
  selected: BandColor;
  onSelect: (c: BandColor) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-1.5 flex w-full items-baseline justify-between gap-2 text-sm">
        <span className="font-medium">{label}</span>
        <span className="font-mono text-xs text-muted">
          {COLORS[selected].name} · {meaning(selected, role)}
        </span>
      </legend>
      <div className="flex flex-wrap gap-1.5">
        {colorsForRole(role).map((color) => {
          const active = color === selected;
          return (
            <button
              key={color}
              type="button"
              onClick={() => onSelect(color)}
              aria-pressed={active}
              aria-label={`${COLORS[color].name}, ${meaning(color, role)}`}
              title={`${COLORS[color].name}: ${meaning(color, role)}`}
              className={[
                "size-7 rounded-sm border border-border-strong transition-transform",
                active ? "ring-2 ring-accent ring-offset-2 ring-offset-surface" : "hover:scale-110",
              ].join(" ")}
              style={{ backgroundColor: COLORS[color].hex }}
            />
          );
        })}
      </div>
    </fieldset>
  );
}

function meaning(color: BandColor, role: BandRole): string {
  const info = COLORS[color];
  if (role === "digit") return String(info.digit);
  if (role === "multiplier") return `× ${multiplierText(info.multiplier!)}`;
  if (role === "tolerance") return `±${info.tolerance}%`;
  return `${info.tempco} ppm/K`;
}

function multiplierText(m: number): string {
  return m >= 1 ? formatEng(m, "").replace(" ", "") : String(m);
}

function roundingNote(encoded: ReturnType<typeof encodeValue> | null): string | undefined {
  if (!encoded?.ok || encoded.exact) return undefined;
  return "Rounded: this many bands can't show every digit. Use 5 or 6 bands for 3 significant digits.";
}

function standardNote(ohms: number): string {
  if (nearestStandard(ohms, "E12") === ohms) return "E12 (and E24)";
  if (nearestStandard(ohms, "E24") === ohms) return "E24";
  return "Not E12/E24";
}

function readBands(raw: string, count: BandCount): BandColor[] {
  const list = raw.split(",");
  const valid = list.length === count && list.every(isColor);
  return valid ? (list as BandColor[]) : DEFAULT_BANDS[count];
}

function isColor(c: string): c is BandColor {
  return c in COLORS;
}

function toBandCount(n: string): BandCount {
  return n === "5" ? 5 : n === "6" ? 6 : 4;
}

function ordinal(n: number) {
  return ["1st", "2nd", "3rd"][n - 1] ?? `${n}th`;
}
