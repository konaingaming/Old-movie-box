import { and, asc, eq, gte, isNull, lte, or } from "drizzle-orm";
import { db } from "./db";
import { advertisements, platforms, siteContent } from "./schema";
import { PLATFORMS } from "./platforms";

export type AdRow = typeof advertisements.$inferSelect;

export async function getActiveAds(position: string): Promise<AdRow[]> {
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
}

export async function getPlatformRows() {
  try {
    const rows = await db.select().from(platforms).orderBy(asc(platforms.sortOrder));
    return rows.length ? rows : null;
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
  contact_email: "support@ultradownload.pro",
};

export async function getSiteContent(): Promise<Record<string, string>> {
  try {
    const rows = await db.select().from(siteContent);
    const map: Record<string, string> = { ...DEFAULT_CONTENT };
    for (const row of rows) map[row.key] = row.value;
    return map;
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
