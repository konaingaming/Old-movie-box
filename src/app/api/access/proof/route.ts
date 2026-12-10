import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { paymentProofs } from "@/lib/schema";
import { clientKey, rateLimit } from "@/lib/analytics";
import { getCurrentUserId } from "@/lib/session";

export const runtime = "nodejs";

const MAX_BYTES = 5_000_000;
const ALLOWED = ["image/png", "image/jpeg", "image/webp", "image/gif", "image/heic", "image/heif"];

export async function POST(request: Request) {
  const key = await clientKey("payment-proof");
  if (!rateLimit(key, 6, 60_000)) {
    return NextResponse.json({ error: "rateLimited" }, { status: 429 });
  }

  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: "signin_required" }, { status: 401 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "no_file" }, { status: 400 });
  }
  if (!ALLOWED.includes(file.type)) {
    return NextResponse.json({ error: "type" }, { status: 400 });
  }
  if (file.size === 0) {
    return NextResponse.json({ error: "empty" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "too_large" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const id = randomUUID();
  try {
    await db.insert(paymentProofs).values({
      id,
      mimeType: file.type,
      data: buffer.toString("base64"),
    });
  } catch {
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, proofId: id }, { status: 201 });
}

export async function DELETE(request: Request) {
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "signin_required" }, { status: 401 });

  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "invalid" }, { status: 400 });

  try {
    await db.delete(paymentProofs).where(eq(paymentProofs.id, id));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}
