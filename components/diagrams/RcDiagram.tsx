import { Panel } from "../Panel";
import { BatteryV, CapacitorV, CurrentArrow, Label, ResistorH, Schematic, Wire } from "./parts";

/** Supply → R → C → back. The capacitor voltage Vc is what charges. */
export function RcDiagram({ r, c, vs }: { r: string; c: string; vs: string }) {
  return (
    <Panel title="Circuit">
      <Schematic width={380} height={200} label={`RC circuit: ${vs} supply charging ${c} through ${r}`}>
        <Wire d="M100 40 H130 M220 40 H270 V160 H100" />
        <BatteryV x={100} y1={40} y2={160} />
        <ResistorH x1={130} x2={220} y={40} />
        <CapacitorV x={270} y1={60} y2={140} />
        <CurrentArrow x={244} y={40} direction="right" />

        <Label x={78} y={92} anchor="end">Vs</Label>
        <Label x={78} y={110} anchor="end" tone="value">{vs}</Label>

        <Label x={175} y={18}>R</Label>
        <Label x={175} y={66} tone="value">{r}</Label>

        <Label x={296} y={84} anchor="start">C</Label>
        <Label x={296} y={102} anchor="start" tone="value">{c}</Label>
        <Label x={296} y={124} anchor="start" tone="muted" size={12}>Vc</Label>
      </Schematic>
    </Panel>
  );
}
