import { useId } from "react";
import { COLORS, type BandColor } from "@/lib/calc/resistorColorCode";
import { Panel } from "../Panel";

/**
 * A through-hole resistor drawn in SVG. The bands change colour live.
 * Body is beige for 4-band (carbon film) and blue for 5/6-band (metal film),
 * like real parts.
 */
export function ResistorBands({ bands }: { bands: BandColor[] }) {
  const clipId = useId();
  const precision = bands.length >= 5;

  // The "dog-bone" outline: wide end caps, narrower middle.
  const body =
    "M100 28 C88 28 80 40 80 65 C80 90 88 102 100 102 L118 102 C126 102 128 92 136 92 L284 92 " +
    "C292 92 294 102 302 102 L320 102 C332 102 340 90 340 65 C340 40 332 28 320 28 L302 28 " +
    "C294 28 292 38 284 38 L136 38 C128 38 126 28 118 28 Z";

  const positions = bandPositions(bands.length);
  const label = bands.length ? `Resistor with bands: ${bands.map((b) => COLORS[b].name).join(", ")}` : "Resistor";

  return (
    <Panel title="Resistor">
      <svg viewBox="0 0 420 130" role="img" aria-label={label} className="mx-auto h-auto w-full max-w-[520px]">
        <defs>
          <clipPath id={clipId}>
            <path d={body} />
          </clipPath>
        </defs>
        <path d="M8 65 H82 M338 65 H412" stroke="#9b9b95" strokeWidth={5} strokeLinecap="round" />
        <path d={body} fill={precision ? "#8fb4dc" : "#dcc49c"} />
        <g clipPath={`url(#${clipId})`}>
          {bands.map((band, i) => (
            <rect key={i} x={positions[i] - 7} y={20} width={14} height={90} fill={COLORS[band].hex} />
          ))}
          {/* A soft highlight along the top gives the body some roundness. */}
          <rect x={80} y={40} width={260} height={8} fill="#ffffff" opacity={0.18} />
        </g>
        <path d={body} fill="none" stroke="rgba(0,0,0,0.28)" strokeWidth={1.2} />
      </svg>
    </Panel>
  );
}

/** x position of each band. The last band (or last two on 6-band) sits apart on the right cap. */
function bandPositions(count: number): number[] {
  if (count === 4) return [150, 180, 210, 300];
  if (count === 5) return [146, 172, 198, 224, 300];
  return [146, 172, 198, 224, 292, 316];
}
