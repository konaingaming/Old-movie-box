import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { accessGrants, user } from "@/lib/schema";
import { getAdminUser } from "@/lib/session";
import { accessPlanById } from "@/lib/plans";
import { grantAccess } from "@/lib/access";
import { loadAdminUsers } from "@/lib/admin-users";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    return NextResponse.json({ users: await loadAdminUsers() });
  } catch {
    return NextResponse.json({ error: "Could not load users" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let raw: { userId?: unknown; action?: unknown; planId?: unknown };
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const userId = typeof raw.userId === "string" ? raw.userId : "";
  const action = typeof raw.action === "string" ? raw.action : "";
  if (!userId) return NextResponse.json({ error: "Invalid user" }, { status: 400 });

  const [target] = await db.select().from(user).where(eq(user.id, userId)).limit(1);
  if (!target) return NextResponse.json({ error: "User not found" }, { status: 404 });

  try {
    if (action === "make_admin" || action === "make_user") {
      if (target.id === admin.id && action === "make_user") {
        return NextResponse.json(
          { error: "You cannot remove your own admin role" },
          { status: 400 },
        );
      }
      const role = action === "make_admin" ? "admin" : "user";
      await db.update(user).set({ role }).where(eq(user.id, userId));
      return NextResponse.json({ ok: true, users: await loadAdminUsers() });
    }

    if (action === "grant") {
      const planId = typeof raw.planId === "string" ? raw.planId : "";
      const plan = accessPlanById(planId);
      if (!plan) return NextResponse.json({ error: "Choose a valid pass" }, { status: 400 });

      const [existingGrant] = await db
        .select({ visitorHash: accessGrants.visitorHash })
        .from(accessGrants)
        .where(eq(accessGrants.userId, userId))
        .orderBy(desc(accessGrants.createdAt))
        .limit(1);
      const visitorHash = existingGrant?.visitorHash ?? `user-${userId}`;

      await grantAccess(visitorHash, plan.id, plan.durationDays, null, userId);
      return NextResponse.json({ ok: true, users: await loadAdminUsers() });
    }

    if (action === "revoke") {
      await db.delete(accessGrants).where(eq(accessGrants.userId, userId));
      return NextResponse.json({ ok: true, users: await loadAdminUsers() });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Could not update the user" }, { status: 500 });
  }
}
