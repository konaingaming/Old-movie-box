"use client";

import { useState } from "react";
import { Check, ImageIcon, Loader2, RefreshCw, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { formatPkr, accessPlanById } from "@/lib/plans";

export interface AdminPayment {
  id: number;
  name: string;
  email: string;
  planId: string;
  amountPkr: number;
  durationDays: number;
  txnId: string;
  note: string | null;
  proofImageId?: string | null;
  status: string;
  code?: string | null;
  createdAt: string;
  decidedAt: string | null;
}

const TABS = ["pending", "approved", "rejected"] as const;
type Tab = (typeof TABS)[number];

export function PaymentsManager({ initial }: { initial: AdminPayment[] }) {
  const [rows, setRows] = useState(initial);
  const [tab, setTab] = useState<Tab>("pending");
  const [busy, setBusy] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [proofOpen, setProofOpen] = useState<AdminPayment | null>(null);
  const [viewed, setViewed] = useState<Set<number>>(new Set());

  function openProof(row: AdminPayment) {
    setProofOpen(row);
    setViewed((prev) => new Set(prev).add(row.id));
  }

  const proofUrl = (row: AdminPayment) =>
    row.proofImageId ? `/api/admin/payments/proof/${row.proofImageId}` : null;

  const isPending = (status: string) => status === "pending" || status === "approving";
  const visible = rows.filter((row) =>
    tab === "pending" ? isPending(row.status) : row.status === tab,
  );
  const pendingCount = rows.filter((row) => isPending(row.status)).length;

  async function refresh() {
    setRefreshing(true);
    try {
      const res = await fetch("/api/admin/payments", { cache: "no-store" });
      const data = (await res.json()) as { requests?: AdminPayment[] };
      if (res.ok && data.requests) setRows(data.requests);
    } catch {
      toast.error("Could not refresh payments.");
    } finally {
      setRefreshing(false);
    }
  }

  async function act(id: number, action: "approve" | "reject") {
    setBusy(id);
    try {
      const res = await fetch("/api/admin/payments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        toast.error(
          action === "approve"
            ? "Could not approve. Refresh and try again."
            : "Could not reject. Refresh and try again.",
        );
        return;
      }
      setRows((prev) =>
        prev.map((row) =>
          row.id === id
            ? { ...row, status: action === "approve" ? "approved" : "rejected", decidedAt: new Date().toISOString() }
            : row,
        ),
      );
      toast.success(
        action === "approve"
          ? "Approved. The customer is unlocked on their device."
          : "Rejected. The customer will see it was declined.",
      );
    } catch {
      toast.error("Network error. Try again.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-xl border border-border/70 bg-card/50 p-1">
          {TABS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setTab(item)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                tab === item
                  ? "bg-primary/15 text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {item}
              {item === "pending" && pendingCount > 0 && (
                <span className="ms-1.5 rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground">
                  {pendingCount}
                </span>
              )}
            </button>
          ))}
        </div>
        <Button variant="outline" size="sm" onClick={refresh} disabled={refreshing} className="gap-1.5">
          {refreshing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
          Refresh
        </Button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border/70">
        <table className="w-full min-w-[860px] text-sm">
          <thead className="bg-card/60 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-3 py-2 text-start font-semibold">Customer</th>
              <th className="px-3 py-2 text-start font-semibold">Pass</th>
              <th className="px-3 py-2 text-start font-semibold">Amount</th>
              <th className="px-3 py-2 text-start font-semibold">Transaction</th>
              <th className="px-3 py-2 text-start font-semibold">Proof</th>
              <th className="px-3 py-2 text-start font-semibold">Date</th>
              <th className="px-3 py-2 text-end font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-3 py-10 text-center text-muted-foreground">
                  {tab === "pending"
                    ? "No payments waiting for review."
                    : `No ${tab} payments yet.`}
                </td>
              </tr>
            ) : (
              visible.map((row) => {
                const plan = accessPlanById(row.planId);
                return (
                  <tr key={row.id} className="border-t border-border/60 align-top">
                    <td className="px-3 py-2.5">
                      <p className="text-xs font-semibold">{row.name}</p>
                      <p className="text-[11px] text-muted-foreground">{row.email}</p>
                    </td>
                    <td className="px-3 py-2.5 text-xs">
                      {plan?.name.en ?? row.planId}
                      <span className="text-muted-foreground"> · {row.durationDays}d</span>
                    </td>
                    <td className="px-3 py-2.5 text-xs font-semibold tabular-nums">
                      {formatPkr(row.amountPkr)}
                    </td>
                    <td className="px-3 py-2.5">
                      <p className="font-mono text-[11px] font-bold">{row.txnId}</p>
                      {row.code && (
                        <p className="mt-0.5 font-mono text-[11px] font-bold text-primary">{row.code}</p>
                      )}
                      {row.note && (
                        <p className="mt-0.5 max-w-52 truncate text-[11px] text-muted-foreground">
                          {row.note}
                        </p>
                      )}
                    </td>
                    <td className="px-3 py-2.5">
                      {row.proofImageId ? (
                        <button
                          type="button"
                          onClick={() => openProof(row)}
                          className="group relative block h-14 w-14 overflow-hidden rounded-lg border border-border/70 bg-muted"
                          aria-label="View payment screenshot"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={proofUrl(row) ?? undefined}
                            alt="Payment screenshot"
                            className="h-full w-full object-cover transition-transform group-hover:scale-105"
                          />
                          <span className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-opacity group-hover:bg-black/40 group-hover:opacity-100">
                            <ImageIcon className="h-4 w-4 text-white" />
                          </span>
                        </button>
                      ) : (
                        <span className="text-[11px] text-muted-foreground">No image</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-[11px] text-muted-foreground">
                      {new Date(row.createdAt).toLocaleString("en-PK", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center justify-end gap-1.5">
                        {isPending(row.status) ? (
                          <>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  size="sm"
                                  className="h-7 gap-1 px-2.5 text-xs"
                                  disabled={
                                    busy === row.id ||
                                    (Boolean(row.proofImageId) && !viewed.has(row.id))
                                  }
                                  title={
                                    row.proofImageId && !viewed.has(row.id)
                                      ? "Open the payment screenshot first"
                                      : undefined
                                  }
                                >
                                  {busy === row.id ? (
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                  ) : (
                                    <Check className="h-3 w-3" />
                                  )}
                                  Approve
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Approve this payment?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    {row.name} · {plan?.name.en ?? row.planId} ·{" "}
                                    {formatPkr(row.amountPkr)} · TXN {row.txnId}. Their device unlocks
                                    instantly.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                {row.proofImageId && (
                                  <div className="overflow-hidden rounded-xl border border-border/70 bg-muted">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src={proofUrl(row) ?? undefined}
                                      alt="Payment screenshot"
                                      className="max-h-72 w-full object-contain"
                                    />
                                  </div>
                                )}
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => act(row.id, "approve")}>
                                    Approve & unlock
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 gap-1 px-2.5 text-xs"
                              disabled={busy === row.id}
                              onClick={() => act(row.id, "reject")}
                            >
                              <X className="h-3 w-3" />
                              Reject
                            </Button>
                          </>
                        ) : (
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                              row.status === "approved"
                                ? "bg-primary/15 text-primary"
                                : "bg-destructive/15 text-destructive"
                            }`}
                          >
                            {row.status}
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <Dialog open={Boolean(proofOpen)} onOpenChange={(open) => !open && setProofOpen(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Payment screenshot</DialogTitle>
            <DialogDescription>
              {proofOpen
                ? `${proofOpen.name} · ${formatPkr(proofOpen.amountPkr)} · TXN ${proofOpen.txnId}`
                : ""}
            </DialogDescription>
          </DialogHeader>
          {proofOpen && proofUrl(proofOpen) && (
            <div className="overflow-hidden rounded-xl border border-border/70 bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={proofUrl(proofOpen) ?? undefined}
                alt="Payment screenshot"
                className="max-h-[70vh] w-full object-contain"
              />
            </div>
          )}
          <div className="flex justify-end">
            <Button variant="outline" onClick={() => setProofOpen(null)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
