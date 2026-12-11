import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { advertisements } from "@/lib/schema";
import { clientKey, rateLimit } from "@/lib/analytics";
import { AD_PLANS } from "@/lib/ad-plans";
import { safeDestination } from "@/lib/validation";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(request: Request) {
  const key = await clientKey("advertise");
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
  const company = text(body.company, 160);
  const website = text(body.website, 300);
  const planId = text(body.plan, 60);
  const details = text(body.message, 3000);
  const html = text(body.html, 20000);

  if (!name || !email || !company || !details) {
    return NextResponse.json({ error: "required" }, { status: 400 });
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "email" }, { status: 400 });
  }

  const plan = AD_PLANS.find((item) => item.id === planId);
  const position = plan?.position ?? "homepage_banner";
  const destination = safeDestination(website) ?? "/";

  try {
    const [created] = await db
      .insert(advertisements)
      .values({
        title: company,
        description: details,
        html: html || null,
        destinationUrl: destination,
        position,
        status: "pending",
        enabled: false,
        requesterName: name,
        requesterEmail: email,
      })
      .returning({ id: advertisements.id });
    return NextResponse.json({ ok: true, id: created.id });
  } catch {
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}
