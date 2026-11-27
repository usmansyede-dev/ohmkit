import { CircleAlert } from "lucide-react";
import { Panel } from "./Panel";

export type ResultRow = { label: string; value: string; note?: string };

type ResultCardProps = {
  title?: string;
  /** The main answer, shown large. */
  primary?: { label: string; value: string; note?: string };
  /** Secondary values, shown as a list. */
  rows?: ResultRow[];
  /** Shown instead of results when the inputs can't be calculated. */
  error?: string | null;
};

/** Shows a calculator's answer the same way on every page. */
export function ResultCard({ title = "Result", primary, rows = [], error }: ResultCardProps) {
  return (
    <Panel title={title}>
      {error ? (
        <p className="flex items-start gap-2 text-sm text-muted">
          <CircleAlert size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-danger" />
          {error}
        </p>
      ) : (
        <div aria-live="polite">
          {primary && (
            <div className="mb-3">
              <p className="text-sm text-muted">{primary.label}</p>
              <p className="font-mono text-3xl font-medium tracking-tight text-accent sm:text-4xl">
                {primary.value}
              </p>
              {primary.note && <p className="mt-1 text-xs text-muted">{primary.note}</p>}
            </div>
          )}
          {rows.length > 0 && (
            <dl className="divide-y divide-border border-t border-border">
              {rows.map((row) => (
                <div key={row.label} className="flex items-baseline justify-between gap-4 py-2">
                  <dt className="text-sm text-muted">{row.label}</dt>
                  <dd className="text-right">
                    <span className="font-mono text-[15px]">{row.value}</span>
                    {row.note && <span className="block text-xs text-muted">{row.note}</span>}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      )}
    </Panel>
  );
}
