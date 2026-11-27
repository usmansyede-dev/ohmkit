import { Panel } from "../Panel";
import { BatteryV, CurrentArrow, Dot, Ground, Label, ResistorV, Schematic, Wire } from "./parts";

type Props = { vin: string; r1: string; r2: string; vout: string; highlight: "vout" | "r2" };

/** Vin → R1 → (Vout tap) → R2 → ground. */
export function VoltageDividerDiagram({ vin, r1, r2, vout, highlight }: Props) {
  return (
    <Panel title="Circuit">
      <Schematic width={380} height={270} label={`Voltage divider: Vin ${vin}, R1 ${r1}, R2 ${r2}, Vout ${vout}`}>
        {/* Wires: top rail, Vout tap, bottom rail */}
        <Wire d="M100 30 H220 V40 M220 130 H300 M220 220 V230 H100" />
        <BatteryV x={100} y1={30} y2={230} />
        <ResistorV x={220} y1={40} y2={130} />
        <ResistorV x={220} y1={130} y2={220} />
        <Dot x={220} y={130} />
        <circle cx={304} cy={130} r={4} className="fill-surface" stroke="currentColor" strokeWidth={1.6} />
        <Ground x={160} y={230} />
        <CurrentArrow x={160} y={30} direction="right" />

        <Label x={78} y={122} anchor="end">Vin</Label>
        <Label x={78} y={140} anchor="end" tone="value">{vin}</Label>

        <Label x={240} y={76} anchor="start">R1</Label>
        <Label x={240} y={94} anchor="start" tone="value">{r1}</Label>

        <Label x={240} y={166} anchor="start">R2</Label>
        <Label x={240} y={184} anchor="start" tone="value" fontWeight={highlight === "r2" ? 600 : 500}>
          {r2}
        </Label>

        <Label x={316} y={122} anchor="start">Vout</Label>
        <Label x={316} y={140} anchor="start" tone="value" fontWeight={highlight === "vout" ? 600 : 500}>
          {vout}
        </Label>
      </Schematic>
    </Panel>
  );
}
