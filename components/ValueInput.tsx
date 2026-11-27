"use client";

import { CircleAlert } from "lucide-react";
import { useId, useState } from "react";
import { formatEng, parseEng, type Unit } from "@/lib/units/engineering";

export type ValueInputProps = {
  label: string;
  /** The raw text in the box, e.g. "4.7k". The parent owns it (a "controlled" input). */
  value: string;
  onChange: (raw: string) => void;
  unit?: Unit;
  placeholder?: string;
  /** Short hint shown next to the label, e.g. "supply". */
  hint?: string;
  allowNegative?: boolean;
  /**
   * An extra error from the calculator itself, e.g. "R2 must be more than 0".
   * The format check (is "4.7k" a number?) happens here; rules about what the
   * number means belong to the calculator.
   */
  error?: string | null;
  /**
   * The value shown was calculated, not typed (Ohm's law shows the two unknowns
   * this way). It stays editable: typing into it makes it an input instead.
   */
  computed?: boolean;
};

/**
 * A text box that understands engineering notation.
 *
 * Under the box it shows either what it understood ("= 4.7 kΩ"), so a typo
 * like 1m vs 1M is obvious, or an error explaining what's wrong.
 */
export function ValueInput({
  label,
  value,
  onChange,
  unit = "",
  placeholder,
  hint,
  allowNegative,
  error,
  computed,
}: ValueInputProps) {
  const id = useId();
  const messageId = `${id}-message`;

  // Only complain about format after the user leaves the box once, so we
  // don't shout "error" while they're halfway through typing "1e-6".
  const [touched, setTouched] = useState(false);

  const parsed = parseEng(value, { unit, allowNegative });
  const formatError = parsed.status === "error" && touched ? parsed.message : null;
  const message = formatError ?? (parsed.status === "ok" ? error : null) ?? null;
  const preview = parsed.status === "ok" ? `= ${formatEng(parsed.value, unit)}` : "";

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        {computed ? (
          <span className="font-mono text-[11px] tracking-wide text-accent uppercase">calculated</span>
        ) : (
          hint && <span className="text-xs text-muted">{hint}</span>
        )}
      </div>

      <div
        className={[
          "flex h-10 items-stretch overflow-hidden rounded-md border bg-surface transition-colors",
          "focus-within:ring-2",
          message
            ? "border-danger focus-within:ring-danger/20"
            : "border-border focus-within:border-accent focus-within:ring-accent/20",
          computed ? "border-dashed bg-surface-2" : "",
        ].join(" ")}
      >
        <input
          id={id}
          type="text"
          // "text", not "decimal": the decimal keypad on phones has no k, u or M.
          inputMode="text"
          autoComplete="off"
          autoCapitalize="none" // iOS would otherwise turn "m" into "M" (milli → mega)
          autoCorrect="off"
          spellCheck={false}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          onBlur={() => setTouched(true)}
          aria-invalid={message ? true : undefined}
          aria-describedby={messageId}
          className="min-w-0 flex-1 bg-transparent px-3 font-mono text-[15px] outline-none placeholder:text-muted/70"
        />
        {unit && (
          <span className="flex w-11 items-center justify-center border-l border-border font-mono text-sm text-muted">
            {unit}
          </span>
        )}
      </div>

      {/* Fixed height so the layout doesn't jump when a message appears. */}
      <p id={messageId} className="mt-1 min-h-5 text-xs" aria-live="polite">
        {message ? (
          <span className="flex items-start gap-1 text-danger">
            <CircleAlert size={13} aria-hidden="true" className="mt-px shrink-0" />
            {message}
          </span>
        ) : (
          <span className="font-mono text-muted">{preview}</span>
        )}
      </p>
    </div>
  );
}
