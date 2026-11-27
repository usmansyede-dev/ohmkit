import { CalculatorGrid } from "@/components/CalculatorGrid";
import { RecentCalculators } from "@/components/RecentCalculators";

/** Home page ("/"). A server component: it just lays out the intro and the grid. */
export default function HomePage() {
  return (
    <div>
      <header className="mb-8 max-w-2xl">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Electronics calculators for the bench.
        </h1>
        <p className="mt-2 text-muted">
          Results update as you type. Values accept engineering notation:{" "}
          <span className="font-mono text-fg">4.7k</span>,{" "}
          <span className="font-mono text-fg">100n</span>,{" "}
          <span className="font-mono text-fg">10u</span>,{" "}
          <span className="font-mono text-fg">1M</span>.
        </p>
      </header>

      <RecentCalculators />
      <CalculatorGrid />
    </div>
  );
}
