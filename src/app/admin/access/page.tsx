import { desc, gt, isNull, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { accessCodes, accessGrants, codeRedemptions } from "@/lib/schema";
import { AccessManager, type AdminAccessCode, type AdminAccessGrant } from "@/components/admin/access-manager";

export const dynamic = "force-dynamic";

export default async function AdminAccessPage() {
  const [codeRows, grantRows, redemptionRows] = await Promise.all([
    db.select().from(accessCodes).orderBy(desc(accessCodes.id)).limit(200),
    db
      .select()
      .from(accessGrants)
      .where(or(isNull(accessGrants.expiresAt), gt(accessGrants.expiresAt, new Date())))
      .orderBy(desc(accessGrants.createdAt))
      .limit(100),
    db
      .select()
      .from(codeRedemptions)
      .orderBy(desc(codeRedemptions.id))
      .limit(50),
  ]);

  const initialCodes: AdminAccessCode[] = codeRows.map((row) => ({
    id: row.id,
    code: row.code,
    planId: row.planId,
    durationDays: row.durationDays,
    maxUses: row.maxUses,
    uses: row.uses,
    active: row.active,
    note: row.note,
    expiresAt: row.expiresAt ? row.expiresAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
  }));

  const grants: AdminAccessGrant[] = grantRows.map((row) => ({
    id: row.id,
    visitorHash: row.visitorHash,
    planId: row.planId,
    displayCode: row.displayCode ?? null,
    expiresAt: row.expiresAt ? row.expiresAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
  }));

  const redemptions = redemptionRows.map((row) => ({
    id: row.id,
    code: row.code,
    source: row.source,
    result: row.result,
    planId: row.planId,
    visitorHash: row.visitorHash,
    createdAt: row.createdAt.toISOString(),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Access passes</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Downloads require an active pass — there is no free download allowance. Watching stays free
          with a daily limit. Generate a code once a payment is confirmed. Every code a customer
          enters is recorded below.
        </p>
      </div>
      <AccessManager initialCodes={initialCodes} grants={grants} redemptions={redemptions} />
    </div>
  );
}
