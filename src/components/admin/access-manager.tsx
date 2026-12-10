"use client";

import { useState } from "react";
import { Check, Copy, Loader2, Plus, Power, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { ACCESS_PLANS, formatPkr } from "@/lib/plans";

export interface AdminAccessCode {
  id: number;
  code: string;
  planId: string;
  durationDays: number;
  maxUses: number;
  uses: number;
  active: boolean;
  note: string | null;
  expiresAt: string | null;
  createdAt: string;
}

export interface AdminAccessGrant {
  id: number;
  visitorHash: string;
  planId: string;
  displayCode: string | null;
  expiresAt: string | null;
  createdAt: string;
}

export interface AdminCodeRedemption {
  id: number;
  code: string;
  source: string;
  result: string;
  planId: string | null;
  visitorHash: string;
  createdAt: string;
}

export function AccessManager({
  initialCodes,
  grants,
  redemptions,
}: {
  initialCodes: AdminAccessCode[];
  grants: AdminAccessGrant[];
  redemptions: AdminCodeRedemption[];
}) {
  const [codes, setCodes] = useState(initialCodes);
  const [planId, setPlanId] = useState(ACCESS_PLANS[0].id);
  const [count, setCount] = useState("1");
  const [maxUses, setMaxUses] = useState("1");
  const [note, setNote] = useState("");
  const [expiresInDays, setExpiresInDays] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<number | null>(null);

  async function createCodes(event: React.FormEvent) {
    event.preventDefault();
    setCreating(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId,
          count: Number(count),
          maxUses: Number(maxUses),
          note,
          expiresInDays: expiresInDays ? Number(expiresInDays) : 0,
        }),
      });
      const data = (await res.json()) as { codes?: AdminAccessCode[]; error?: string };
      if (!res.ok || !data.codes) {
        setError(data.error ?? "Could not create codes");
        return;
      }
      setCodes((prev) => [...data.codes!, ...prev]);
      setNote("");
      setExpiresInDays("");
    } catch {
      setError("Could not create codes");
    } finally {
      setCreating(false);
    }
  }

  async function toggle(code: AdminAccessCode) {
    const next = !code.active;
    setCodes((prev) => prev.map((item) => (item.id === code.id ? { ...item, active: next } : item)));
    try {
      const res = await fetch("/api/admin/access", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: code.id, active: next }),
      });
      if (!res.ok) throw new Error("failed");
    } catch {
      setCodes((prev) =>
        prev.map((item) => (item.id === code.id ? { ...item, active: code.active } : item)),
      );
    }
  }

  async function remove(code: AdminAccessCode) {
    const snapshot = codes;
    setCodes((prev) => prev.filter((item) => item.id !== code.id));
    try {
      const res = await fetch(`/api/admin/access?id=${code.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("failed");
    } catch {
      setCodes(snapshot);
    }
  }

  async function copyCode(code: AdminAccessCode) {
    try {
      await navigator.clipboard.writeText(code.code);
      setCopied(code.id);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      setCopied(null);
    }
  }

  return (
    <div className="space-y-8">
      <form onSubmit={createCodes} className="rounded-2xl border border-border/70 bg-card/50 p-4 sm:p-5">
        <h2 className="text-sm font-bold">Generate access codes</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Send a code to a customer after you confirm their JazzCash or Raast payment.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          <div className="space-y-1.5">
            <Label>Pass</Label>
            <Select value={planId} onValueChange={setPlanId}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ACCESS_PLANS.map((plan) => (
                  <SelectItem key={plan.id} value={plan.id}>
                    {plan.name.en} — {formatPkr(plan.price)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="code-count">How many</Label>
            <Input
              id="code-count"
              type="number"
              min={1}
              max={25}
              value={count}
              onChange={(event) => setCount(event.target.value)}
              className="h-10"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="code-uses">Uses per code</Label>
            <Input
              id="code-uses"
              type="number"
              min={1}
              max={1000}
              value={maxUses}
              onChange={(event) => setMaxUses(event.target.value)}
              className="h-10"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="code-note">Note</Label>
            <Input
              id="code-note"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Customer name"
              maxLength={200}
              className="h-10"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="code-expiry">Code expires in (days)</Label>
            <Input
              id="code-expiry"
              type="number"
              min={1}
              max={3650}
              value={expiresInDays}
              onChange={(event) => setExpiresInDays(event.target.value)}
              placeholder="Never"
              className="h-10"
            />
          </div>
        </div>
        {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
        <Button type="submit" disabled={creating} className="mt-4 gap-2 font-bold">
          {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          {creating ? "Generating…" : "Generate codes"}
        </Button>
      </form>

      <div>
        <h2 className="text-sm font-bold">Access codes</h2>
        <div className="mt-3 overflow-x-auto rounded-2xl border border-border/70">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-card/60 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-3 py-2 text-start font-semibold">Code</th>
                <th className="px-3 py-2 text-start font-semibold">Pass</th>
                <th className="px-3 py-2 text-start font-semibold">Uses</th>
                <th className="px-3 py-2 text-start font-semibold">Note</th>
                <th className="px-3 py-2 text-end font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {codes.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-3 py-8 text-center text-muted-foreground">
                    No codes yet. Generate one above.
                  </td>
                </tr>
              ) : (
                codes.map((code) => (
                  <tr key={code.id} className="border-t border-border/60">
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        onClick={() => copyCode(code)}
                        className="inline-flex items-center gap-1.5 font-mono text-xs font-bold hover:text-primary"
                      >
                        {code.code}
                        {copied === code.id ? (
                          <Check className="h-3 w-3 text-primary" />
                        ) : (
                          <Copy className="h-3 w-3 text-muted-foreground" />
                        )}
                      </button>
                    </td>
                    <td className="px-3 py-2 text-xs">
                      {ACCESS_PLANS.find((plan) => plan.id === code.planId)?.name.en ?? code.planId}
                      <span className="text-muted-foreground"> · {code.durationDays}d</span>
                      <span className="mt-0.5 block text-[11px] text-muted-foreground">
                        {code.expiresAt
                          ? new Date(code.expiresAt).getTime() <= Date.now()
                            ? "Code expired"
                            : `Expires ${new Date(code.expiresAt).toLocaleDateString("en-PK", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })}`
                          : "No expiry"}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-xs tabular-nums">
                      {code.uses}/{code.maxUses}
                    </td>
                    <td className="max-w-40 truncate px-3 py-2 text-xs text-muted-foreground">
                      {code.note ?? "—"}
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => toggle(code)}
                          title={code.active ? "Disable" : "Enable"}
                          aria-label={code.active ? "Disable code" : "Enable code"}
                          className={code.active ? "text-primary" : "text-muted-foreground"}
                        >
                          <Power className="h-3.5 w-3.5" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              aria-label="Delete code"
                            >
                              <Trash2 className="h-3.5 w-3.5 text-destructive" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete this code?</AlertDialogTitle>
                              <AlertDialogDescription>
                                {code.code} will stop working immediately. Anyone already unlocked keeps
                                their access.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => remove(code)}>Delete</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h2 className="text-sm font-bold">Active access</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Devices with unlimited downloads right now.
        </p>
        <div className="mt-3 overflow-x-auto rounded-2xl border border-border/70">
          <table className="w-full min-w-[620px] text-sm">
            <thead className="bg-card/60 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-3 py-2 text-start font-semibold">Device</th>
                <th className="px-3 py-2 text-start font-semibold">Unlock code</th>
                <th className="px-3 py-2 text-start font-semibold">Pass</th>
                <th className="px-3 py-2 text-start font-semibold">Expires</th>
                <th className="px-3 py-2 text-start font-semibold">Started</th>
              </tr>
            </thead>
            <tbody>
              {grants.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-3 py-8 text-center text-muted-foreground">
                    No active passes yet.
                  </td>
                </tr>
              ) : (
                grants.map((grant) => (
                  <tr key={grant.id} className="border-t border-border/60">
                    <td className="px-3 py-2 font-mono text-[11px] text-muted-foreground">
                      {grant.visitorHash.slice(0, 12)}…
                    </td>
                    <td className="px-3 py-2 font-mono text-[11px] font-bold">
                      {grant.displayCode ?? "—"}
                    </td>
                    <td className="px-3 py-2 text-xs">
                      {ACCESS_PLANS.find((plan) => plan.id === grant.planId)?.name.en ?? grant.planId}
                    </td>
                    <td className="px-3 py-2 text-xs">
                      {grant.expiresAt
                        ? new Date(grant.expiresAt).toLocaleString("en-PK", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "Lifetime"}
                    </td>
                    <td className="px-3 py-2 text-xs text-muted-foreground">
                      {new Date(grant.createdAt).toLocaleDateString("en-PK", {
                        day: "numeric",
                        month: "short",
                      })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h2 className="text-sm font-bold">Code entries</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Every code a customer typed, and what happened. Codes marked <span className="font-semibold text-primary">ok</span>{" "}
          are registered in your website and unlocked access.
        </p>
        <div className="mt-3 overflow-x-auto rounded-2xl border border-border/70">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="bg-card/60 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-3 py-2 text-start font-semibold">Code entered</th>
                <th className="px-3 py-2 text-start font-semibold">Result</th>
                <th className="px-3 py-2 text-start font-semibold">Pass</th>
                <th className="px-3 py-2 text-start font-semibold">Device</th>
                <th className="px-3 py-2 text-start font-semibold">When</th>
              </tr>
            </thead>
            <tbody>
              {redemptions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-3 py-8 text-center text-muted-foreground">
                    No codes entered yet.
                  </td>
                </tr>
              ) : (
                redemptions.map((entry) => {
                  const tone =
                    entry.result === "ok"
                      ? "bg-primary/15 text-primary"
                      : entry.result === "invalid"
                        ? "bg-destructive/15 text-destructive"
                        : "bg-amber-500/15 text-amber-600 dark:text-amber-400";
                  const label =
                    entry.result === "ok"
                      ? "ok · registered"
                      : entry.result;
                  return (
                    <tr key={entry.id} className="border-t border-border/60">
                      <td className="px-3 py-2 font-mono text-[11px] font-bold">{entry.code}</td>
                      <td className="px-3 py-2">
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${tone}`}>
                          {label}
                        </span>
                        {entry.source === "grant" && (
                          <span className="ms-1 text-[10px] text-muted-foreground">shared code</span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-xs">
                        {entry.planId
                          ? (ACCESS_PLANS.find((plan) => plan.id === entry.planId)?.name.en ?? entry.planId)
                          : "—"}
                      </td>
                      <td className="px-3 py-2 font-mono text-[11px] text-muted-foreground">
                        {entry.visitorHash.slice(0, 12)}…
                      </td>
                      <td className="px-3 py-2 text-[11px] text-muted-foreground">
                        {new Date(entry.createdAt).toLocaleString("en-PK", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
