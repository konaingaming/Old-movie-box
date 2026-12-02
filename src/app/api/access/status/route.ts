import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { currentVisitorHash } from "@/lib/analytics";
import {
  PASS_COOKIE,
  getAccessStatus,
  getActiveGrantByVisitor,
  getGrantById,
  getPaymentRequest,
  passCookie,
  readPassToken,
} from "@/lib/access";
import { getCurrentUserId } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const id = Number(params.get("id"));
  const claimToken = params.get("t") ?? "";

  if (!Number.isInteger(id) || id <= 0 || !claimToken) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const record = await getPaymentRequest(id, claimToken);
  if (!record) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  if (record.status === "approved") {
    const grant =
      (record.grantId ? await getGrantById(record.grantId) : null) ??
      (await getActiveGrantByVisitor(record.visitorHash));
    if (grant) {
      const store = await cookies();
      const existing = store.get(PASS_COOKIE)?.value;
      if (existing !== grant.token) {
        const cookie = passCookie(grant.token);
        store.set(cookie.name, cookie.value, cookie);
      }
    }
  }

  const visitorHash = await currentVisitorHash();
  const token = (await readPassToken()) ?? undefined;
  const userId = await getCurrentUserId();
  const access = await getAccessStatus(visitorHash, token, userId);

  return NextResponse.json(
    { status: record.status, requestId: record.id, access },
    { headers: { "Cache-Control": "no-store" } },
  );
}
