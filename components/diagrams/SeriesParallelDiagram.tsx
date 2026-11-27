import { Panel } from "../Panel";
import { Dot, Label, ResistorH, ResistorV, Schematic, Wire } from "./parts";

/** Draws the resistors in a row (series) or as a ladder between two rails (parallel). */
export function SeriesParallelDiagram({ mode, labels }: { mode: "series" | "parallel"; labels: string[] }) {
  return (
    <Panel title="Circuit">
      {mode === "series" ? <Series labels={labels} /> : <Parallel labels={labels} />}
    </Panel>
  );
}

function Terminal({ x, y, name }: { x: number; y: number; name: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={4} className="fill-surface" stroke="currentColor" strokeWidth={1.6} />
      <Label x={x} y={y - 16} tone="muted" size={12}>
        {name}
      </Label>
    </g>
  );
}

function Series({ labels }: { labels: string[] }) {
  const step = 96;
  const start = 34;
  const width = start * 2 + labels.length * step;
  const y = 56;
  return (
    <Schematic width={Math.max(width, 260)} height={110} label={`${labels.length} resistors in series: ${labels.join(", ")}`}>
      <Wire d={`M${start} ${y} H${start + 6}`} />
      {labels.map((label, i) => {
        const x1 = start + 6 + i * step;
        return (
          <g key={i}>
            <ResistorH x1={x1} x2={x1 + step} y={y} />
            <Label x={x1 + step / 2} y={y - 22}>R{i + 1}</Label>
            <Label x={x1 + step / 2} y={y + 24} tone="value" size={12}>{label}</Label>
          </g>
        );
      })}
      <Terminal x={start} y={y} name="A" />
      <Terminal x={start + 6 + labels.length * step + 4} y={y} name="B" />
      <Wire d={`M${start + 6 + labels.length * step} ${y} H${start + 6 + labels.length * step + 4}`} />
    </Schematic>
  );
}

function Parallel({ labels }: { labels: string[] }) {
  const step = 92;
  const left = 40;
  const top = 34;
  const bottom = 164;
  const lastX = left + 40 + (labels.length - 1) * step;
  const width = lastX + 80;
  return (
    <Schematic width={Math.max(width, 260)} height={196} label={`${labels.length} resistors in parallel: ${labels.join(", ")}`}>
      <Wire d={`M${left} ${top} H${lastX} M${left} ${bottom} H${lastX}`} />
      {labels.map((label, i) => {
        const x = left + 40 + i * step;
        return (
          <g key={i}>
            <ResistorV x={x} y1={top} y2={bottom} />
            {i < labels.length - 1 && <Dot x={x} y={top} />}
            {i < labels.length - 1 && <Dot x={x} y={bottom} />}
            <Label x={x + 14} y={(top + bottom) / 2 - 9} anchor="start" size={12}>R{i + 1}</Label>
            <Label x={x + 14} y={(top + bottom) / 2 + 9} anchor="start" tone="value" size={12}>{label}</Label>
          </g>
        );
      })}
      <Terminal x={left} y={top} name="A" />
      <Terminal x={left} y={bottom} name="B" />
    </Schematic>
  );
}
