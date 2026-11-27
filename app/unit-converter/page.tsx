import type { Metadata } from "next";
import { UnitConverter } from "./UnitConverter";

export const metadata: Metadata = {
  title: "Engineering unit converter",
  description: "Convert between p, n, µ, m, k, M and G prefixes for ohms, farads, volts and amps, and between dB and ratios.",
};

export default function UnitConverterPage() {
  return <UnitConverter />;
}
