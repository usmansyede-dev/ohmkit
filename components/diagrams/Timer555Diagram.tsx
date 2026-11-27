import { Panel } from "../Panel";
import { CapacitorV, Dot, Ground, Label, ResistorV, Schematic, Wire } from "./parts";

type Props = { r1: string; r2: string; c: string; f: string };

/**
 * The standard astable wiring: Vcc → R1 → pin 7 → R2 → pins 6 & 2 → C → ground.
 * Pins 8 (Vcc) and 4 (reset) go to Vcc, pin 1 to ground, output on pin 3.
 */
export function Timer555Diagram({ r1, r2, c, f }: Props) {
  const box = { x: 230, y: 70, w: 120, h: 170 };
  return (
    <Panel title="Circuit">
      <Schematic width={440} height={300} label={`555 astable: R1 ${r1}, R2 ${r2}, C ${c}, output ${f}`}>
        {/* Vcc rail */}
        <Wire d="M130 30 H320" />
        <Label x={130} y={14} anchor="start" tone="muted" size={12}>+Vcc</Label>
        <Wire d={`M260 30 V${box.y} M320 30 V${box.y}`} />
        <Dot x={260} y={30} />

        {/* R1, R2 and the pin 7 tap */}
        <ResistorV x={130} y1={30} y2={100} />
        <ResistorV x={130} y1={100} y2={176} />
        <Dot x={130} y={100} />
        <Wire d={`M130 100 H${box.x}`} />

        {/* Pins 6 and 2 joined, tied to the capacitor */}
        <Dot x={130} y={176} />
        <Wire d={`M130 176 H190 M190 156 V204 M190 156 H${box.x} M190 204 H${box.x}`} />
        <Dot x={190} y={176} />
        <CapacitorV x={130} y1={176} y2={262} />
        <Ground x={130} y={262} />

        {/* Pin 1 to ground, pin 3 output */}
        <Wire d={`M290 ${box.y + box.h} V262`} />
        <Ground x={290} y={262} />
        <Wire d={`M${box.x + box.w} 156 H404`} />
        <circle cx={408} cy={156} r={4} className="fill-surface" stroke="currentColor" strokeWidth={1.6} />

        {/* The chip */}
        <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={3} className="fill-surface" stroke="currentColor" strokeWidth={1.6} />
        <Label x={box.x + box.w / 2} y={box.y + box.h / 2} size={15} fontWeight={600}>555</Label>
        <PinText x={box.x + 8} y={100} text="DIS" pin="7" side="left" />
        <PinText x={box.x + 8} y={156} text="THR" pin="6" side="left" />
        <PinText x={box.x + 8} y={204} text="TRIG" pin="2" side="left" />
        <PinText x={box.x + box.w - 8} y={156} text="OUT" pin="3" side="right" />
        <Label x={260} y={box.y + 12} size={10} tone="muted">VCC</Label>
        <Label x={320} y={box.y + 12} size={10} tone="muted">RST</Label>
        <Label x={290} y={box.y + box.h - 12} size={10} tone="muted">GND</Label>
        <Label x={252} y={box.y - 8} size={10} tone="muted" anchor="end">8</Label>
        <Label x={312} y={box.y - 8} size={10} tone="muted" anchor="end">4</Label>
        <Label x={282} y={box.y + box.h + 10} size={10} tone="muted" anchor="end">1</Label>

        {/* Values */}
        <Label x={112} y={58} anchor="end">R1</Label>
        <Label x={112} y={74} anchor="end" tone="value" size={12}>{r1}</Label>
        <Label x={112} y={130} anchor="end">R2</Label>
        <Label x={112} y={146} anchor="end" tone="value" size={12}>{r2}</Label>
        <Label x={112} y={212} anchor="end">C</Label>
        <Label x={112} y={228} anchor="end" tone="value" size={12}>{c}</Label>
        <Label x={404} y={136} anchor="end" size={12}>out</Label>
        <Label x={404} y={176} anchor="end" tone="value" size={12}>{f}</Label>
      </Schematic>
    </Panel>
  );
}

function PinText({ x, y, text, pin, side }: { x: number; y: number; text: string; pin: string; side: "left" | "right" }) {
  const left = side === "left";
  return (
    <g>
      <Label x={x} y={y} anchor={left ? "start" : "end"} size={10} tone="muted">{text}</Label>
      <Label x={left ? x - 14 : x + 14} y={y - 8} anchor={left ? "end" : "start"} size={10} tone="muted">{pin}</Label>
    </g>
  );
}
