import { and, count, desc, eq, gt, isNull, or, sql } from "drizzle-orm";
import { db } from "./db";
import { accessCodes, accessGrants, downloads } from "./schema";
import { FREE_DOWNLOAD_LIMIT, accessPlanById } from "./plans";

export interface AccessStatus {
  used: number;
  limit: number;
  remaining: number;
  unlocked: boolean;
  planId: string | null;
  planName: string | null;
  expiresAt: string | null;
}

export async function countDownloads(visitorHash: string): Promise<number> {
  try {
    const [row] = await db
      .select({ total: count() })
      .from(downloads)
      .where(eq(downloads.visitorHash, visitorHash));
    return Number(row?.total ?? 0);
  } catch {
    return 0;
  }
}

export async function getActiveGrant(visitorHash: string) {
  try {
    const [row] = await db
      .select()
      .from(accessGrants)
      .where(
        and(
          eq(accessGrants.visitorHash, visitorHash),
          or(isNull(accessGrants.expiresAt), gt(accessGrants.expiresAt, new Date())),
        ),
      )
      .orderBy(desc(accessGrants.createdAt))
      .limit(1);
    return row ?? null;
  } catch {
    return null;
  }
}

export async function getAccessStatus(visitorHash: string): Promise<AccessStatus> {
  const [used, grant] = await Promise.all([
    countDownloads(visitorHash),
    getActiveGrant(visitorHash),
  ]);
  const plan = grant ? accessPlanById(grant.planId) : undefined;

  return {
    used,
    limit: FREE_DOWNLOAD_LIMIT,
    remaining: Math.max(0, FREE_DOWNLOAD_LIMIT - used),
    unlocked: Boolean(grant),
    planId: grant?.planId ?? null,
    planName: plan ? plan.name.en : grant ? grant.planId : null,
    expiresAt: grant?.expiresAt ? grant.expiresAt.toISOString() : null,
  };
}

export type RedeemResult =
  | { ok: true; status: AccessStatus; durationDays: number }
  | { ok: false; error: "invalid" | "used" | "inactive" | "failed" };

export async function redeemCode(
  rawCode: string,
  visitorHash: string,
): Promise<RedeemResult> {
  const code = rawCode.trim().toUpperCase().replace(/\s+/g, "");
  if (!code || code.length < 4 || code.length > 40) return { ok: false, error: "invalid" };

  try {
    const [row] = await db
      .select()
      .from(accessCodes)
      .where(eq(accessCodes.code, code))
      .limit(1);

    if (!row) return { ok: false, error: "invalid" };
    if (!row.active) return { ok: false, error: "inactive" };
    if (row.maxUses > 0 && row.uses >= row.maxUses) return { ok: false, error: "used" };

    const existing = await getActiveGrant(visitorHash);
    const base = existing?.expiresAt && row.durationDays > 0 ? existing.expiresAt : new Date();
    const expiresAt =
      row.durationDays > 0
        ? new Date(base.getTime() + row.durationDays * 24 * 60 * 60 * 1000)
        : null;

    if (existing && existing.planId === row.planId && row.durationDays > 0) {
      await db
        .update(accessGrants)
        .set({ expiresAt, codeId: row.id })
        .where(eq(accessGrants.id, existing.id));
    } else {
      await db.insert(accessGrants).values({
        visitorHash,
        codeId: row.id,
        planId: row.planId,
        expiresAt,
      });
    }

    await db
      .update(accessCodes)
      .set({ uses: sql`${accessCodes.uses} + 1` })
      .where(eq(accessCodes.id, row.id));

    return {
      ok: true,
      status: await getAccessStatus(visitorHash),
      durationDays: row.durationDays,
    };
  } catch {
    return { ok: false, error: "failed" };
  }
}

export function generateAccessCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  const body = Array.from(bytes)
    .map((byte) => alphabet[byte % alphabet.length])
    .join("");
  return `UDP-${body.slice(0, 4)}-${body.slice(4, 8)}-${body.slice(8, 12)}`;
}
