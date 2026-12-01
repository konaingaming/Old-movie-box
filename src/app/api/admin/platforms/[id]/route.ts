import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { platforms } from "@/lib/schema";
import { getAdminUser } from "@/lib/session";
import { platformUpdateSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const platformId = Number(id);
  if (!Number.isInteger(platformId)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const parsed = platformUpdateSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  try {
    const [updated] = await db
      .update(platforms)
      .set(parsed.data)
      .where(eq(platforms.id, platformId))
      .returning();
    if (!updated) {
      return NextResponse.json({ error: "Platform not found" }, { status: 404 });
    }
    return NextResponse.json({ platform: updated });
  } catch {
    return NextResponse.json({ error: "Could not update the platform" }, { status: 500 });
  }
}
