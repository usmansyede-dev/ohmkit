"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";

/**
 * Calculator inputs that live in the URL query string, so any result can be
 * shared as a link: /led-resistor?vs=9&i=15m
 *
 * How it works:
 * 1. On first load, values come from the URL (or `defaults` if not in the URL).
 * 2. When the user types, the new values are kept in React state.
 * 3. Shortly after typing stops, the URL is updated with history.replaceState
 *    (no page reload, no new history entry for every key press).
 *
 * `defaults` must be defined outside the component so it doesn't change on
 * every render.
 */
export function useUrlState<T extends Record<string, string>>(defaults: T) {
  // useSyncExternalStore is React's way to read from something outside React
  // (here: the address bar). On the server there is no URL, so it returns null
  // and we render the defaults; the browser then fills in the real values.
  const search = useSyncExternalStore(subscribeToUrl, getSearch, getServerSearch);
  const fromUrl = useMemo(() => readParams(search, defaults), [search, defaults]);

  // null until the user changes something; after that, the user's values win.
  const [edits, setEdits] = useState<T | null>(null);
  const state = edits ?? fromUrl;

  const update = useCallback(
    (patch: Partial<T>) => setEdits((previous) => ({ ...(previous ?? fromUrl), ...patch })),
    [fromUrl],
  );

  const reset = useCallback(() => setEdits({ ...defaults }), [defaults]);

  // Write to the URL after the user pauses (browsers limit how often
  // replaceState can be called, so we don't call it on every key press).
  useEffect(() => {
    if (!edits) return;
    const timer = window.setTimeout(() => {
      const query = toQuery(edits, defaults);
      const url = query ? `${window.location.pathname}?${query}` : window.location.pathname;
      window.history.replaceState(window.history.state, "", url);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [edits, defaults]);

  return [state, update, reset] as const;
}

/** Only values that differ from the defaults go into the URL, to keep links short. */
export function toQuery<T extends Record<string, string>>(state: T, defaults: T): string {
  const params = new URLSearchParams();
  for (const key of Object.keys(defaults)) {
    if (state[key] !== defaults[key]) params.set(key, state[key]);
  }
  return params.toString();
}

function readParams<T extends Record<string, string>>(search: string | null, defaults: T): T {
  if (!search) return defaults;
  const params = new URLSearchParams(search);
  const result: Record<string, string> = { ...defaults };
  for (const key of Object.keys(defaults)) {
    const value = params.get(key);
    if (value !== null) result[key] = value;
  }
  return result as T;
}

function subscribeToUrl(onChange: () => void) {
  window.addEventListener("popstate", onChange); // back/forward buttons
  return () => window.removeEventListener("popstate", onChange);
}
const getSearch = () => window.location.search;
const getServerSearch = () => null;
