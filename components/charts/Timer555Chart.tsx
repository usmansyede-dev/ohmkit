"use client";

import { useMemo } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { astableWaveform } from "@/lib/calc/timer555";
import { formatEng } from "@/lib/units/engineering";
import { chartTheme } from "./chartTheme";

const Y_LABELS: Record<number, string> = { 0: "0", 1: "Vcc" };

/** Output square wave plus the capacitor voltage swinging between ⅓ and ⅔ Vcc. */
export function Timer555Chart({ r1, r2, c }: { r1: number; r2: number; c: number }) {
  const data = useMemo(() => astableWaveform(r1, r2, c, 3), [r1, r2, c]);

  return (
    <div>
      <div className="mb-2 flex flex-wrap gap-4 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-4 bg-fg" aria-hidden="true" /> Output (pin 3)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-4 bg-accent" aria-hidden="true" /> Capacitor (pins 2, 6)
        </span>
      </div>
      <div className="h-56 w-full" role="img" aria-label="Square wave output with the capacitor voltage charging and discharging between one third and two thirds of Vcc">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 16, bottom: 4, left: -8 }}>
            <CartesianGrid stroke={chartTheme.grid} strokeDasharray="2 4" vertical={false} />
            <XAxis
              dataKey="t"
              type="number"
              domain={[0, "dataMax"]}
              tickFormatter={(t: number) => formatEng(t, "s", { digits: 3 })}
              stroke={chartTheme.axis}
              tick={chartTheme.tick}
              tickLine={false}
              tickCount={6}
            />
            <YAxis
              domain={[0, 1.08]}
              ticks={[0, 1 / 3, 2 / 3, 1]}
              tickFormatter={(v: number) => Y_LABELS[v] ?? (v < 0.5 ? "⅓" : "⅔")}
              stroke={chartTheme.axis}
              tick={chartTheme.tick}
              tickLine={false}
              width={48}
            />
            <Tooltip
              cursor={{ stroke: chartTheme.axis, strokeDasharray: "3 3" }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const p = payload[0].payload as { t: number; out: number; cap: number };
                return (
                  <div className="rounded border border-border bg-surface px-2.5 py-1.5 font-mono text-xs shadow-sm">
                    <p className="text-muted">t = {formatEng(p.t, "s", { digits: 3 })}</p>
                    <p>Out: {p.out ? "high" : "low"}</p>
                    <p>Cap: {(p.cap * 100).toFixed(0)}% Vcc</p>
                  </div>
                );
              }}
            />
            <Line type="linear" dataKey="out" stroke={chartTheme.secondLine} strokeWidth={1.75} dot={false} isAnimationActive={false} />
            <Line type="monotone" dataKey="cap" stroke={chartTheme.line} strokeWidth={2} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
