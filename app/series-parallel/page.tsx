import type { Metadata } from "next";
import { SeriesParallelCalculator } from "./SeriesParallelCalculator";

export const metadata: Metadata = {
  title: "Series and parallel resistor calculator",
  description: "Total resistance of any number of resistors in series or in parallel.",
};

export default function SeriesParallelPage() {
  return <SeriesParallelCalculator />;
}
