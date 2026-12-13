import { randomBytes } from "crypto";
import { cookies } from "next/headers";
import { and, count, desc, eq, gt, isNull, or, sql } from "drizzle-orm";
import { db } from "./db";
import {
  accessCodes,
  accessGrants,
  codeRedemptions,
  downloads,
  paymentRequests,
  type AccessGrant,
} from "./schema";
import { FREE_DOWNLOAD_LIMIT, accessPlanById, formatPkr } from "./plans";
import { notifyOwner, paymentAlert } from "./notify";
import { actionUrl } from "./action-token";
import { ensureAccountCode } from "./account-code";

export const PASS_COOKIE = "udp_pass";
const PASS_MAX_AGE = 60 * 60 * 24 * 400;

export interface AccessStatus {
  used: number;
  limit: number;
  remaining: number;
  unlocked: boolean;
  planId: string | null;
  planName: string | null;
  expiresAt: string | null;
  code: string | null;
  accountCode: string | null;
}

export function newGrantToken(): string {
  return randomBytes(24).toString("hex");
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

async function findActiveGrant(where: ReturnType<typeof eq> | undefined) {
  if (!where) return null;
  try {
    const [row] = await db
      .select()
      .from(accessGrants)
      .where(
        and(
          where,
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

export async function getActiveGrantByToken(token: string | undefined | null) {
  if (!token) return null;
  return findActiveGrant(eq(accessGrants.token, token));
}

export async function getActiveGrantByVisitor(visitorHash: string) {
  return findActiveGrant(eq(accessGrants.visitorHash, visitorHash));
}

export async function getActiveGrantByUser(userId: string) {
  return findActiveGrant(eq(accessGrants.userId, userId));
}

export async function resolveActiveGrant(
  visitorHash: string,
  token?: string | null,
  userId?: string | null,
): Promise<AccessGrant | null> {
  if (userId) {
    const owned = await getActiveGrantByUser(userId);
    if (owned) return owned;
  }

  const byToken = await getActiveGrantByToken(token);
  if (byToken) {
    if (!byToken.userId) {
      if (userId) await attachGrantToUser(byToken.id, userId);
      return byToken;
    }
    if (!userId || byToken.userId === userId) return byToken;
  }

  const byVisitor = await getActiveGrantByVisitor(visitorHash);
  if (byVisitor) {
    // Never hand a device pass to a signed-in account unless it already
    // belongs to that exact account. This stops a new/linked account from
    // silently inheriting someone else's pass on a shared browser.
    if (!userId) return byVisitor;
    if (byVisitor.userId === userId) return byVisitor;
  }

  return null;
}

async function attachGrantToUser(grantId: number, userId: string): Promise<void> {
  try {
    await db
      .update(accessGrants)
      .set({ userId })
      .where(and(eq(accessGrants.id, grantId), isNull(accessGrants.userId)));
  } catch {
    // a failed claim must never block access
  }
}

export function toStatus(
  grant: AccessGrant | null,
  used: number,
  accountCode: string | null = null,
): AccessStatus {
  const plan = grant ? accessPlanById(grant.planId) : undefined;
  return {
    used,
    limit: FREE_DOWNLOAD_LIMIT,
    remaining: Math.max(0, FREE_DOWNLOAD_LIMIT - used),
    unlocked: Boolean(grant),
    planId: grant?.planId ?? null,
    planName: plan ? plan.name.en : grant ? grant.planId : null,
    expiresAt: grant?.expiresAt ? grant.expiresAt.toISOString() : null,
    code: grant?.displayCode ?? null,
    accountCode,
  };
}

export async function getAccessStatus(
  visitorHash: string,
  token?: string | null,
  userId?: string | null,
): Promise<AccessStatus> {
  const [used, grant, accountCode] = await Promise.all([
    countDownloads(visitorHash),
    resolveActiveGrant(visitorHash, token, userId),
    userId ? ensureAccountCode(userId) : Promise.resolve(null),
  ]);
  return toStatus(grant, used, accountCode);
}

export async function readPassToken(): Promise<string | null> {
  try {
    const store = await cookies();
    return store.get(PASS_COOKIE)?.value ?? null;
  } catch {
    return null;
  }
}

export function passCookie(token: string) {
  return {
    name: PASS_COOKIE,
    value: token,
    httpOnly: true as const,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: PASS_MAX_AGE,
  };
}

/**
 * Grants (or extends) a pass for a device. Idempotent for the same
 * visitor + plan: an active pass is extended instead of duplicated.
 */
export function generateDisplayCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = randomBytes(8);
  const body = Array.from(bytes)
    .map((byte) => alphabet[byte % alphabet.length])
    .join("");
  return `UDP-${body.slice(0, 4)}-${body.slice(4, 8)}`;
}

export async function grantAccess(
  visitorHash: string,
  planId: string,
  durationDays: number,
  codeId: number | null = null,
  userId: string | null = null,
): Promise<AccessGrant> {
  const existing = userId
    ? (await getActiveGrantByUser(userId)) ?? (await getActiveGrantByVisitor(visitorHash))
    : await getActiveGrantByVisitor(visitorHash);

  if (existing && existing.planId === planId && durationDays > 0) {
    const base = existing.expiresAt ?? new Date();
    const expiresAt = new Date(base.getTime() + durationDays * 86_400_000);
    const [updated] = await db
      .update(accessGrants)
      .set({
        expiresAt,
        codeId: codeId ?? existing.codeId,
        userId: userId ?? existing.userId,
        displayCode: existing.displayCode ?? generateDisplayCode(),
      })
      .where(eq(accessGrants.id, existing.id))
      .returning();
    return updated;
  }

  const expiresAt =
    durationDays > 0 ? new Date(Date.now() + durationDays * 86_400_000) : null;

  if (existing) {
    const [updated] = await db
      .update(accessGrants)
      .set({
        planId,
        expiresAt,
        codeId: codeId ?? existing.codeId,
        userId: userId ?? existing.userId,
        displayCode: existing.displayCode ?? generateDisplayCode(),
        createdAt: new Date(),
      })
      .where(eq(accessGrants.id, existing.id))
      .returning();
    return updated;
  }

  const [created] = await db
    .insert(accessGrants)
    .values({
      token: newGrantToken(),
      userId,
      visitorHash,
      codeId,
      planId,
      displayCode: generateDisplayCode(),
      expiresAt,
    })
    .returning();
  return created;
}

export type RedeemResult =
  | { ok: true; status: AccessStatus; grantToken: string; durationDays: number }
  | { ok: false; error: "invalid" | "used" | "inactive" | "expired" | "failed" };

export async function redeemCode(
  rawCode: string,
  visitorHash: string,
  userId?: string | null,
): Promise<RedeemResult> {
  const code = rawCode.trim().toUpperCase().replace(/\s+/g, "");
  const uid = userId ?? null;

  async function log(source: string, result: string, planId: string | null) {
    try {
      await db.insert(codeRedemptions).values({
        code: code.slice(0, 40) || "(empty)",
        source,
        result,
        planId,
        visitorHash,
        userId: uid,
      });
    } catch {
      // logging must never block a redemption
    }
  }

  if (!code || code.length < 4 || code.length > 40) {
    await log("access", "invalid", null);
    return { ok: false, error: "invalid" };
  }

  // Compare ignoring dashes and any other separators so "udptyg6v4vp4xbh",
  // "UDP TYG6 V4VP 4XBH" and "UDP-TYG6-V4VP-4XBH" all match the same code.
  const compact = code.replace(/[^A-Z0-9]/g, "");

  try {
    // 1) Admin-generated access code.
    const [row] = await db
      .select()
      .from(accessCodes)
      .where(
        or(
          eq(accessCodes.code, code),
          sql`replace(replace(${accessCodes.code}, '-', ''), ' ', '') = ${compact}`,
        ),
      )
      .limit(1);

    if (row) {
      if (!row.active) {
        await log("access", "inactive", row.planId);
        return { ok: false, error: "inactive" };
      }
      if (row.expiresAt instanceof Date && row.expiresAt.getTime() <= Date.now()) {
        await log("access", "expired", row.planId);
        return { ok: false, error: "expired" };
      }
      if (row.maxUses > 0 && row.uses >= row.maxUses) {
        await log("access", "used", row.planId);
        return { ok: false, error: "used" };
      }

      const grant = await grantAccess(
        visitorHash,
        row.planId,
        row.durationDays,
        row.id,
        uid,
      );

      await db
        .update(accessCodes)
        .set({ uses: row.uses + 1 })
        .where(eq(accessCodes.id, row.id));

      await log("access", "ok", row.planId);
      return {
        ok: true,
        status: await getAccessStatus(visitorHash, grant.token, uid),
        grantToken: grant.token,
        durationDays: row.durationDays,
      };
    }

    // 2) A display code that belongs to an existing pass. These are NOT
    //    public coupons: only the owner of that pass may confirm access with
    //    it, and it can never create or extend a free pass for anyone else.
    const [registered] = await db
      .select()
      .from(accessGrants)
      .where(
        or(
          eq(accessGrants.displayCode, code),
          sql`replace(replace(${accessGrants.displayCode}, '-', ''), ' ', '') = ${compact}`,
        ),
      )
      .limit(1);

    if (registered) {
      const ownsByUser = Boolean(
        uid && registered.userId && registered.userId === uid,
      );
      const ownsByVisitor = !registered.userId && registered.visitorHash === visitorHash;

      if (!ownsByUser && !ownsByVisitor) {
        await log("grant", "invalid", registered.planId);
        return { ok: false, error: "invalid" };
      }

      if (
        registered.expiresAt instanceof Date &&
        registered.expiresAt.getTime() <= Date.now()
      ) {
        await log("grant", "expired", registered.planId);
        return { ok: false, error: "expired" };
      }

      // Owner re-confirming an active pass: never grant extra days.
      await log("grant", "ok", registered.planId);
      return {
        ok: true,
        status: await getAccessStatus(visitorHash, registered.token, uid),
        grantToken: registered.token,
        durationDays: 0,
      };
    }

    await log("access", "invalid", null);
    return { ok: false, error: "invalid" };
  } catch {
    return { ok: false, error: "failed" };
  }
}

/* --------------------------- Payment requests --------------------------- */

export function normalizeTxn(value: string): string {
  return value.trim().toUpperCase().replace(/\s+/g, "");
}

export type RequestResult =
  | { ok: true; requestId: number; claimToken: string }
  | { ok: false; error: "invalid" | "duplicate" | "failed" };

export async function createPaymentRequest(input: {
  visitorHash: string;
  userId: string | null;
  name: string;
  email: string;
  planId: string;
  txnId: string;
  note: string | null;
  proofImageId: string | null;
}): Promise<RequestResult> {
  const plan = accessPlanById(input.planId);
  const txnId = normalizeTxn(input.txnId);
  if (!plan || !txnId) return { ok: false, error: "invalid" };

  try {
    const [duplicate] = await db
      .select({ id: paymentRequests.id })
      .from(paymentRequests)
      .where(eq(paymentRequests.txnId, txnId))
      .limit(1);
    if (duplicate) return { ok: false, error: "duplicate" };

    const [created] = await db
      .insert(paymentRequests)
      .values({
        visitorHash: input.visitorHash,
        userId: input.userId,
        claimToken: newGrantToken(),
        name: input.name,
        email: input.email,
        planId: plan.id,
        amountPkr: plan.price,
        durationDays: plan.durationDays,
        txnId,
        note: input.note,
        proofImageId: input.proofImageId,
        status: "pending",
      })
      .returning();

    // Instant ping to the owner's phone (Telegram + WhatsApp) so a payment
    // is approved manually within seconds. Awaited so the serverless function
    // stays alive long enough to actually deliver the message.
    try {
      const result = await notifyOwner(
        paymentAlert({
          name: created.name,
          email: created.email,
          planName: plan.name.en,
          amount: formatPkr(plan.price),
          txnId: created.txnId,
          requestId: created.id,
        }),
        [{ text: "Open & confirm / reject", url: actionUrl(created.id) }],
      );
      if (!result.delivered) {
        console.warn(
          "[payments] no alert channel configured — set WHATSAPP_CALLMEBOT_KEY or TELEGRAM_BOT_TOKEN. Request #" +
            created.id,
        );
      }
    } catch (error) {
      console.warn("[payments] alert failed", error);
    }

    return { ok: true, requestId: created.id, claimToken: created.claimToken };
  } catch {
    return { ok: false, error: "failed" };
  }
}

export async function getPaymentRequestById(id: number) {
  try {
    const [row] = await db
      .select()
      .from(paymentRequests)
      .where(eq(paymentRequests.id, id))
      .limit(1);
    return row ?? null;
  } catch {
    return null;
  }
}

export async function getGrantById(id: number) {
  try {
    const [row] = await db.select().from(accessGrants).where(eq(accessGrants.id, id)).limit(1);
    return row ?? null;
  } catch {
    return null;
  }
}

export async function getPaymentRequest(id: number, claimToken: string) {
  try {
    const [row] = await db
      .select()
      .from(paymentRequests)
      .where(and(eq(paymentRequests.id, id), eq(paymentRequests.claimToken, claimToken)))
      .limit(1);
    return row ?? null;
  } catch {
    return null;
  }
}

export type ApproveResult =
  | { ok: true; alreadyApproved: boolean; code: string | null }
  | { ok: false; error: "not_found" | "rejected" | "failed" };

/**
 * Approves a payment request and unlocks the pass for the buyer's device.
 * Safe to call more than once: a second approval changes nothing.
 */
export async function approvePaymentRequest(
  id: number,
  adminId: string,
): Promise<ApproveResult> {
  try {
    const [row] = await db
      .select()
      .from(paymentRequests)
      .where(eq(paymentRequests.id, id))
      .limit(1);

    if (!row) return { ok: false, error: "not_found" };
    if (row.status === "approved") {
      const existingGrant = row.grantId ? await getGrantById(row.grantId) : null;
      return { ok: true, alreadyApproved: true, code: existingGrant?.displayCode ?? null };
    }
    if (row.status === "rejected") return { ok: false, error: "rejected" };

    // Atomically claim the request so two approvals can never double-grant.
    const [claimed] = await db
      .update(paymentRequests)
      .set({ status: "approving", decidedBy: adminId })
      .where(and(eq(paymentRequests.id, id), eq(paymentRequests.status, row.status)))
      .returning();

    if (!claimed) {
      const [fresh] = await db
        .select({ status: paymentRequests.status })
        .from(paymentRequests)
        .where(eq(paymentRequests.id, id))
        .limit(1);
      if (fresh?.status === "approved") {
        const existingGrant = await getActiveGrantByUser(row.visitorHash);
        return { ok: true, alreadyApproved: true, code: existingGrant?.displayCode ?? null };
      }
      return { ok: false, error: "failed" };
    }

    const grant = await grantAccess(
      row.visitorHash,
      row.planId,
      row.durationDays,
      null,
      row.userId,
    );

    await db
      .update(paymentRequests)
      .set({
        status: "approved",
        grantId: grant.id,
        decidedBy: adminId,
        decidedAt: new Date(),
      })
      .where(eq(paymentRequests.id, id));

    return { ok: true, alreadyApproved: false, code: grant.displayCode };
  } catch {
    return { ok: false, error: "failed" };
  }
}

export async function rejectPaymentRequest(
  id: number,
  adminId: string,
): Promise<boolean> {
  try {
    const [row] = await db
      .select({ status: paymentRequests.status })
      .from(paymentRequests)
      .where(eq(paymentRequests.id, id))
      .limit(1);
    if (!row || row.status === "approved") return false;

    await db
      .update(paymentRequests)
      .set({ status: "rejected", decidedBy: adminId, decidedAt: new Date() })
      .where(eq(paymentRequests.id, id));
    return true;
  } catch {
    return false;
  }
}

export function generateAccessCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = randomBytes(12);
  const body = Array.from(bytes)
    .map((byte) => alphabet[byte % alphabet.length])
    .join("");
  return `UDP-${body.slice(0, 4)}-${body.slice(4, 8)}-${body.slice(8, 12)}`;
}
