import type { Metadata } from "next";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { verifyActionToken } from "@/lib/action-token";
import { getPaymentRequestById } from "@/lib/access";
import { Logo } from "@/components/logo";
import { PaymentAction } from "@/components/payment-action";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Review payment",
  robots: { index: false, follow: false },
};

export default async function PaymentActionPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ t?: string }>;
}) {
  const { id } = await params;
  const { t } = await searchParams;
  const requestId = Number(id);
  const verified = verifyActionToken(t);

  const invalid = !Number.isInteger(requestId) || verified !== requestId;
  const record = invalid ? null : await getPaymentRequestById(requestId);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <div className="mx-auto w-full max-w-lg px-4 py-10">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>

        <div className="rounded-3xl border border-border/70 surface p-5 sm:p-6">
          {!record ? (
            <div className="text-center">
              <ShieldAlert className="mx-auto h-10 w-10 text-destructive" />
              <h1 className="mt-3 text-lg font-bold">This link is not valid</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                It may have expired or already been used. Open the dashboard to review payments.
              </p>
              <Link
                href="/admin/payments"
                className="mt-5 inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground"
              >
                Open the dashboard
              </Link>
            </div>
          ) : (
            <>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
                Payment review
              </p>
              <h1 className="mt-2 text-xl font-extrabold tracking-tight">
                Confirm or reject this payment
              </h1>
              <p className="mt-1 text-xs text-muted-foreground">
                Request #{record.id} · submitted{" "}
                {new Date(record.createdAt).toLocaleString("en-PK", {
                  day: "numeric",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>

              <div className="mt-5">
                <PaymentAction
                  token={t ?? ""}
                  payment={{
                    id: record.id,
                    name: record.name,
                    email: record.email,
                    planId: record.planId,
                    amountPkr: record.amountPkr,
                    durationDays: record.durationDays,
                    txnId: record.txnId,
                    note: record.note,
                    status: record.status,
                    createdAt: record.createdAt.toISOString(),
                  }}
                />
              </div>
            </>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Check that the money arrived in JazzCash/Raast before confirming.
        </p>
      </div>
    </div>
  );
}
