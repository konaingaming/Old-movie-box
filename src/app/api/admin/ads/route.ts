import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { advertisements } from "@/lib/schema";
import { getAdminUser } from "@/lib/session";
import { adInputSchema, httpUrl, safeDestination } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = adInputSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }
  const input = parsed.data;
  const destination = safeDestination(input.destinationUrl);
  if (!destination) {
    return NextResponse.json({ error: "Enter a valid destination URL" }, { status: 400 });
  }

  const imageUrl = input.imageUrl?.trim() || null;
  if (imageUrl && !imageUrl.startsWith("/api/images/") && !httpUrl(imageUrl)) {
    return NextResponse.json({ error: "Image URL must be a valid link or upload" }, { status: 400 });
  }

  try {
    const [created] = await db
      .insert(advertisements)
      .values({
        title: input.title,
        description: input.description ?? null,
        imageUrl,
        destinationUrl: destination,
        position: input.position,
        html: input.html?.trim() || null,
        status: input.status ?? "approved",
        enabled: input.enabled ?? true,
        startDate: input.startDate ? new Date(input.startDate) : null,
        endDate: input.endDate ? new Date(input.endDate) : null,
      })
      .returning();
    return NextResponse.json({ ad: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not save the advertisement" }, { status: 500 });
  }
}
