import { desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { paymentRequests } from "@/lib/schema";
import { PaymentsManager, type AdminPayment } from "@/components/admin/payments-manager";

export const dynamic = "force-dynamic";

export default async function AdminPaymentsPage() {
  const rows = await db
    .select()
    .from(paymentRequests)
    .orderBy(desc(paymentRequests.id))
    .limit(200);

  const initial: AdminPayment[] = rows.map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    planId: row.planId,
    amountPkr: row.amountPkr,
    durationDays: row.durationDays,
    txnId: row.txnId,
    note: row.note,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
    decidedAt: row.decidedAt ? row.decidedAt.toISOString() : null,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Payments</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Check the money arrived in JazzCash/Raast, then approve. The buyer unlocks automatically on
          their device — no codes to copy.
        </p>
      </div>
      <PaymentsManager initial={initial} />
    </div>
  );
}
