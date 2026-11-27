import type { ReactNode } from "react";

/** The bordered box used for results, diagrams and formulas. */
export function Panel({
  title,
  aside,
  children,
  className = "",
}: {
  title: string;
  /** Optional small content on the right of the title (e.g. a note or a button). */
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-md border border-border bg-surface p-4 sm:p-5 ${className}`}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="font-mono text-[11px] tracking-widest text-muted uppercase">{title}</h2>
        {aside}
      </div>
      {children}
    </div>
  );
}
