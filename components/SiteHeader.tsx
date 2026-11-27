import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";

/** Top bar: logo on the left, navigation on the right. */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-bg/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Ohmkit home">
          <Logo />
          <span className="font-mono text-[15px] font-medium tracking-tight">ohmkit</span>
        </Link>

        <nav className="flex items-center gap-1 text-sm">
          <Link
            href="/"
            className="rounded px-2.5 py-1.5 text-muted transition-colors hover:bg-surface-2 hover:text-fg"
          >
            Calculators
          </Link>
          <Link
            href="/formulas"
            className="rounded px-2.5 py-1.5 text-muted transition-colors hover:bg-surface-2 hover:text-fg"
          >
            Formulas
          </Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}

/** A resistor symbol (IEC style: a rectangle with leads), drawn as SVG. */
function Logo() {
  return (
    <svg width="26" height="12" viewBox="0 0 26 12" aria-hidden="true" className="text-accent">
      <path d="M0 6h6M20 6h6" stroke="currentColor" strokeWidth="1.5" />
      <rect x="6.75" y="1.75" width="12.5" height="8.5" rx="1" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
