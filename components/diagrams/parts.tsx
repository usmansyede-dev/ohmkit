/**
 * Schematic symbols drawn as SVG. Each one is a tiny React component that
 * takes coordinates, so a diagram is just a list of parts and wires:
 *
 *   <Wire d="M20 40 H120" />
 *   <ResistorH x1={120} x2={200} y={40} />
 *
 * Strokes use currentColor, so the diagram follows the text colour and works
 * in light and dark mode. Values are drawn in the accent colour.
 */
import type { ReactNode, SVGProps } from "react";

const STROKE = 1.6;

/** Outer <svg> with sensible defaults. `label` is read by screen readers. */
export function Schematic({
  width,
  height,
  label,
  children,
  className = "",
}: {
  width: number;
  height: number;
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={label}
      className={`h-auto w-full font-mono text-fg ${className}`}
      style={{ maxHeight: height * 1.25 }}
    >
      {children}
    </svg>
  );
}

/** Any wire: an SVG path like "M10 10 H100 V50". */
export function Wire({ d }: { d: string }) {
  return <path d={d} fill="none" stroke="currentColor" strokeWidth={STROKE} strokeLinejoin="round" />;
}

/** Junction dot where wires connect. */
export function Dot({ x, y }: { x: number; y: number }) {
  return <circle cx={x} cy={y} r={3} fill="currentColor" />;
}

type TextProps = {
  x: number;
  y: number;
  children: ReactNode;
  anchor?: "start" | "middle" | "end";
  /** "name" = R1, Vin...  "value" = 4.7 kΩ (accent)  "muted" = secondary note */
  tone?: "name" | "value" | "muted";
  size?: number;
} & Omit<SVGProps<SVGTextElement>, "x" | "y">;

export function Label({ x, y, children, anchor = "middle", tone = "name", size = 13, ...rest }: TextProps) {
  const fill = { name: "fill-fg", value: "fill-accent", muted: "fill-muted" }[tone];
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      dominantBaseline="middle"
      fontSize={size}
      className={fill}
      fontWeight={tone === "value" ? 500 : 400}
      {...rest}
    >
      {children}
    </text>
  );
}

const R_LEN = 46; // resistor body length
const R_W = 16; // resistor body width

/** Horizontal resistor (IEC rectangle) between x1 and x2 at height y. */
export function ResistorH({ x1, x2, y }: { x1: number; x2: number; y: number }) {
  const mid = (x1 + x2) / 2;
  return (
    <g>
      <Wire d={`M${x1} ${y} H${mid - R_LEN / 2} M${mid + R_LEN / 2} ${y} H${x2}`} />
      <rect
        x={mid - R_LEN / 2}
        y={y - R_W / 2}
        width={R_LEN}
        height={R_W}
        className="fill-surface"
        stroke="currentColor"
        strokeWidth={STROKE}
      />
    </g>
  );
}

/** Vertical resistor between y1 and y2 at x. */
export function ResistorV({ x, y1, y2 }: { x: number; y1: number; y2: number }) {
  const mid = (y1 + y2) / 2;
  return (
    <g>
      <Wire d={`M${x} ${y1} V${mid - R_LEN / 2} M${x} ${mid + R_LEN / 2} V${y2}`} />
      <rect
        x={x - R_W / 2}
        y={mid - R_LEN / 2}
        width={R_W}
        height={R_LEN}
        className="fill-surface"
        stroke="currentColor"
        strokeWidth={STROKE}
      />
    </g>
  );
}

/** Vertical capacitor: two plates. */
export function CapacitorV({ x, y1, y2 }: { x: number; y1: number; y2: number }) {
  const mid = (y1 + y2) / 2;
  const gap = 5;
  return (
    <g>
      <Wire d={`M${x} ${y1} V${mid - gap} M${x} ${mid + gap} V${y2}`} />
      <path d={`M${x - 15} ${mid - gap} H${x + 15} M${x - 15} ${mid + gap} H${x + 15}`} stroke="currentColor" strokeWidth={2.4} />
    </g>
  );
}

/** Vertical battery / DC source, positive terminal at the top (long plate). */
export function BatteryV({ x, y1, y2 }: { x: number; y1: number; y2: number }) {
  const mid = (y1 + y2) / 2;
  return (
    <g>
      <Wire d={`M${x} ${y1} V${mid - 5} M${x} ${mid + 5} V${y2}`} />
      <path d={`M${x - 16} ${mid - 5} H${x + 16}`} stroke="currentColor" strokeWidth={STROKE} />
      <path d={`M${x - 8} ${mid + 5} H${x + 8}`} stroke="currentColor" strokeWidth={3.5} />
      <Label x={x + 22} y={mid - 13} size={12} tone="muted">
        +
      </Label>
    </g>
  );
}

/** Ground symbol hanging below (x, y). */
export function Ground({ x, y }: { x: number; y: number }) {
  return (
    <g stroke="currentColor" strokeWidth={STROKE}>
      <path d={`M${x} ${y} V${y + 8}`} />
      <path d={`M${x - 12} ${y + 8} H${x + 12} M${x - 7} ${y + 13} H${x + 7} M${x - 2.5} ${y + 18} H${x + 2.5}`} />
    </g>
  );
}

/** Small arrowhead showing conventional current direction. */
export function CurrentArrow({ x, y, direction }: { x: number; y: number; direction: "right" | "left" | "down" | "up" }) {
  const rotate = { right: 0, down: 90, left: 180, up: 270 }[direction];
  return <path d="M-5 -4 L4 0 L-5 4 Z" transform={`translate(${x} ${y}) rotate(${rotate})`} className="fill-accent" />;
}

/**
 * Horizontal LED pointing right (anode left, cathode right), with two light
 * arrows. `color` fills the triangle so the LED looks like the chosen colour.
 */
export function LedH({ x1, x2, y, color }: { x1: number; x2: number; y: number; color: string }) {
  const mid = (x1 + x2) / 2;
  const half = 11;
  return (
    <g>
      <Wire d={`M${x1} ${y} H${mid - half} M${mid + half} ${y} H${x2}`} />
      <path
        d={`M${mid - half} ${y - 12} L${mid + half} ${y} L${mid - half} ${y + 12} Z`}
        fill={color}
        fillOpacity={0.85}
        stroke="currentColor"
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />
      <path d={`M${mid + half} ${y - 12} V${y + 12}`} stroke="currentColor" strokeWidth={STROKE} />
      {/* Emitted light */}
      <g stroke="currentColor" strokeWidth={1.2} fill="none">
        <path d={`M${mid - 1} ${y - 16} l8 -9 m-5 0 h5 v5`} />
        <path d={`M${mid + 7} ${y - 14} l8 -9 m-5 0 h5 v5`} />
      </g>
    </g>
  );
}
