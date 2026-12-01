"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export interface ContentRow {
  key: string;
  label: string;
  value: string;
  kind: string;
}

export function ContentEditor({ initial }: { initial: ContentRow[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(initial);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function save(row: ContentRow) {
    setSavingKey(row.key);
    setError(null);
    try {
      const res = await fetch(`/api/admin/content/${encodeURIComponent(row.key)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value: row.value }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Could not save this block.");
        return;
      }
      toast.success(`${row.label} saved`);
      router.refresh();
    } catch {
      setError("Network error. Try again.");
    } finally {
      setSavingKey(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Website content</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Edit the homepage hero and footer text. Changes appear immediately on the site.
        </p>
      </div>

      {error && (
        <p role="alert" className="flex items-center gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          <AlertCircle className="h-4 w-4" /> {error}
        </p>
      )}

      <div className="grid gap-3">
        {rows.map((row) => (
          <div key={row.key} className="rounded-2xl border border-border/70 bg-card/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <Label htmlFor={`content-${row.key}`} className="text-sm font-semibold">
                  {row.label}
                </Label>
                <p className="font-mono text-[10px] text-muted-foreground">{row.key}</p>
              </div>
              <Button
                size="sm"
                onClick={() => save(row)}
                disabled={savingKey === row.key}
                className="gap-1.5"
              >
                {savingKey === row.key ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                Save
              </Button>
            </div>
            <Textarea
              id={`content-${row.key}`}
              value={row.value}
              onChange={(e) =>
                setRows((prev) =>
                  prev.map((item) =>
                    item.key === row.key ? { ...item, value: e.target.value } : item,
                  ),
                )
              }
              rows={row.value.length > 120 ? 4 : 2}
              maxLength={4000}
              className="mt-3"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
