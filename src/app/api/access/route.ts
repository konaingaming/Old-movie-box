import { NextResponse } from "next/server";
import { currentVisitorHash } from "@/lib/analytics";
import { getAccessStatus, readPassToken } from "@/lib/access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const visitorHash = await currentVisitorHash();
  const token = await readPassToken();
  const status = await getAccessStatus(visitorHash, token);
  return NextResponse.json(status, {
    headers: { "Cache-Control": "no-store" },
  });
}
