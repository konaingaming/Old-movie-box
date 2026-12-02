import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { contactMessages } from "@/lib/schema";
import { clientKey, rateLimit } from "@/lib/analytics";
import { accessPlanById, formatPkr } from "@/lib/plans";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(request: Request) {
  const key = await clientKey("access-request");
  if (!rateLimit(key, 5, 60_000)) {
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

  if (!name || !email || !txn) {
    return NextResponse.json({ error: "required" }, { status: 400 });
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "email" }, { status: 400 });
  }

  const plan = accessPlanById(planId);
  const lines = [
    "[Download pass payment]",
    `Plan: ${plan ? `${plan.name.en} — ${formatPkr(plan.price)} (${plan.durationDays} day(s))` : planId || "Not selected"}`,
    `Transaction ID: ${txn}`,
    "",
    note || "Customer reports payment sent. Please verify and send an access code.",
  ];

  try {
    await db.insert(contactMessages).values({
      name,
      email,
      message: lines.join("\n"),
    });
  } catch {
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
