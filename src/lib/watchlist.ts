"use client";

export interface WatchlistItem {
  id: string;
  title: string;
  year?: number | string;
  poster?: string | null;
  href: string;
  kind: "free" | "online";
}

const KEY = "omb-watchlist-v1";
const EVENT = "omb-watchlist-change";

function safeParse(raw: string | null): WatchlistItem[] {
  if (!raw) return [];
  try {
    const value = JSON.parse(raw) as unknown;
    if (!Array.isArray(value)) return [];
    return value.filter(
      (item): item is WatchlistItem =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as WatchlistItem).id === "string" &&
        typeof (item as WatchlistItem).title === "string" &&
        typeof (item as WatchlistItem).href === "string",
    );
  } catch {
    return [];
  }
}

export function readWatchlist(): WatchlistItem[] {
  if (typeof window === "undefined") return [];
  return safeParse(window.localStorage.getItem(KEY));
}

export function isInWatchlist(id: string): boolean {
  return readWatchlist().some((item) => item.id === id);
}

export function toggleWatchlist(item: WatchlistItem): boolean {
  const current = readWatchlist();
  const exists = current.some((entry) => entry.id === item.id);
  const next = exists
    ? current.filter((entry) => entry.id !== item.id)
    : [{ ...item }, ...current].slice(0, 200);
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    return exists;
  }
  window.dispatchEvent(new Event(EVENT));
  return !exists;
}

export function removeFromWatchlist(id: string) {
  const next = readWatchlist().filter((entry) => entry.id !== id);
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage full or blocked */
  }
  window.dispatchEvent(new Event(EVENT));
}

export function watchlistEventName() {
  return EVENT;
}
