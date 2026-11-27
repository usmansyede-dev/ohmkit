"use client";

import { Search, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CALCULATORS, filterCalculators } from "@/lib/calculators";

/**
 * Search box + grid of calculator cards.
 * It's a client component ("use client") because it holds state: the search text.
 */
export function CalculatorGrid() {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const results = filterCalculators(CALCULATORS, query);

  // Press "/" anywhere to jump to the search box (like GitHub or MDN).
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      const typing = target.tagName === "INPUT" || target.tagName === "TEXTAREA";
      if (event.key === "/" && !typing) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <section aria-labelledby="calculators-heading">
      <h2 id="calculators-heading" className="sr-only">
        Calculators
      </h2>

      <div className="mb-4 flex items-center gap-3">
        <label className="relative flex-1 sm:max-w-sm">
          <span className="sr-only">Search calculators</span>
          <Search
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted"
          />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && setQuery("")}
            placeholder="Search: led, capacitor, divider…"
            className="h-10 w-full rounded-md border border-border bg-surface pr-9 pl-9 text-sm outline-none placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/20"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-muted hover:bg-surface-2 hover:text-fg"
            >
              <X size={14} aria-hidden="true" />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute top-1/2 right-2.5 hidden -translate-y-1/2 rounded border border-border px-1.5 font-mono text-[11px] text-muted sm:block">
              /
            </kbd>
          )}
        </label>
        <p className="font-mono text-xs text-muted" aria-live="polite">
          {results.length} / {CALCULATORS.length}
        </p>
      </div>

      {results.length === 0 ? (
        <p className="rounded-md border border-dashed border-border px-4 py-10 text-center text-sm text-muted">
          No calculator matches &ldquo;{query}&rdquo;.
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((calc) => (
            <li key={calc.href}>
              <Link
                href={calc.href}
                className="group flex h-full flex-col rounded-md border border-border bg-surface p-4 transition-colors hover:border-accent focus-visible:border-accent focus-visible:outline-none"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-medium group-hover:text-accent">{calc.name}</h3>
                  <span className="font-mono text-[11px] text-muted">
                    {String(CALCULATORS.indexOf(calc) + 1).padStart(2, "0")}
                  </span>
                </div>
                <p className="mt-1 flex-1 text-sm text-muted">{calc.description}</p>
                <p className="mt-4 border-t border-border pt-3 font-mono text-xs whitespace-pre text-fg/80">
                  {calc.formula}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
