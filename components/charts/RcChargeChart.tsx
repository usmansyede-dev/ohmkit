"use client";

import { useMemo } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { chargeFraction, chargingCurve } from "@/lib/calc/rcTimeConstant";
import { formatEng } from "@/lib/units/engineering";
import { chartTheme } from "./chartTheme";

const MARKS = [1, 2, 3, 4, 5];

/**
 * Capacitor charge (%) against time. The x axis is in multiples of τ, so the
 * curve always has the same shape; the real time is printed under each tick.
 */
export function RcChargeChart({ tau, vs }: { tau: number; vs: number }) {
  const data = useMemo(() => chargingCurve(vs), [vs]);

  return (
    <div className="h-64 w-full" role="img" aria-label="Charging curve: 63% at 1τ, 86% at 2τ, 95% at 3τ, 98% at 4τ, 99% at 5τ">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 22, right: 18, bottom: 14, left: -8 }}>
          <CartesianGrid stroke={chartTheme.grid} strokeDasharray="2 4" vertical={false} />
          <XAxis
            dataKey="t"
            type="number"
            domain={[0, 5]}
            ticks={[0, ...MARKS]}
            stroke={chartTheme.axis}
            tickLine={false}
            interval={0}
            tick={(props) => <TimeTick {...props} tau={tau} />}
          />
          <YAxis
            domain={[0, 100]}
            ticks={[0, 25, 50, 75, 100]}
            tickFormatter={(v: number) => `${v}%`}
            stroke={chartTheme.axis}
            tick={chartTheme.tick}
            tickLine={false}
            width={48}
          />
          <Tooltip
            cursor={{ stroke: chartTheme.axis, strokeDasharray: "3 3" }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const point = payload[0].payload as { t: number; v: number; percent: number };
              return (
                <div className="rounded border border-border bg-surface px-2.5 py-1.5 font-mono text-xs shadow-sm">
                  <p className="text-muted">
                    {point.t.toFixed(2)}τ = {formatEng(point.t * tau, "s", { digits: 3 })}
                  </p>
                  <p>
                    {point.percent.toFixed(1)}% · {formatEng(point.v, "V", { digits: 3 })}
                  </p>
                </div>
              );
            }}
          />
          {MARKS.map((n) => (
            <ReferenceLine key={n} x={n} stroke={chartTheme.grid} strokeDasharray="3 3" />
          ))}
          <Line type="monotone" dataKey="percent" stroke={chartTheme.line} strokeWidth={2} dot={false} isAnimationActive={false} />
          {MARKS.map((n) => (
            <ReferenceDot
              key={n}
              x={n}
              y={chargeFraction(n) * 100}
              r={3.5}
              fill={chartTheme.line}
              stroke="var(--surface)"
              strokeWidth={1.5}
              label={{
                value: `${Math.round(chargeFraction(n) * 100)}%`,
                position: n === 1 ? "left" : "top",
                offset: 8,
                fontSize: 11,
                fontFamily: "var(--font-mono-face)",
                fill: "var(--fg)",
              }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Two-line tick: "2τ" and the real time under it. */
function TimeTick({ x, y, payload, tau }: { x?: number | string; y?: number | string; payload?: { value: number }; tau: number }) {
  const value = payload?.value ?? 0;
  return (
    <g transform={`translate(${x},${y})`}>
      <text dy={12} textAnchor="middle" fontSize={11} fontFamily="var(--font-mono-face)" fill="var(--fg)">
        {value === 0 ? "0" : `${value}τ`}
      </text>
      {value > 0 && (
        <text dy={26} textAnchor="middle" fontSize={10} fontFamily="var(--font-mono-face)" fill="var(--muted)">
          {formatEng(value * tau, "s", { digits: 3 })}
        </text>
      )}
    </g>
  );
}
