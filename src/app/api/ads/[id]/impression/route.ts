import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { advertisements } from "@/lib/schema";

export const runtime = "nodejs";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const adId = Number(id);
  if (!Number.isInteger(adId) || adId <= 0) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  try {
    await db
      .update(advertisements)
      .set({ impressions: sql`${advertisements.impressions} + 1` })
      .where(eq(advertisements.id, adId));
  } catch {
    // ignore
  }
  return NextResponse.json({ ok: true });
}
