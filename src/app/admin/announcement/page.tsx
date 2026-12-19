import { db } from "@/lib/db";
import { siteContent } from "@/lib/schema";
import { DEFAULT_CONTENT } from "@/lib/ads";
import { AnnouncementForm, type AnnouncementInitial } from "@/components/admin/announcement-form";

export const dynamic = "force-dynamic";

export default async function AdminAnnouncementPage() {
  const rows = await db.select().from(siteContent).catch(() => []);
  const map: Record<string, string> = {};
  for (const row of rows) map[row.key] = row.value;

  const initial: AnnouncementInitial = {
    active: (map.announcement_active ?? DEFAULT_CONTENT.announcement_active) === "1",
    text: map.announcement_text ?? DEFAULT_CONTENT.announcement_text,
    href: map.announcement_href ?? DEFAULT_CONTENT.announcement_href,
    date: map.announcement_date ?? DEFAULT_CONTENT.announcement_date,
  };

  return <AnnouncementForm initial={initial} />;
}

export const metadata = { title: "Announcement" };