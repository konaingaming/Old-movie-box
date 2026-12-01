import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { advertisements } from "@/lib/schema";

export const runtime = "nodejs";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const adId = Number(id);
  if (!Number.isInteger(adId) || adId <= 0) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  let destination = "/";
  try {
    const [ad] = await db
      .select({ destinationUrl: advertisements.destinationUrl })
      .from(advertisements)
      .where(eq(advertisements.id, adId))
      .limit(1);
    if (ad) {
      const value = ad.destinationUrl;
      if (value.startsWith("/") && !value.startsWith("//")) {
        destination = new URL(value, request.url).toString();
      } else {
        try {
          const url = new URL(value);
          if (url.protocol === "http:" || url.protocol === "https:") {
            destination = url.toString();
          }
        } catch {
          // keep fallback
        }
      }
      await db
        .update(advertisements)
        .set({ clicks: sql`${advertisements.clicks} + 1` })
        .where(eq(advertisements.id, adId));
    }
  } catch {
    // fall through to home
  }

  return NextResponse.redirect(destination, 302);
}
