import { desc } from "drizzle-orm";
import { inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { accessGrants, paymentRequests } from "@/lib/schema";
import { Bell, CheckCircle2, Webhook } from "lucide-react";
import { PaymentsManager, type AdminPayment } from "@/components/admin/payments-manager";
import { notificationChannels } from "@/lib/notify";
import { TestAlertButton } from "@/components/admin/test-alert-button";

export const dynamic = "force-dynamic";

export default async function AdminPaymentsPage() {
  const channels = notificationChannels();
  const rows = await db
    .select()
    .from(paymentRequests)
    .orderBy(desc(paymentRequests.id))
    .limit(200);

  const grantIds = rows
    .map((row) => row.grantId)
    .filter((id): id is number => typeof id === "number");
  const grants = grantIds.length
    ? await db
        .select({ id: accessGrants.id, displayCode: accessGrants.displayCode })
        .from(accessGrants)
        .where(inArray(accessGrants.id, grantIds))
    : [];
  const codeById = new Map(grants.map((grant) => [grant.id, grant.displayCode]));

  const initial: AdminPayment[] = rows.map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    planId: row.planId,
    amountPkr: row.amountPkr,
    durationDays: row.durationDays,
    txnId: row.txnId,
    note: row.note,
    proofImageId: row.proofImageId ?? null,
    status: row.status,
    code: row.grantId ? codeById.get(row.grantId) ?? null : null,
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
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-border/70 bg-card/50 p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-sm font-bold">
              <Bell className="h-4 w-4 text-primary" />
              Where payments arrive
            </h2>
            <TestAlertButton />
          </div>
          <ul className="mt-2 space-y-1.5 text-xs text-muted-foreground">
            <li>• Every submission appears in the table below, newest first.</li>
            <li>• The customer also enters their transaction ID, so you can match it in JazzCash.</li>
            <li>
              •{" "}
              {channels.callmebot
                ? "WhatsApp alerts are ON — every payment sends a WhatsApp message to your phone."
                : channels.telegram
                  ? "Telegram alerts are ON — every payment sends a message to your phone."
                  : "Phone alerts are OFF. Add WHATSAPP_CALLMEBOT_KEY (free, 2 min setup) to get a WhatsApp message on every payment."}
            </li>
            <li>• This dashboard also chimes and shows a popup the moment a payment arrives.</li>
            {!channels.callmebot && !channels.telegram && (
              <li className="pt-1 text-foreground/80">
                <strong>Free WhatsApp setup (2 min):</strong> save +34 644 51 95 23 on WhatsApp, send it
                exactly: <code className="rounded bg-muted px-1">I allow callmebot to send me messages</code>.
                You get an API key. Add it in Netlify as <code className="rounded bg-muted px-1">WHATSAPP_CALLMEBOT_KEY</code>,
                then press <em>Send test alert</em> above.
              </li>
            )}
          </ul>
        </div>
        <div className="rounded-2xl border border-border/70 bg-card/50 p-4">
          <h2 className="flex items-center gap-2 text-sm font-bold">
            <Webhook className="h-4 w-4 text-primary" />
            Auto unlock
          </h2>
          <ul className="mt-2 space-y-1.5 text-xs text-muted-foreground">
            <li>• Approve once and the buyer's page unlocks within seconds — no code to send.</li>
            <li>
              •{" "}
              {process.env.PAYMENT_WEBHOOK_SECRET
                ? "Gateway webhook is ON — confirmed payments unlock with no click."
                : "Add PAYMENT_WEBHOOK_SECRET and point your gateway at /api/payments/webhook to unlock with no click."}
            </li>
            <li>• Approving twice is safe: access is granted only once.</li>
          </ul>
          <p className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold text-primary">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Free limit: 10 downloads per device
          </p>
        </div>
      </div>

      <PaymentsManager initial={initial} />
    </div>
  );
}
