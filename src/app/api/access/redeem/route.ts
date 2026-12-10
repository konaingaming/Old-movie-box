import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { currentVisitorHash, clientKey, rateLimit } from "@/lib/analytics";
import { PASS_COOKIE, passCookie, redeemCode } from "@/lib/access";
import { getCurrentUserId } from "@/lib/session";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const key = await clientKey("redeem");
  if (!rateLimit(key, 8, 60_000)) {
    return NextResponse.json({ error: "rateLimited" }, { status: 429 });
  }

  let body: { code?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const code = typeof body.code === "string" ? body.code : "";
  if (!code.trim()) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const visitorHash = await currentVisitorHash();
  const userId = await getCurrentUserId();
  const result = await redeemCode(code, visitorHash, userId);
  if (!result.ok) {
    const status =
      result.error === "failed"
        ? 500
        : result.error === "used"
          ? 409
          : result.error === "expired"
            ? 410
            : 400;
    return NextResponse.json({ error: result.error }, { status });
  }

  try {
    const store = await cookies();
    const cookie = passCookie(result.grantToken);
    store.set(cookie.name, cookie.value, cookie);
  } catch {
    // the visitor-hash fallback still grants access
  }

  return NextResponse.json({ ok: true, status: result.status, durationDays: result.durationDays });
}
