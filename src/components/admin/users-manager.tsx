"use client";

import { useMemo, useState } from "react";
import {
  BadgeCheck,
  Crown,
  Loader2,
  RefreshCw,
  Search,
  ShieldMinus,
  ShieldPlus,
  Ticket,
  Trash2,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { formatPkr, type AccessPlan } from "@/lib/plans";
import type { AdminUser } from "@/lib/admin-users";

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function shortDate(value: string | null): string {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function UsersManager({
  initial,
  plans,
  currentUserId,
}: {
  initial: AdminUser[];
  plans: AccessPlan[];
  currentUserId: string;
}) {
  const [users, setUsers] = useState(initial);
  const [planId, setPlanId] = useState(plans.find((plan) => plan.popular)?.id ?? plans[0].id);
  const [busy, setBusy] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (row) =>
        row.name.toLowerCase().includes(q) ||
        row.email.toLowerCase().includes(q) ||
        (row.accountCode ? row.accountCode.toLowerCase().includes(q) : false),
    );
  }, [users, query]);

  const totals = useMemo(
    () => ({
      accounts: users.length,
      activePasses: users.filter((row) => row.pass).length,
      admins: users.filter((row) => row.role === "admin").length,
    }),
    [users],
  );

  async function refresh() {
    setRefreshing(true);
    try {
      const res = await fetch("/api/admin/users", { cache: "no-store" });
      const data = (await res.json()) as { users?: AdminUser[] };
      if (res.ok && data.users) setUsers(data.users);
    } catch {
      toast.error("Could not refresh users.");
    } finally {
      setRefreshing(false);
    }
  }

  async function act(
    userId: string,
    action: "grant" | "revoke" | "make_admin" | "make_user",
    successText: string,
  ) {
    setBusy(userId);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, action, planId }),
      });
      const data = (await res.json()) as { ok?: boolean; users?: AdminUser[]; error?: string };
      if (!res.ok || !data.ok || !data.users) {
        toast.error(data.error ?? "Could not update the user.");
        return;
      }
      setUsers(data.users);
      toast.success(successText);
    } catch {
      toast.error("Could not update the user.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-border/70 bg-card/60 p-4">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            <UserRound className="h-3.5 w-3.5" /> Accounts
          </p>
          <p className="mt-2 text-2xl font-extrabold tabular-nums">{totals.accounts}</p>
        </div>
        <div className="rounded-2xl border border-border/70 bg-card/60 p-4">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            <Ticket className="h-3.5 w-3.5" /> Active passes
          </p>
          <p className="mt-2 text-2xl font-extrabold tabular-nums">{totals.activePasses}</p>
        </div>
        <div className="rounded-2xl border border-border/70 bg-card/60 p-4">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            <Crown className="h-3.5 w-3.5" /> Admins
          </p>
          <p className="mt-2 text-2xl font-extrabold tabular-nums">{totals.admins}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name, email or account code"
            className="h-9 ps-8"
            aria-label="Search users"
          />
        </div>
        <div className="w-40">
          <Select value={planId} onValueChange={setPlanId}>
            <SelectTrigger className="h-9 w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {plans.map((plan) => (
                <SelectItem key={plan.id} value={plan.id}>
                  {plan.name.en} — {formatPkr(plan.price)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button variant="outline" size="sm" onClick={refresh} disabled={refreshing} className="gap-1.5">
          {refreshing ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <RefreshCw className="h-3.5 w-3.5" />
          )}
          Refresh
        </Button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border/70">
        <table className="w-full min-w-[860px] text-sm">
          <thead className="bg-card/60 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-3 py-2 text-start font-semibold">Account</th>
              <th className="px-3 py-2 text-start font-semibold">Pass</th>
              <th className="px-3 py-2 text-start font-semibold">Payments</th>
              <th className="px-3 py-2 text-start font-semibold">Joined</th>
              <th className="px-3 py-2 text-end font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-3 py-10 text-center text-muted-foreground">
                  {users.length === 0
                    ? "No accounts yet. Users appear here as they sign up."
                    : "No accounts match your search."}
                </td>
              </tr>
            ) : (
              filtered.map((row) => {
                const isSelf = row.id === currentUserId;
                const isAdmin = row.role === "admin";
                const pending = busy === row.id;
                return (
                  <tr key={row.id} className="border-t border-border/60 align-top">
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-[11px] font-bold text-primary">
                          {initials(row.name) || <UserRound className="h-3.5 w-3.5" />}
                        </span>
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 truncate text-xs font-bold">
                            {row.name}
                            {isAdmin && (
                              <span className="inline-flex items-center gap-0.5 rounded-full bg-primary/15 px-1.5 py-0.5 text-[9px] font-bold uppercase text-primary">
                                <BadgeCheck className="h-2.5 w-2.5" /> Admin
                              </span>
                            )}
                          </p>
                          <p className="truncate text-[11px] text-muted-foreground">{row.email}</p>
                          {row.accountCode && (
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(row.accountCode ?? "").then(
                                  () => toast.success("Account code copied"),
                                  () => toast.error("Could not copy code"),
                                );
                              }}
                              className="mt-0.5 inline-flex items-center gap-1 font-mono text-[10px] font-bold tracking-wider text-primary hover:underline"
                              title="Copy account code"
                            >
                              {row.accountCode}
                            </button>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      {row.pass ? (
                        <div className="space-y-0.5">
                          <p className="text-xs font-semibold text-primary">{row.pass.planName}</p>
                          <p className="text-[11px] text-muted-foreground">
                            {row.pass.displayCode ?? "—"}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            {row.pass.expiresAt
                              ? `Expires ${shortDate(row.pass.expiresAt)}`
                              : "Lifetime"}
                            {row.downloads > 0 ? ` · ${row.downloads} downloads` : ""}
                          </p>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">Free plan</span>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      {row.payments.total > 0 ? (
                        <div className="space-y-0.5 text-[11px]">
                          <p className="font-semibold">
                            {row.payments.approved}/{row.payments.total} approved
                          </p>
                          <p className="text-muted-foreground">
                            {formatPkr(row.payments.spent)} paid
                          </p>
                          {row.payments.pending > 0 && (
                            <p className="font-semibold text-amber-500">
                              {row.payments.pending} pending
                            </p>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">None</span>
                      )}
                    </td>
                    <td className="px-3 py-3 text-xs text-muted-foreground">
                      {shortDate(row.createdAt)}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        {row.pass ? (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={pending}
                                className="gap-1"
                              >
                                <Trash2 className="h-3 w-3 text-destructive" /> Revoke
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Revoke this pass?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  {row.name} will go back to the free limit immediately.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => act(row.id, "revoke", "Pass revoked")}
                                >
                                  Revoke
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        ) : (
                          <Button
                            type="button"
                            size="sm"
                            disabled={pending}
                            onClick={() => act(row.id, "grant", "Pass granted")}
                            className="gap-1"
                          >
                            {pending ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Ticket className="h-3 w-3" />
                            )}
                            Grant pass
                          </Button>
                        )}
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          disabled={pending || (isSelf && isAdmin)}
                          title={isAdmin ? "Make regular user" : "Make admin"}
                          aria-label={isAdmin ? "Remove admin" : "Make admin"}
                          onClick={() =>
                            act(
                              row.id,
                              isAdmin ? "make_user" : "make_admin",
                              isAdmin ? "Admin role removed" : "Admin role granted",
                            )
                          }
                        >
                          {isAdmin ? (
                            <ShieldMinus className="h-3.5 w-3.5 text-muted-foreground" />
                          ) : (
                            <ShieldPlus className="h-3.5 w-3.5 text-primary" />
                          )}
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
