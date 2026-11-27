import type { Metadata } from "next";
import { ColorCodeCalculator } from "./ColorCodeCalculator";

export const metadata: Metadata = {
  title: "Resistor colour code calculator",
  description: "Decode 4, 5 and 6 band resistor colours, or find the bands for a value like 4.7k.",
};

export default function ResistorColorCodePage() {
  return <ColorCodeCalculator />;
}
