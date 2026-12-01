"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PlatformBadge } from "@/components/platform-icon";

export interface AdminPlatform {
  id: number;
  slug: string;
  name: string;
  brandColor: string;
  enabled: boolean;
  sortOrder: number;
  downloadPolicy: string;
  policyNote: string | null;
}

const POLICIES = [
  { value: "permitted", label: "Download permitted" },
  { value: "restricted", label: "Metadata only (restricted)" },
  { value: "authorized_only", label: "Owner authorization required" },
];

export function PlatformsManager({ initial }: { initial: AdminPlatform[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(initial);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  function patchLocal(id: number, patch: Partial<AdminPlatform>) {
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  }

  async function save(row: AdminPlatform) {
    setSavingId(row.id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/platforms/${row.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: row.name,
          brandColor: row.brandColor,
          enabled: row.enabled,
          sortOrder: row.sortOrder,
          downloadPolicy: row.downloadPolicy,
          policyNote: row.policyNote ?? "",
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Could not save the platform.");
        return;
      }
      toast.success(`${row.name} updated`);
      router.refresh();
    } catch {
      setError("Network error. Try again.");
    } finally {
      setSavingId(null);
    }
  }

  async function toggle(row: AdminPlatform, enabled: boolean) {
    patchLocal(row.id, { enabled });
    try {
      const res = await fetch(`/api/admin/platforms/${row.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled }),
      });
      if (!res.ok) throw new Error();
      toast.success(enabled ? `${row.name} enabled` : `${row.name} hidden`);
      router.refresh();
    } catch {
      patchLocal(row.id, { enabled: !enabled });
      toast.error("Could not update the platform");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Supported platforms</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Control which platforms appear, their policy and the message shown to visitors.
        </p>
      </div>

      {error && (
        <p role="alert" className="flex items-center gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          <AlertCircle className="h-4 w-4" /> {error}
        </p>
      )}

      <div className="grid gap-3">
        {rows.map((row) => (
          <div key={row.id} className="rounded-2xl border border-border/70 bg-card/60 p-4">
            <div className="flex flex-wrap items-start gap-3">
              <PlatformBadge slug={row.slug} color={row.brandColor} name={row.name} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Input
                    value={row.name}
                    onChange={(e) => patchLocal(row.id, { name: e.target.value })}
                    className="h-8 w-40 text-sm font-semibold"
                    aria-label="Platform name"
                  />
                  <span className="rounded-full border border-border/70 px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                    {row.slug}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {row.enabled ? "Visible on the site" : "Hidden from visitors"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={row.enabled}
                  onCheckedChange={(checked) => toggle(row, checked)}
                  aria-label={`Toggle ${row.name}`}
                />
                <input
                  type="color"
                  value={row.brandColor}
                  onChange={(e) => patchLocal(row.id, { brandColor: e.target.value })}
                  aria-label={`${row.name} brand colour`}
                  className="h-8 w-9 cursor-pointer rounded border border-border bg-transparent"
                />
              </div>
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-[220px_minmax(0,1fr)_auto] md:items-end">
              <div className="space-y-1.5">
                <Label>Download policy</Label>
                <Select
                  value={row.downloadPolicy}
                  onValueChange={(value) => patchLocal(row.id, { downloadPolicy: value })}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {POLICIES.map((policy) => (
                      <SelectItem key={policy.value} value={policy.value}>
                        {policy.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={`note-${row.id}`}>Visitor message</Label>
                <Textarea
                  id={`note-${row.id}`}
                  value={row.policyNote ?? ""}
                  onChange={(e) => patchLocal(row.id, { policyNote: e.target.value })}
                  rows={2}
                  maxLength={600}
                />
              </div>
              <Button
                onClick={() => save(row)}
                disabled={savingId === row.id}
                className="gap-1.5"
              >
                {savingId === row.id ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Save
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
