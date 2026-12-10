import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { accessCodes } from "@/lib/schema";
import { getAdminUser } from "@/lib/session";
import { accessPlanById } from "@/lib/plans";
import { generateAccessCode } from "@/lib/access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const codes = await db.select().from(accessCodes).orderBy(desc(accessCodes.id)).limit(200);
  return NextResponse.json({ codes });
}

export async function POST(request: Request) {
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let raw: { planId?: unknown; count?: unknown; maxUses?: unknown; note?: unknown; expiresInDays?: unknown };
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const planId = typeof raw.planId === "string" ? raw.planId : "";
  const plan = accessPlanById(planId);
  if (!plan) return NextResponse.json({ error: "Choose a valid pass" }, { status: 400 });

  const count = Math.min(Math.max(Number(raw.count) || 1, 1), 25);
  const maxUses = Math.min(Math.max(Number(raw.maxUses) || 1, 1), 1000);
  const note = typeof raw.note === "string" ? raw.note.trim().slice(0, 200) || null : null;
  const expiresInDays = Number(raw.expiresInDays);
  const expiresAt =
    Number.isFinite(expiresInDays) && expiresInDays > 0
      ? new Date(Date.now() + Math.min(expiresInDays, 3650) * 86_400_000)
      : null;

  const values = Array.from({ length: count }, () => ({
    code: generateAccessCode(),
    planId: plan.id,
    durationDays: plan.durationDays,
    maxUses,
    note,
    expiresAt,
  }));

  try {
    const created = await db.insert(accessCodes).values(values).returning();
    return NextResponse.json({ codes: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not create codes" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let raw: { id?: unknown; active?: unknown };
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const id = Number(raw.id);
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: "Invalid code" }, { status: 400 });
  }

  try {
    const [updated] = await db
      .update(accessCodes)
      .set({ active: Boolean(raw.active) })
      .where(eq(accessCodes.id, id))
      .returning();
    if (!updated) return NextResponse.json({ error: "Code not found" }, { status: 404 });
    return NextResponse.json({ code: updated });
  } catch {
    return NextResponse.json({ error: "Could not update the code" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: "Invalid code" }, { status: 400 });
  }

  try {
    await db.delete(accessCodes).where(eq(accessCodes.id, id));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not delete the code" }, { status: 500 });
  }
}
