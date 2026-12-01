import type { HistoryEntry } from "./types";

const KEY = "udp_history_v1";
const MAX = 30;

export const HISTORY_EVENT = "udp-history-change";

export function loadHistory(): HistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is HistoryEntry =>
        !!item &&
        typeof item === "object" &&
        typeof (item as HistoryEntry).id === "string" &&
        typeof (item as HistoryEntry).title === "string",
    );
  } catch {
    return [];
  }
}

function persist(entries: HistoryEntry[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(entries.slice(0, MAX)));
  } catch {
    // storage full or unavailable
  }
  window.dispatchEvent(new Event(HISTORY_EVENT));
}

export function addHistory(entry: Omit<HistoryEntry, "id" | "at">) {
  const entries = loadHistory();
  const next: HistoryEntry = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    at: Date.now(),
  };
  persist([next, ...entries.filter((e) => e.url !== entry.url)].slice(0, MAX));
}

export function clearHistory() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
  window.dispatchEvent(new Event(HISTORY_EVENT));
}
