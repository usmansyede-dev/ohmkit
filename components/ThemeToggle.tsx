"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const next = theme === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
      className="ml-1 flex size-8 items-center justify-center rounded text-muted transition-colors hover:bg-surface-2 hover:text-fg"
    >
      {/* Before the browser has read the theme (theme === null) show nothing, to avoid a wrong icon. */}
      {theme === "dark" && <Sun size={16} aria-hidden="true" />}
      {theme === "light" && <Moon size={16} aria-hidden="true" />}
    </button>
  );
}
