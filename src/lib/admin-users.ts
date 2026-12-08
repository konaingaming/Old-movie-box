import { and, desc, eq, gt, inArray, isNull, or, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { accessGrants, downloads, paymentRequests, user } from "@/lib/schema";
import { accessPlanById } from "@/lib/plans";
import { ensureAccountCode } from "@/lib/account-code";

export interface AdminUserPass {
  planId: string;
  planName: string;
  displayCode: string | null;
  expiresAt: string | null;
  startedAt: string;
}

export interface AdminUserPayments {
  total: number;
  approved: number;
  pending: number;
  spent: number;
  lastAt: string | null;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  image: string | null;
  accountCode: string | null;
  createdAt: string;
  downloads: number;
  pass: AdminUserPass | null;
  payments: AdminUserPayments;
}

export async function loadAdminUsers(): Promise<AdminUser[]> {
  const rows = await db.select().from(user).orderBy(desc(user.createdAt)).limit(300);
  const ids = rows.map((row) => row.id);
  const emails = rows.map((row) => row.email);

  const codeByUser = new Map<string, string | null>();
  await Promise.all(
    rows.map(async (row) => {
      codeByUser.set(
        row.id,
        row.accountCode ?? (row.role === "admin" ? null : await ensureAccountCode(row.id)),
      );
    }),
  );

  const grants = ids.length
    ? await db
        .select()
        .from(accessGrants)
        .where(
          and(
            inArray(accessGrants.userId, ids),
            or(isNull(accessGrants.expiresAt), gt(accessGrants.expiresAt, new Date())),
          ),
        )
        .orderBy(desc(accessGrants.createdAt))
    : [];

  const grantByUser = new Map<string, (typeof grants)[number]>();
  for (const grant of grants) {
    if (grant.userId && !grantByUser.has(grant.userId)) grantByUser.set(grant.userId, grant);
  }

  const visitorHashes = Array.from(
    new Set(grants.map((grant) => grant.visitorHash).filter(Boolean)),
  );
  const downRows = visitorHashes.length
    ? await db
        .select({ visitorHash: downloads.visitorHash, n: sql<string>`count(*)` })
        .from(downloads)
        .where(inArray(downloads.visitorHash, visitorHashes))
        .groupBy(downloads.visitorHash)
    : [];
  const downByVisitor = new Map(downRows.map((row) => [row.visitorHash, Number(row.n)]));

  const payments = emails.length
    ? await db
        .select({
          email: paymentRequests.email,
          status: paymentRequests.status,
          amountPkr: paymentRequests.amountPkr,
          createdAt: paymentRequests.createdAt,
        })
        .from(paymentRequests)
        .where(inArray(paymentRequests.email, emails))
        .orderBy(desc(paymentRequests.id))
    : [];

  const paymentByEmail = new Map<string, AdminUserPayments>();
  for (const payment of payments) {
    const entry =
      paymentByEmail.get(payment.email) ??
      { total: 0, approved: 0, pending: 0, spent: 0, lastAt: null };
    entry.total += 1;
    if (payment.status === "approved") {
      entry.approved += 1;
      entry.spent += payment.amountPkr;
    }
    if (payment.status === "pending" || payment.status === "approving") entry.pending += 1;
    if (!entry.lastAt) entry.lastAt = payment.createdAt.toISOString();
    paymentByEmail.set(payment.email, entry);
  }

  return rows.map((row) => {
    const grant = grantByUser.get(row.id) ?? null;
    const plan = grant ? accessPlanById(grant.planId) : undefined;
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
      image: row.image,
      accountCode: row.accountCode ?? codeByUser.get(row.id) ?? null,
      createdAt: row.createdAt.toISOString(),
      downloads: grant ? downByVisitor.get(grant.visitorHash) ?? 0 : 0,
      pass: grant
        ? {
            planId: grant.planId,
            planName: plan ? plan.name.en : grant.planId,
            displayCode: grant.displayCode,
            expiresAt: grant.expiresAt ? grant.expiresAt.toISOString() : null,
            startedAt: grant.createdAt.toISOString(),
          }
        : null,
      payments:
        paymentByEmail.get(row.email) ??
        { total: 0, approved: 0, pending: 0, spent: 0, lastAt: null },
    };
  });
}
