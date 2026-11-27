import { Panel } from "./Panel";

type FormulaBoxProps = {
  title?: string;
  /** The general formulas, e.g. "R = (Vs − Vf) / If". */
  formulas: string[];
  /** The same formula with this calculation's numbers put in. */
  worked?: string[];
  note?: string;
};

/** Shows which formula was used, and the numbers that went into it. */
export function FormulaBox({ title = "Formula used", formulas, worked = [], note }: FormulaBoxProps) {
  return (
    <Panel title={title}>
      <div className="space-y-1 font-mono text-[15px] whitespace-pre-wrap">
        {formulas.map((f) => (
          <p key={f}>{f}</p>
        ))}
      </div>
      {worked.length > 0 && (
        <div className="mt-3 space-y-1 border-t border-border pt-3 font-mono text-sm text-muted">
          {worked.map((w) => (
            <p key={w} className="break-words">
              {w}
            </p>
          ))}
        </div>
      )}
      {note && <p className="mt-3 text-xs text-muted">{note}</p>}
    </Panel>
  );
}
