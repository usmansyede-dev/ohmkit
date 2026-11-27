import type { Metadata } from "next";
import { LedResistorCalculator } from "./LedResistorCalculator";

export const metadata: Metadata = {
  title: "LED resistor calculator",
  description: "Current-limiting resistor for an LED, the nearest E12/E24 value and the power rating you need.",
};

export default function LedResistorPage() {
  return <LedResistorCalculator />;
}
