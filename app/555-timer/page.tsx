import type { Metadata } from "next";
import { Timer555Calculator } from "./Timer555Calculator";

export const metadata: Metadata = {
  title: "555 timer astable calculator",
  description: "Frequency, duty cycle, high and low time of a 555 astable oscillator from R1, R2 and C.",
};

export default function Timer555Page() {
  return <Timer555Calculator />;
}
