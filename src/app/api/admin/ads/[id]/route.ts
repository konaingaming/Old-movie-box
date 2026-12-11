import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { advertisements } from "@/lib/schema";
import { getAdminUser } from "@/lib/session";
import { adInputSchema, httpUrl, safeDestination } from "@/lib/validation";

export const runtime = "nodejs";

async function guard() {
  const admin = await getAdminUser();
  return admin ? null : NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const denied = await guard();
  if (denied) return denied;

  const { id } = await params;
  const adId = Number(id);
  if (!Number.isInteger(adId)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = adInputSchema.partial().safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }
  const input = parsed.data;

  const patch: Partial<typeof advertisements.$inferInsert> = {};
  if (input.title !== undefined) patch.title = input.title;
  if (input.description !== undefined) patch.description = input.description ?? null;
  if (input.position !== undefined) patch.position = input.position;
  if (input.html !== undefined) patch.html = input.html?.trim() || null;
  if (input.status !== undefined) patch.status = input.status;
  if (input.enabled !== undefined) patch.enabled = input.enabled;
  if (input.startDate !== undefined) {
    patch.startDate = input.startDate ? new Date(input.startDate) : null;
  }
  if (input.endDate !== undefined) {
    patch.endDate = input.endDate ? new Date(input.endDate) : null;
  }
  if (input.imageUrl !== undefined) {
    const imageUrl = input.imageUrl?.trim() || null;
    if (imageUrl && !imageUrl.startsWith("/api/images/") && !httpUrl(imageUrl)) {
      return NextResponse.json({ error: "Invalid image URL" }, { status: 400 });
    }
    patch.imageUrl = imageUrl;
  }
  if (input.destinationUrl !== undefined) {
    const destination = safeDestination(input.destinationUrl);
    if (!destination) {
      return NextResponse.json({ error: "Invalid destination URL" }, { status: 400 });
    }
    patch.destinationUrl = destination;
  }
  patch.updatedAt = new Date();

  try {
    const [updated] = await db
      .update(advertisements)
      .set(patch)
      .where(eq(advertisements.id, adId))
      .returning();
    if (!updated) {
      return NextResponse.json({ error: "Advertisement not found" }, { status: 404 });
    }
    return NextResponse.json({ ad: updated });
  } catch {
    return NextResponse.json({ error: "Could not update the advertisement" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const denied = await guard();
  if (denied) return denied;

  const { id } = await params;
  const adId = Number(id);
  if (!Number.isInteger(adId)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  try {
    await db.delete(advertisements).where(eq(advertisements.id, adId));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not delete the advertisement" }, { status: 500 });
  }
}
