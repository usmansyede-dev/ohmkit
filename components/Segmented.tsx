"use client";

type SegmentedProps<T extends string> = {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

/** A small switch between options, e.g. Series | Parallel. Works like radio buttons. */
export function Segmented<T extends string>({ label, options, value, onChange }: SegmentedProps<T>) {
  return (
    <div className="mb-4">
      <p className="mb-1.5 text-xs text-muted" id={`seg-${label}`}>
        {label}
      </p>
      <div
        role="radiogroup"
        aria-labelledby={`seg-${label}`}
        className="inline-flex rounded-md border border-border bg-surface-2 p-0.5"
      >
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(option.value)}
              className={[
                "h-8 rounded px-3 text-sm transition-colors",
                selected ? "bg-surface text-fg shadow-[0_0_0_1px_var(--border)]" : "text-muted hover:text-fg",
              ].join(" ")}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
