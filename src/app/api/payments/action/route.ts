import { NextResponse } from "next/server";
import { clientKey, rateLimit } from "@/lib/analytics";
import { verifyActionToken } from "@/lib/action-token";
import {
  approvePaymentRequest,
  getPaymentRequestById,
  rejectPaymentRequest,
} from "@/lib/access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const key = await clientKey("payment-action");
  if (!rateLimit(key, 30, 60_000)) {
    return NextResponse.json({ error: "rateLimited" }, { status: 429 });
  }

  let body: { id?: unknown; token?: unknown; action?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const id = Number(body.id);
  const token = typeof body.token === "string" ? body.token : "";
  const action = body.action;

  const verifiedId = verifyActionToken(token);
  if (!verifiedId || verifiedId !== id) {
    return NextResponse.json({ error: "invalid_token" }, { status: 401 });
  }

  const record = await getPaymentRequestById(id);
  if (!record) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  if (action === "approve") {
    const result = await approvePaymentRequest(id, "notification");
    if (!result.ok) {
      const status = result.error === "rejected" ? 409 : 500;
      return NextResponse.json({ error: result.error }, { status });
    }
    return NextResponse.json({
      ok: true,
      status: "approved",
      alreadyApproved: result.alreadyApproved,
      code: result.code,
      planId: record.planId,
      durationDays: record.durationDays,
      customer: record.name,
    });
  }

  if (action === "reject") {
    if (record.status === "approved") {
      return NextResponse.json({ error: "already_approved" }, { status: 409 });
    }
    const ok = await rejectPaymentRequest(id, "notification");
    if (!ok) return NextResponse.json({ error: "failed" }, { status: 409 });
    return NextResponse.json({ ok: true, status: "rejected" });
  }

  return NextResponse.json({ error: "invalid_action" }, { status: 400 });
}
