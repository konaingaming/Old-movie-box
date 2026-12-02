import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { accessGrants, paymentRequests } from "@/lib/schema";
import { inArray } from "drizzle-orm";
import { getAdminUser } from "@/lib/session";
import { approvePaymentRequest, rejectPaymentRequest } from "@/lib/access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const rows = await db
      .select()
      .from(paymentRequests)
      .orderBy(desc(paymentRequests.id))
      .limit(200);
    const grantIds = rows
      .map((row) => row.grantId)
      .filter((id): id is number => typeof id === "number");
    const grants = grantIds.length
      ? await db
          .select({ id: accessGrants.id, displayCode: accessGrants.displayCode })
          .from(accessGrants)
          .where(inArray(accessGrants.id, grantIds))
      : [];
    const codeById = new Map(grants.map((grant) => [grant.id, grant.displayCode]));
    return NextResponse.json({
      requests: rows.map((row) => ({
        ...row,
        code: row.grantId ? codeById.get(row.grantId) ?? null : null,
      })),
    });
  } catch {
    return NextResponse.json({ error: "Could not load payments" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let raw: { id?: unknown; action?: unknown };
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const id = Number(raw.id);
  const action = raw.action;
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid payment" }, { status: 400 });
  }

  if (action === "approve") {
    const result = await approvePaymentRequest(id, admin.id);
    if (!result.ok) {
      const status = result.error === "not_found" ? 404 : result.error === "rejected" ? 409 : 500;
      return NextResponse.json({ error: result.error }, { status });
    }
    return NextResponse.json({ ok: true, alreadyApproved: result.alreadyApproved });
  }

  if (action === "reject") {
    const ok = await rejectPaymentRequest(id, admin.id);
    if (!ok) return NextResponse.json({ error: "Could not reject" }, { status: 409 });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
