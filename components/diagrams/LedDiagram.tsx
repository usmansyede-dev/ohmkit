import { Panel } from "../Panel";
import { BatteryV, CurrentArrow, Label, LedH, ResistorH, Schematic, Wire } from "./parts";

type Props = { vs: string; r: string; vf: string; i: string; color: string };

/** Supply → resistor → LED → back to supply. */
export function LedDiagram({ vs, r, vf, i, color }: Props) {
  return (
    <Panel title="Circuit">
      <Schematic width={420} height={210} label={`LED circuit: ${vs} supply, ${r} resistor, LED with ${vf} forward voltage, ${i}`}>
        <Wire d="M100 60 H120 M300 60 H330 V180 H100" />
        <BatteryV x={100} y1={60} y2={180} />
        <ResistorH x1={120} x2={210} y={60} />
        <Wire d="M210 60 H230" />
        <LedH x1={230} x2={300} y={60} color={color} />
        <CurrentArrow x={330} y={124} direction="down" />

        <Label x={78} y={112} anchor="end">Vs</Label>
        <Label x={78} y={130} anchor="end" tone="value">{vs}</Label>

        <Label x={165} y={30}>R</Label>
        <Label x={165} y={88} tone="value">{r}</Label>

        <Label x={265} y={88}>Vf</Label>
        <Label x={265} y={106} tone="value">{vf}</Label>

        <Label x={344} y={116} anchor="start">If</Label>
        <Label x={344} y={134} anchor="start" tone="value">{i}</Label>
      </Schematic>
    </Panel>
  );
}
