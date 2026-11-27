"use client";

import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import { CALCULATORS } from "@/lib/calculators";
import { parseRecent, pushRecent, RECENT_KEY } from "@/lib/recent";

const KNOWN = CALCULATORS.map((c) => c.href);
const CHANGE_EVENT = "ohmkit-recent-change";

/** The list of recently used calculator URLs, newest first (empty on the server). */
export function useRecent(): string[] {
  const raw = useSyncExternalStore(subscribe, readRaw, () => null);
  return useMemo(() => parseRecent(raw, KNOWN), [raw]);
}

/** Call from a calculator page to put it at the top of the recent list. */
export function useRecordVisit(href: string) {
  const record = useCallback(() => {
    try {
      const next = pushRecent(parseRecent(readRaw(), KNOWN), href);
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(CHANGE_EVENT));
    } catch {
      // localStorage can be blocked (private mode, strict settings). Not worth breaking the page.
    }
  }, [href]);

  useEffect(record, [record]);
}

function readRaw(): string | null {
  try {
    return localStorage.getItem(RECENT_KEY);
  } catch {
    return null;
  }
}

function subscribe(onChange: () => void) {
  // "storage" fires when another tab changes it; our own event covers this tab.
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}
