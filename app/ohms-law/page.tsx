import type { Metadata } from "next";
import { OhmsLawCalculator } from "./OhmsLawCalculator";

// page.tsx stays a server component so it can export metadata (title, description).
// The interactive part lives in a client component next to it.
export const metadata: Metadata = {
  title: "Ohm's law calculator",
  description: "Enter any two of voltage, current, resistance and power to get the other two.",
};

export default function OhmsLawPage() {
  return <OhmsLawCalculator />;
}
