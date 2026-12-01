import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { contactMessages } from "@/lib/schema";
import { getAdminUser } from "@/lib/session";

export const runtime = "nodejs";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const messageId = Number(id);
  if (!Number.isInteger(messageId)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  let handled = true;
  try {
    const body = (await request.json()) as { handled?: unknown };
    handled = body.handled !== false;
  } catch {
    // default true
  }

  try {
    const [updated] = await db
      .update(contactMessages)
      .set({ handled })
      .where(eq(contactMessages.id, messageId))
      .returning();
    if (!updated) {
      return NextResponse.json({ error: "Message not found" }, { status: 404 });
    }
    return NextResponse.json({ message: updated });
  } catch {
    return NextResponse.json({ error: "Could not update the message" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const messageId = Number(id);
  if (!Number.isInteger(messageId)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  try {
    await db.delete(contactMessages).where(eq(contactMessages.id, messageId));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not delete the message" }, { status: 500 });
  }
}
