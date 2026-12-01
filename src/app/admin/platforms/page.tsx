import { asc } from "drizzle-orm";
import { db } from "@/lib/db";
import { platforms } from "@/lib/schema";
import { platformFallbackRows } from "@/lib/ads";
import { PlatformsManager, type AdminPlatform } from "@/components/admin/platforms-manager";

export const dynamic = "force-dynamic";

export default async function AdminPlatformsPage() {
  let rows = await db.select().from(platforms).orderBy(asc(platforms.sortOrder));
  if (rows.length === 0) {
    await db.insert(platforms).values(
      platformFallbackRows().map((row) => ({
        slug: row.slug,
        name: row.name,
        brandColor: row.brandColor,
        enabled: row.enabled,
        sortOrder: row.sortOrder,
        downloadPolicy: row.downloadPolicy,
        policyNote: row.policyNote,
      })),
    );
    rows = await db.select().from(platforms).orderBy(asc(platforms.sortOrder));
  }

  const initial: AdminPlatform[] = rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    brandColor: row.brandColor,
    enabled: row.enabled,
    sortOrder: row.sortOrder,
    downloadPolicy: row.downloadPolicy,
    policyNote: row.policyNote,
  }));

  return <PlatformsManager initial={initial} />;
}
