import { Panel } from "../Panel";
import { BatteryV, CurrentArrow, Label, ResistorV, Schematic, Wire } from "./parts";

/** A battery driving one resistor, labelled with V, I, R and P. */
export function OhmsLawDiagram({ v, i, r, p }: { v: string; i: string; r: string; p: string }) {
  return (
    <Panel title="Circuit">
      <Schematic width={380} height={200} label={`Battery of ${v} across a ${r} resistor, current ${i}, power ${p}`}>
        <Wire d="M110 40 H270 V54 M270 146 V160 H110" />
        <BatteryV x={110} y1={40} y2={160} />
        <ResistorV x={270} y1={54} y2={146} />
        <CurrentArrow x={190} y={40} direction="right" />

        <Label x={86} y={92} anchor="end">V</Label>
        <Label x={86} y={110} anchor="end" tone="value">{v}</Label>

        <Label x={190} y={20}>I</Label>
        <Label x={190} y={60} tone="value">{i}</Label>

        <Label x={292} y={88} anchor="start">R</Label>
        <Label x={292} y={106} anchor="start" tone="value">{r}</Label>
        <Label x={292} y={130} anchor="start" tone="muted" size={12}>P = {p}</Label>
      </Schematic>
    </Panel>
  );
}
