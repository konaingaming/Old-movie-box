import { asc } from "drizzle-orm";
import { db } from "@/lib/db";
import { siteContent } from "@/lib/schema";
import { DEFAULT_CONTENT } from "@/lib/ads";
import { ContentEditor, type ContentRow } from "@/components/admin/content-editor";

export const dynamic = "force-dynamic";

const LABELS: Record<string, string> = {
  hero_title_1: "Hero title — first line",
  hero_title_2: "Hero title — highlighted line",
  hero_subtitle: "Hero subtitle",
  footer_note: "Footer note",
  contact_email: "Contact email",
};

const ORDER = [
  "hero_title_1",
  "hero_title_2",
  "hero_subtitle",
  "footer_note",
  "contact_email",
];

export default async function AdminContentPage() {
  let rows = await db.select().from(siteContent);
  if (rows.length === 0) {
    await db.insert(siteContent).values(
      ORDER.map((key) => ({
        key,
        label: LABELS[key] ?? key,
        value: DEFAULT_CONTENT[key] ?? "",
        kind: "text",
      })),
    );
    rows = await db.select().from(siteContent);
  }

  rows.sort(
    (a, b) => ORDER.indexOf(a.key) - ORDER.indexOf(b.key) || a.key.localeCompare(b.key),
  );

  const initial: ContentRow[] = rows.map((row) => ({
    key: row.key,
    label: LABELS[row.key] ?? row.label ?? row.key,
    value: row.value,
    kind: row.kind,
  }));

  return <ContentEditor initial={initial} />;
}

export const metadata = { title: "Content" };
