import { createHmac, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { paymentRequests } from "@/lib/schema";
import {
  approvePaymentRequest,
  normalizeTxn,
  rejectPaymentRequest,
} from "@/lib/access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SUCCESS = new Set(["paid", "success", "succeeded", "completed", "captured", "approved"]);
const FAILED = new Set(["failed", "cancelled", "canceled", "expired", "declined"]);

function verifySignature(raw: string, header: string | null): boolean {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET;
  if (!secret) return false;
  if (!header) return false;
  const expected = createHmac("sha256", secret).update(raw).digest("hex");
  const given = header.trim().toLowerCase().replace(/^sha256=/, "");
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET() {
  return NextResponse.json({ ok: true, ready: Boolean(process.env.PAYMENT_WEBHOOK_SECRET) });
}

export async function POST(request: Request) {
  const raw = await request.text();

  if (!verifySignature(raw, request.headers.get("x-udp-signature"))) {
    return NextResponse.json({ error: "invalid_signature" }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const txnRaw =
    typeof body.txnId === "string"
      ? body.txnId
      : typeof body.transactionId === "string"
        ? body.transactionId
        : typeof body.orderId === "string"
          ? body.orderId
          : "";
  const txnId = normalizeTxn(txnRaw);
  if (!txnId) {
    return NextResponse.json({ error: "missing_transaction" }, { status: 400 });
  }

  const status = typeof body.status === "string" ? body.status.toLowerCase() : "paid";

  const [record] = await db
    .select({ id: paymentRequests.id, status: paymentRequests.status })
    .from(paymentRequests)
    .where(eq(paymentRequests.txnId, txnId))
    .limit(1);

  if (!record) {
    return NextResponse.json({ error: "unknown_transaction" }, { status: 404 });
  }

  if (FAILED.has(status)) {
    await rejectPaymentRequest(record.id, "webhook");
    return NextResponse.json({ ok: true, action: "rejected" });
  }

  if (!SUCCESS.has(status)) {
    return NextResponse.json({ ok: true, action: "ignored", status });
  }

  const result = await approvePaymentRequest(record.id, "webhook");
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    action: "approved",
    alreadyApproved: result.alreadyApproved,
  });
}
