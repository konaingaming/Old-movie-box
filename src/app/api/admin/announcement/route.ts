import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { siteContent } from "@/lib/schema";
import { getAdminUser } from "@/lib/session";
import { announcementSchema } from "@/lib/validation";

export const runtime = "nodejs";

const KEYS = {
  active: "announcement_active",
  text: "announcement_text",
  href: "announcement_href",
  date: "announcement_date",
} as const;

const LABELS: Record<string, string> = {
  announcement_active: "Release banner — enabled",
  announcement_text: "Release banner — text",
  announcement_href: "Release banner — link",
  announcement_date: "Release banner — date",
};

export async function PUT(request: Request) {
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const parsed = announcementSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const values: Record<string, string> = {
    [KEYS.active]: parsed.data.active ? "1" : "0",
    [KEYS.text]: parsed.data.text,
    [KEYS.href]: parsed.data.href,
    [KEYS.date]: parsed.data.date,
  };

  try {
    for (const [key, value] of Object.entries(values)) {
      await db
        .insert(siteContent)
        .values({ key, label: LABELS[key] ?? key, value, kind: "text" })
        .onConflictDoUpdate({
          target: siteContent.key,
          set: { value, label: LABELS[key] ?? key, updatedAt: sql`now()` },
        });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not save the announcement" }, { status: 500 });
  }
}