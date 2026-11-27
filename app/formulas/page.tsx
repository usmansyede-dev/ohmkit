import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { FORMULA_GROUPS } from "@/lib/formulas";

export const metadata: Metadata = {
  title: "Formula reference",
  description: "Every formula used in Ohmkit, grouped by topic: Ohm's law, resistors, dividers, LEDs, RC, 555 timer, decibels.",
};

/** A static page (no "use client"): it only reads data and renders it. */
export default function FormulasPage() {
  return (
    <div>
      <header className="mb-8 max-w-2xl">
        <h1 className="text-2xl font-semibold tracking-tight">Formula reference</h1>
        <p className="mt-1.5 text-muted">Every formula the calculators use, grouped by topic.</p>
      </header>

      <nav aria-label="Topics" className="mb-6 flex flex-wrap gap-1.5">
        {FORMULA_GROUPS.map((g) => (
          <a
            key={g.topic}
            href={`#${slug(g.topic)}`}
            className="rounded border border-border bg-surface px-2.5 py-1 text-xs text-muted transition-colors hover:border-border-strong hover:text-fg"
          >
            {g.topic}
          </a>
        ))}
      </nav>

      <div className="grid gap-4 md:grid-cols-2">
        {FORMULA_GROUPS.map((group) => (
          <section
            key={group.topic}
            id={slug(group.topic)}
            className="scroll-mt-20 rounded-md border border-border bg-surface p-4 sm:p-5"
          >
            <div className="mb-3 flex items-baseline justify-between gap-3">
              <h2 className="font-medium">{group.topic}</h2>
              {group.href && (
                <Link href={group.href} className="flex shrink-0 items-center gap-1 text-xs text-accent hover:underline">
                  Calculator <ArrowRight size={12} aria-hidden="true" />
                </Link>
              )}
            </div>
            <dl className="divide-y divide-border">
              {group.formulas.map((f) => (
                <div key={f.name} className="py-2.5">
                  <dt className="text-xs text-muted">{f.name}</dt>
                  <dd className="mt-0.5 font-mono text-[15px]">{f.expression}</dd>
                  {f.where && <dd className="mt-0.5 text-xs text-muted">{f.where}</dd>}
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </div>
  );
}

function slug(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}
