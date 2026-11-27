/**
 * "Recently used calculators": the pure list logic. The part that touches
 * localStorage lives in hooks/useRecent.ts, so this part is easy to test.
 */

export const RECENT_KEY = "ohmkit-recent";
export const RECENT_MAX = 4;

/** Move `href` to the front, remove duplicates, keep at most `max`. */
export function pushRecent(list: string[], href: string, max = RECENT_MAX): string[] {
  return [href, ...list.filter((h) => h !== href)].slice(0, max);
}

/** Read what's stored, ignoring anything broken or unknown (e.g. a removed page). */
export function parseRecent(raw: string | null, known: string[]): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((h): h is string => typeof h === "string" && known.includes(h));
  } catch {
    return [];
  }
}
