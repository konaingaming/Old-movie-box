import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { visits } from "@/lib/schema";
import { currentVisitorHash, rateLimit } from "@/lib/analytics";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let path = "/";
  try {
    const body = (await request.json()) as { path?: unknown };
    if (typeof body.path === "string" && body.path.startsWith("/")) {
      path = body.path.slice(0, 200);
    }
  } catch {
    // default path
  }

  const visitorHash = await currentVisitorHash();
  if (!rateLimit(`visit:${visitorHash}`, 60, 60_000)) {
    return NextResponse.json({ ok: true });
  }

  try {
    await db.insert(visits).values({ visitorHash, path });
  } catch {
    // ignore analytics failures
  }
  return NextResponse.json({ ok: true });
}
