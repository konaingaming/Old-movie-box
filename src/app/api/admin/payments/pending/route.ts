import { NextResponse } from "next/server";
import { and, count, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { paymentRequests } from "@/lib/schema";
import { getAdminUser } from "@/lib/session";
import { notificationChannels } from "@/lib/notify";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Lightweight endpoint the admin dashboard polls so the owner gets an in-app
 * alert (toast + sound + browser notification) the moment a payment lands,
 * even if no WhatsApp/Telegram channel is configured.
 */
export async function GET() {
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const [pending] = await db
      .select({ total: count() })
      .from(paymentRequests)
      .where(inArray(paymentRequests.status, ["pending", "approving"]));

    const [latest] = await db
      .select({
        id: paymentRequests.id,
        name: paymentRequests.name,
        planId: paymentRequests.planId,
        amountPkr: paymentRequests.amountPkr,
        createdAt: paymentRequests.createdAt,
      })
      .from(paymentRequests)
      .where(and(eq(paymentRequests.status, "pending")))
      .orderBy(desc(paymentRequests.id))
      .limit(1);

    return NextResponse.json(
      {
        pending: Number(pending?.total ?? 0),
        latest: latest
          ? { ...latest, createdAt: latest.createdAt.toISOString() }
          : null,
        channels: notificationChannels(),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}
