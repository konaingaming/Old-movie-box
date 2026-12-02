"use client";

import { useState } from "react";
import { Check, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPkr, accessPlanById } from "@/lib/plans";

export interface ActionPayment {
  id: number;
  name: string;
  email: string;
  planId: string;
  amountPkr: number;
  durationDays: number;
  txnId: string;
  note: string | null;
  status: string;
  createdAt: string;
}

export function PaymentAction({
  payment,
  token,
}: {
  payment: ActionPayment;
  token: string;
}) {
  const [state, setState] = useState<"idle" | "working" | "approved" | "rejected">(
    payment.status === "approved" ? "approved" : payment.status === "rejected" ? "rejected" : "idle",
  );
  const [code, setCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const plan = accessPlanById(payment.planId);

  async function act(action: "approve" | "reject") {
    setState("working");
    setError(null);
    try {
      const res = await fetch("/api/payments/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: payment.id, token, action }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        status?: string;
        code?: string | null;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setState("idle");
        setError(
          data.error === "already_approved"
            ? "This payment is already approved."
            : "Could not update. Try again.",
        );
        return;
      }
      if (action === "approve") {
        setCode(data.code ?? null);
        setState("approved");
      } else {
        setState("rejected");
      }
    } catch {
      setState("idle");
      setError("Network error. Try again.");
    }
  }

  return (
    <div className="space-y-5">
      <dl className="grid gap-2 text-sm sm:grid-cols-2">
        <div className="rounded-xl border border-border/70 bg-background/50 p-3">
          <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">Customer</dt>
          <dd className="mt-0.5 font-semibold">{payment.name}</dd>
          <dd className="text-xs text-muted-foreground">{payment.email}</dd>
        </div>
        <div className="rounded-xl border border-border/70 bg-background/50 p-3">
          <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">Pass</dt>
          <dd className="mt-0.5 font-semibold">{plan?.name.en ?? payment.planId}</dd>
          <dd className="text-xs text-muted-foreground">{payment.durationDays} day(s)</dd>
        </div>
        <div className="rounded-xl border border-border/70 bg-background/50 p-3">
          <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">Amount</dt>
          <dd className="mt-0.5 font-mono font-bold">{formatPkr(payment.amountPkr)}</dd>
        </div>
        <div className="rounded-xl border border-border/70 bg-background/50 p-3">
          <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">Transaction ID</dt>
          <dd className="mt-0.5 break-all font-mono text-xs font-bold">{payment.txnId}</dd>
        </div>
      </dl>

      {payment.note && (
        <p className="rounded-xl border border-border/70 bg-background/50 p-3 text-xs text-muted-foreground">
          {payment.note}
        </p>
      )}

      {state === "approved" && (
        <div className="rounded-2xl border border-primary/40 bg-primary/5 p-4">
          <p className="flex items-center gap-2 text-sm font-bold text-primary">
            <Check className="h-4 w-4" />
            Approved — access unlocked
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {payment.name} is unlocked on their device now.
          </p>
          {code && (
            <div className="mt-3 rounded-xl border border-border/70 bg-background/70 p-3">
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                Unlock code
              </p>
              <p className="mt-0.5 font-mono text-lg font-extrabold tracking-widest">{code}</p>
            </div>
          )}
        </div>
      )}

      {state === "rejected" && (
        <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-4">
          <p className="flex items-center gap-2 text-sm font-bold text-destructive">
            <X className="h-4 w-4" />
            Rejected
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            This payment is closed and the customer stays locked.
          </p>
        </div>
      )}

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      {state === "idle" && (
        <div className="grid gap-2 sm:grid-cols-2">
          <Button
            size="lg"
            className="h-12 gap-2 font-bold"
            onClick={() => act("approve")}
          >
            <Check className="h-4 w-4" />
            Confirm payment & unlock
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="h-12 gap-2 font-bold"
            onClick={() => act("reject")}
          >
            <X className="h-4 w-4" />
            Reject
          </Button>
        </div>
      )}

      {state === "working" && (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Saving…
        </p>
      )}
    </div>
  );
}
