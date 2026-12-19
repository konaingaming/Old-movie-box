import { and, asc, eq, gte, isNull, lte, or } from "drizzle-orm";
import { db } from "./db";
import { advertisements, platforms, siteContent } from "./schema";
import { PLATFORMS } from "./platforms";

export type AdRow = typeof advertisements.$inferSelect;

/**
 * Tiny per-instance TTL cache. Reading the same rows on every request opens far
 * more database connections than the serverless function can afford, and a
 * failed cold-start query is what makes pages fail with a 502.
 */
type CacheEntry<T> = { value: T; expiresAt: number };

const shortCache = new Map<string, CacheEntry<unknown>>();

/**
 * Hard cap on how long a page will wait for the database. A cold Neon compute
 * can take longer than the serverless function timeout, which turns a slow
 * query into a crashed function (Netlify 502). Timing out and rendering the
 * built-in fallbacks is always better than crashing.
 */
function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`database timeout after ${ms}ms`)), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

async function cached<T>(key: string, ttlMs: number, load: () => Promise<T>): Promise<T> {
  const hit = shortCache.get(key);
  if (hit && hit.expiresAt > Date.now()) return hit.value as T;
  const value = await withTimeout(load(), 4_000);
  shortCache.set(key, { value, expiresAt: Date.now() + ttlMs });
  return value;
}

/**
 * Without a database URL every query would try to reach a local Postgres and
 * slow each request down. Skip straight to the bundled fallbacks instead.
 */
export function hasDatabase(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

/** Never throw: a broken query should hide an ad, not break the page. */
export async function getActiveAds(position: string): Promise<AdRow[]> {
  if (!hasDatabase()) return [];
  try {
    return await cached(`ads:${position}`, 30_000, () => {
      const now = new Date();
      return db
        .select()
        .from(advertisements)
        .where(
          and(
            eq(advertisements.position, position),
            eq(advertisements.status, "approved"),
            eq(advertisements.enabled, true),
            or(isNull(advertisements.startDate), lte(advertisements.startDate, now)),
            or(isNull(advertisements.endDate), gte(advertisements.endDate, now)),
          ),
        )
        .orderBy(asc(advertisements.id));
    });
  } catch {
    return [];
  }
}

export async function getPlatformRows() {
  if (!hasDatabase()) return null;
  try {
    return await cached("platforms", 60_000, async () => {
      const rows = await db.select().from(platforms).orderBy(asc(platforms.sortOrder));
      return rows.length ? rows : null;
    });
  } catch {
    return null;
  }
}

export async function getPlatformOverrides() {
  const rows = await getPlatformRows();
  const map = new Map<string, { policy: string; policyNote: string | null; enabled: boolean }>();
  for (const row of rows ?? []) {
    map.set(row.slug, {
      policy: row.downloadPolicy,
      policyNote: row.policyNote,
      enabled: row.enabled,
    });
  }
  return map;
}

export const DEFAULT_CONTENT: Record<string, string> = {
  hero_title_1: "Know your platforms.",
  hero_title_2: "Stay on the right side.",
  hero_subtitle:
    "A clear guide to the major media platforms: what each one allows, what it does not, and where you can legally watch and download free content.",
  footer_note: "Download only content you own or have permission to use.",
  contact_email: "oldmoviebox1@gmail.com",
  announcement_active: "1",
  announcement_text: "Avengers: Doomsday — in cinemas in 2 days!",
  announcement_href: "/trending/avengers-doomsday",
  announcement_date: "2026-12-21",
};

export async function getSiteContent(): Promise<Record<string, string>> {
  if (!hasDatabase()) return { ...DEFAULT_CONTENT };
  try {
    return await cached("site-content", 60_000, async () => {
      const rows = await db.select().from(siteContent);
      const map: Record<string, string> = { ...DEFAULT_CONTENT };
      for (const row of rows) map[row.key] = row.value;
      return map;
    });
  } catch {
    return { ...DEFAULT_CONTENT };
  }
}

export function platformFallbackRows() {
  return PLATFORMS.map((p, index) => ({
    id: index + 1,
    slug: p.slug,
    name: p.name,
    brandColor: p.brandColor,
    enabled: true,
    sortOrder: index,
    downloadPolicy: p.policy,
    policyNote: p.policyNote,
    createdAt: new Date(),
  }));
}
