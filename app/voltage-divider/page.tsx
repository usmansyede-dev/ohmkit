import type { Metadata } from "next";
import { VoltageDividerCalculator } from "./VoltageDividerCalculator";

export const metadata: Metadata = {
  title: "Voltage divider calculator",
  description: "Output voltage from Vin, R1 and R2, or the R2 you need for a target output voltage.",
};

export default function VoltageDividerPage() {
  return <VoltageDividerCalculator />;
}
