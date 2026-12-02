import { NextResponse } from "next/server";
import { currentVisitorHash } from "@/lib/analytics";
import { getAccessStatus, readPassToken } from "@/lib/access";
import { getCurrentUserId } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const visitorHash = await currentVisitorHash();
  const token = await readPassToken();
  const userId = await getCurrentUserId();
  const status = await getAccessStatus(visitorHash, token, userId);
  return NextResponse.json(status, {
    headers: { "Cache-Control": "no-store" },
  });
}
