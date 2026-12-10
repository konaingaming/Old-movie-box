import { desc, gt, isNull, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { accessCodes, accessGrants } from "@/lib/schema";
import { AccessManager, type AdminAccessCode, type AdminAccessGrant } from "@/components/admin/access-manager";

export const dynamic = "force-dynamic";

export default async function AdminAccessPage() {
  const [codeRows, grantRows] = await Promise.all([
    db.select().from(accessCodes).orderBy(desc(accessCodes.id)).limit(200),
    db
      .select()
      .from(accessGrants)
      .where(or(isNull(accessGrants.expiresAt), gt(accessGrants.expiresAt, new Date())))
      .orderBy(desc(accessGrants.createdAt))
      .limit(100),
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
    expiresAt: row.expiresAt ? row.expiresAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Access passes</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Every visitor gets 10 free downloads. After that they need a pass — generate a code once their
          payment is confirmed.
        </p>
      </div>
      <AccessManager initialCodes={initialCodes} grants={grants} />
    </div>
  );
}
