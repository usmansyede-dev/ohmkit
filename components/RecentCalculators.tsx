"use client";

import { History } from "lucide-react";
import Link from "next/link";
import { useRecent } from "@/hooks/useRecent";
import { CALCULATORS } from "@/lib/calculators";

/** "Recently used" chips on the home page. Renders nothing until there is history. */
export function RecentCalculators() {
  const recent = useRecent();
  const items = recent.map((href) => CALCULATORS.find((c) => c.href === href)).filter((c) => c !== undefined);
  if (items.length === 0) return null;

  return (
    <section aria-label="Recently used" className="mb-6 flex flex-wrap items-center gap-2">
      <span className="flex items-center gap-1.5 text-xs text-muted">
        <History size={14} aria-hidden="true" />
        Recent
      </span>
      {items.map((calc) => (
        <Link
          key={calc.href}
          href={calc.href}
          className="rounded border border-border bg-surface px-2.5 py-1 text-sm transition-colors hover:border-accent hover:text-accent"
        >
          {calc.name}
        </Link>
      ))}
    </section>
  );
}
