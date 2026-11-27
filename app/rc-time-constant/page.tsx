import type { Metadata } from "next";
import { RcCalculator } from "./RcCalculator";

export const metadata: Metadata = {
  title: "RC time constant calculator",
  description: "Time constant τ = RC, the capacitor charging curve from 1τ to 5τ, and the cutoff frequency.",
};

export default function RcTimeConstantPage() {
  return <RcCalculator />;
}
