import posters from "./trending-posters.json";

/**
 * Poster artwork for curated trending films. Resolved once from Wikipedia and
 * committed as JSON so pages never call an external API at render time.
 */
const POSTERS = posters as Record<string, string>;

export function trendingPoster(id: string): string | null {
  return POSTERS[id] ?? null;
}

export function hasPoster(id: string): boolean {
  return Boolean(POSTERS[id]);
}
