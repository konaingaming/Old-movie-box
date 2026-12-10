import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { paymentProofs } from "@/lib/schema";
import { currentVisitorHash, clientKey, rateLimit } from "@/lib/analytics";
import { createPaymentRequest } from "@/lib/access";
import { accessPlanById } from "@/lib/plans";
import { getCurrentUserId } from "@/lib/session";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(request: Request) {
  const key = await clientKey("access-request");
  if (!rateLimit(key, 6, 60_000)) {
    return NextResponse.json({ error: "rateLimited" }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "required" }, { status: 400 });
  }

  const name = text(body.name, 120);
  const email = text(body.email, 200);
  const planId = text(body.plan, 40);
  const txn = text(body.txn, 80);
  const note = text(body.message, 1000);
  const proofId = text(body.proofId, 64);

  if (!name || !email || !txn) {
    return NextResponse.json({ error: "required" }, { status: 400 });
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "email" }, { status: 400 });
  }
  if (!accessPlanById(planId)) {
    return NextResponse.json({ error: "plan" }, { status: 400 });
  }
  if (txn.length < 4) {
    return NextResponse.json({ error: "txn" }, { status: 400 });
  }
  if (!proofId) {
    return NextResponse.json({ error: "proof_required" }, { status: 400 });
  }

  const [proof] = await db
    .select({ id: paymentProofs.id })
    .from(paymentProofs)
    .where(eq(paymentProofs.id, proofId))
    .limit(1);
  if (!proof) {
    return NextResponse.json({ error: "proof_invalid" }, { status: 400 });
  }

  const visitorHash = await currentVisitorHash();
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: "signin_required" }, { status: 401 });
  }
  const result = await createPaymentRequest({
    visitorHash,
    userId,
    name,
    email,
    planId,
    txnId: txn,
    note: note || null,
    proofImageId: proofId,
  });

  if (!result.ok) {
    if (result.error === "duplicate") {
      return NextResponse.json({ error: "duplicate" }, { status: 409 });
    }
    if (result.error === "invalid") {
      return NextResponse.json({ error: "required" }, { status: 400 });
    }
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }

  return NextResponse.json(
    { ok: true, requestId: result.requestId, claimToken: result.claimToken },
    { status: 201 },
  );
}
