import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { siteContent } from "@/lib/schema";
import { getAdminUser } from "@/lib/session";
import { contentUpdateSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ key: string }> },
) {
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { key } = await params;
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const parsed = contentUpdateSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  try {
    const [updated] = await db
      .update(siteContent)
      .set({ value: parsed.data.value, updatedAt: new Date() })
      .where(eq(siteContent.key, key))
      .returning();
    if (!updated) {
      return NextResponse.json({ error: "Content block not found" }, { status: 404 });
    }
    return NextResponse.json({ content: updated });
  } catch {
    return NextResponse.json({ error: "Could not save the content" }, { status: 500 });
  }
}
