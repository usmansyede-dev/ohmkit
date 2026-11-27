"use client";

import { useCallback, useSyncExternalStore } from "react";

export type Theme = "light" | "dark";
export const THEME_KEY = "ohmkit-theme";

/**
 * The current theme is stored on <html data-theme="...">, set by the script in
 * app/layout.tsx. This hook reads that attribute and re-renders when it changes.
 */
export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getTheme, () => null);

  const setTheme = useCallback((next: Theme) => {
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Storage blocked: the theme still changes for this visit.
    }
  }, []);

  return { theme, setTheme };
}

function getTheme(): Theme {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}
