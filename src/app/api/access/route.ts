import { NextResponse } from "next/server";
import { currentVisitorHash } from "@/lib/analytics";
import { getAccessStatus } from "@/lib/access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const visitorHash = await currentVisitorHash();
  const status = await getAccessStatus(visitorHash);
  return NextResponse.json(status, {
    headers: { "Cache-Control": "no-store" },
  });
}
