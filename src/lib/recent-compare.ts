/**
 * Recently-compared GPU persistence (localStorage).
 * Stores GPU slugs most-recent-first so the Compare selectors can surface them
 * before the full list on focus. Mirrors the currency-context persistence
 * pattern: namespaced key, validated reads, all access wrapped in try/catch.
 */

const RECENT_KEY = "gpuvalue:recentCompare";
const RECENT_CAP = 8;

/** Returns recently-compared GPU slugs, most recent first (capped, validated). */
export function getRecentCompare(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((s): s is string => typeof s === "string")
      .slice(0, RECENT_CAP);
  } catch {
    return [];
  }
}

/** Records the given slugs at the front of the recent list (deduped, capped). */
export function pushRecentCompare(slugs: string[]): void {
  try {
    const fresh = slugs.filter((s) => typeof s === "string" && s.length > 0);
    if (fresh.length === 0) return;
    const existing = getRecentCompare().filter((s) => !fresh.includes(s));
    const next = [...fresh, ...existing].slice(0, RECENT_CAP);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    /* ignore quota / unavailable storage */
  }
}
