/**
 * Shared chart styling. Recharts accepts CSS variables as colours, so the
 * charts switch with light/dark mode automatically.
 */
export const chartTheme = {
  grid: "var(--border)",
  axis: "var(--muted)",
  line: "var(--accent)",
  secondLine: "var(--fg)",
  tick: { fontSize: 11, fontFamily: "var(--font-mono-face)", fill: "var(--muted)" },
};
