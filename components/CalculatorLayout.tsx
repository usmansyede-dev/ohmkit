"use client";

import { Copy, Link2, RotateCcw } from "lucide-react";
import type { ReactNode } from "react";
import { useRecordVisit } from "@/hooks/useRecent";
import { CopyButton } from "./CopyButton";

type CalculatorLayoutProps = {
  /** This page's URL, used for the "recently used" list. */
  href: string;
  title: string;
  description: string;
  /** Left column: the ValueInputs and other controls. */
  inputs: ReactNode;
  /** Right column: diagram, results, formula. */
  children: ReactNode;
  /** Plain-text summary for the "Copy result" button. null = nothing to copy yet. */
  resultText: string | null;
  onReset: () => void;
};

/**
 * The shared page shell for every calculator.
 * Desktop: inputs on the left, output on the right (the output stays in view
 * while you scroll). Mobile: stacked, inputs first.
 */
export function CalculatorLayout({
  href,
  title,
  description,
  inputs,
  children,
  resultText,
  onReset,
}: CalculatorLayoutProps) {
  useRecordVisit(href);

  return (
    <div>
      <header className="mb-6 flex flex-col gap-4 sm:mb-8 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-1.5 text-muted">{description}</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <CopyButton label="Copy result" icon={Copy} text={resultText ?? ""} disabled={!resultText} />
          <CopyButton label="Copy link" icon={Link2} text={() => window.location.href} />
          <button
            type="button"
            onClick={onReset}
            className="flex h-8 items-center gap-1.5 rounded border border-border bg-surface px-2.5 text-xs text-muted transition-colors hover:border-border-strong hover:text-fg"
          >
            <RotateCcw size={14} aria-hidden="true" />
            Reset
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-8">
        <section aria-label="Inputs" className="min-w-0 self-start rounded-md border border-border bg-surface p-4 sm:p-5">
          <h2 className="mb-4 font-mono text-[11px] tracking-widest text-muted uppercase">Inputs</h2>
          <div className="space-y-2">{inputs}</div>
        </section>

        <section aria-label="Results" className="min-w-0 space-y-4 lg:sticky lg:top-20 lg:self-start">
          {children}
        </section>
      </div>
    </div>
  );
}
