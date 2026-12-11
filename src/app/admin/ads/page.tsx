import { desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { advertisements } from "@/lib/schema";
import { AdsManager, type AdminAd } from "@/components/admin/ads-manager";

export const dynamic = "force-dynamic";

export default async function AdminAdsPage() {
  const rows = await db
    .select()
    .from(advertisements)
    .orderBy(desc(advertisements.id));

  const initialAds: AdminAd[] = rows.map((row) => ({
    id: row.id,
    title: row.title,
    description: row.description,
    imageUrl: row.imageUrl,
    destinationUrl: row.destinationUrl,
    position: row.position,
    html: row.html,
    status: row.status,
    requesterName: row.requesterName,
    requesterEmail: row.requesterEmail,
    enabled: row.enabled,
    startDate: row.startDate ? row.startDate.toISOString() : null,
    endDate: row.endDate ? row.endDate.toISOString() : null,
    impressions: row.impressions,
    clicks: row.clicks,
    createdAt: row.createdAt.toISOString(),
  }));

  return <AdsManager initialAds={initialAds} />;
}
