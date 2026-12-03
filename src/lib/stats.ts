import { count, countDistinct, desc, gte, sql } from "drizzle-orm";
import { db } from "./db";
import {
  advertisements,
  downloads,
  linkSubmissions,
  visits,
} from "./schema";
import { getPlatformRows, platformFallbackRows } from "./ads";

export interface PlatformStat {
  slug: string;  name: string;
  color: string;
  submissions: number;
  downloads: number;
}

export interface DashboardStats {
  visitors: number;
  pageviews: number;
  downloads: number;
  submissions: number;
  impressions: number;
  clicks: number;
  ctr: number;
  daily: { day: string; label: string; downloads: number; submissions: number }[];
  monthly: { month: string; label: string; downloads: number; submissions: number }[];
  platforms: PlatformStat[];
  recent: {
    id: number;
    platformSlug: string;
    url: string;
    outcome: string;
    createdAt: Date;
  }[];
}

function dayKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const now = new Date();
  const startOfDay = new Date(now);
  startOfDay.setUTCHours(0, 0, 0, 0);

  const dailyStart = new Date(startOfDay);
  dailyStart.setUTCDate(dailyStart.getUTCDate() - 13);

  const monthlyStart = new Date(startOfDay);
  monthlyStart.setUTCDate(1);
  monthlyStart.setUTCMonth(monthlyStart.getUTCMonth() - 5);

  const [visitTotals] = await db
    .select({
      visitors: countDistinct(visits.visitorHash),
      pageviews: count(),
    })
    .from(visits);

  const [downloadTotal] = await db
    .select({ n: count() })
    .from(downloads);

  const [submissionTotal] = await db
    .select({ n: count() })
    .from(linkSubmissions);

  const [adTotals] = await db
    .select({
      impressions: sql<string>`coalesce(sum(${advertisements.impressions}), 0)`,
      clicks: sql<string>`coalesce(sum(${advertisements.clicks}), 0)`,
    })
    .from(advertisements);

  const dailyDownloads = await db
    .select({
      day: sql<string>`to_char(date_trunc('day', ${downloads.createdAt}), 'YYYY-MM-DD')`,
      n: count(),
    })
    .from(downloads)
    .where(gte(downloads.createdAt, dailyStart))
    .groupBy(sql`date_trunc('day', ${downloads.createdAt})`);

  const dailySubs = await db
    .select({
      day: sql<string>`to_char(date_trunc('day', ${linkSubmissions.createdAt}), 'YYYY-MM-DD')`,
      n: count(),
    })
    .from(linkSubmissions)
    .where(gte(linkSubmissions.createdAt, dailyStart))
    .groupBy(sql`date_trunc('day', ${linkSubmissions.createdAt})`);

  const dailyDownloadMap = new Map(dailyDownloads.map((r) => [r.day, Number(r.n)]));
  const dailySubMap = new Map(dailySubs.map((r) => [r.day, Number(r.n)]));

  const daily: DashboardStats["daily"] = [];
  for (let i = 13; i >= 0; i -= 1) {
    const date = new Date(startOfDay);
    date.setUTCDate(date.getUTCDate() - i);
    const key = dayKey(date);
    daily.push({
      day: key,
      label: key.slice(5),
      downloads: dailyDownloadMap.get(key) ?? 0,
      submissions: dailySubMap.get(key) ?? 0,
    });
  }

  const monthlyDownloads = await db
    .select({
      month: sql<string>`to_char(date_trunc('month', ${downloads.createdAt}), 'YYYY-MM')`,
      n: count(),
    })
    .from(downloads)
    .where(gte(downloads.createdAt, monthlyStart))
    .groupBy(sql`date_trunc('month', ${downloads.createdAt})`);

  const monthlySubs = await db
    .select({
      month: sql<string>`to_char(date_trunc('month', ${linkSubmissions.createdAt}), 'YYYY-MM')`,
      n: count(),
    })
    .from(linkSubmissions)
    .where(gte(linkSubmissions.createdAt, monthlyStart))
    .groupBy(sql`date_trunc('month', ${linkSubmissions.createdAt})`);

  const monthlyDownloadMap = new Map(monthlyDownloads.map((r) => [r.month, Number(r.n)]));
  const monthlySubMap = new Map(monthlySubs.map((r) => [r.month, Number(r.n)]));

  const monthly: DashboardStats["monthly"] = [];
  for (let i = 5; i >= 0; i -= 1) {
    const date = new Date(monthlyStart);
    date.setUTCMonth(date.getUTCMonth() + (5 - i));
    const key = date.toISOString().slice(0, 7);
    monthly.push({
      month: key,
      label: new Date(`${key}-01T00:00:00Z`).toLocaleString("en", {
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }),
      downloads: monthlyDownloadMap.get(key) ?? 0,
      submissions: monthlySubMap.get(key) ?? 0,
    });
  }

  const subByPlatform = await db
    .select({ slug: linkSubmissions.platformSlug, n: count() })
    .from(linkSubmissions)
    .groupBy(linkSubmissions.platformSlug);

  const downByPlatform = await db
    .select({ slug: downloads.platformSlug, n: count() })
    .from(downloads)
    .groupBy(downloads.platformSlug);

  const subMap = new Map(subByPlatform.map((r) => [r.slug, Number(r.n)]));
  const downMap = new Map(downByPlatform.map((r) => [r.slug, Number(r.n)]));

  const platformRows = (await getPlatformRows()) ?? platformFallbackRows();
  const platforms: PlatformStat[] = platformRows
    .map((row) => ({
      slug: row.slug,
      name: row.name,
      color: row.brandColor,
      submissions: subMap.get(row.slug) ?? 0,
      downloads: downMap.get(row.slug) ?? 0,
    }))
    .sort((a, b) => b.submissions + b.downloads - (a.submissions + a.downloads));

  const recent = await db
    .select({
      id: linkSubmissions.id,
      platformSlug: linkSubmissions.platformSlug,
      url: linkSubmissions.url,
      outcome: linkSubmissions.outcome,
      createdAt: linkSubmissions.createdAt,
    })
    .from(linkSubmissions)
    .orderBy(desc(linkSubmissions.createdAt))
    .limit(8);

  const impressions = Number(adTotals?.impressions ?? 0);
  const clicks = Number(adTotals?.clicks ?? 0);

  return {
    visitors: Number(visitTotals?.visitors ?? 0),
    pageviews: Number(visitTotals?.pageviews ?? 0),
    downloads: Number(downloadTotal?.n ?? 0),
    submissions: Number(submissionTotal?.n ?? 0),
    impressions,
    clicks,
    ctr: impressions > 0 ? Math.round((clicks / impressions) * 10000) / 100 : 0,
    daily,
    monthly,
    platforms,
    recent,
  };
}

export interface PublicStats {
  visitors: number;
  downloads: number;
  submissions: number;
}

export async function getPublicStats(): Promise<PublicStats> {
  const [visitorRow] = await db
    .select({ n: countDistinct(visits.visitorHash) })
    .from(visits);
  const [downloadRow] = await db.select({ n: count() }).from(downloads);
  const [submissionRow] = await db.select({ n: count() }).from(linkSubmissions);

  return {
    visitors: Number(visitorRow?.n ?? 0),
    downloads: Number(downloadRow?.n ?? 0),
    submissions: Number(submissionRow?.n ?? 0),
  };
}
