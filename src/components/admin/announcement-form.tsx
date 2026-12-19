"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Megaphone, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

export interface AnnouncementInitial {
  active: boolean;
  text: string;
  href: string;
  date: string;
}

export function AnnouncementForm({ initial }: { initial: AnnouncementInitial }) {
  const router = useRouter();
  const [active, setActive] = useState(initial.active);
  const [text, setText] = useState(initial.text);
  const [href, setHref] = useState(initial.href);
  const [date, setDate] = useState(initial.date);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/announcement", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active, text, href, date }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Could not save the announcement.");
        return;
      }
      toast.success("Announcement saved");
      router.refresh();
    } catch {
      setError("Network error. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Announcement banner</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          The slim banner shown at the top of every page. Use it to promote a new release,
          a sale or anything important. Leave it off when nothing is running.
        </p>
      </div>

      {error && (
        <p
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
        >
          <AlertCircle className="h-4 w-4" /> {error}
        </p>
      )}

      <div className="space-y-4 rounded-2xl border border-border/70 bg-card/60 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <Label className="text-sm font-semibold">Show the banner</Label>
            <p className="text-xs text-muted-foreground">Display it at the top of the site and app.</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={active}
            onClick={() => setActive((v) => !v)}
            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
              active ? "bg-primary" : "bg-secondary"
            }`}
          >
            <span
              className={`absolute top-0.5 h-6 w-6 rounded-full bg-background shadow transition-all ${
                active ? "left-[1.4rem]" : "left-0.5"
              }`}
            />
          </button>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="ann-text">Message</Label>
          <Input
            id="ann-text"
            value={text}
            maxLength={160}
            onChange={(e) => setText(e.target.value)}
            placeholder="Avengers: Doomsday — in cinemas this week!"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="ann-href">Link</Label>
            <Input
              id="ann-href"
              value={href}
              onChange={(e) => setHref(e.target.value)}
              placeholder="/trending/avengers-doomsday"
            />
            <p className="text-[11px] text-muted-foreground">Internal path or full https:// URL.</p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ann-date">Release date</Label>
            <Input
              id="ann-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            <p className="text-[11px] text-muted-foreground">Adds a live "releasing in X days" countdown.</p>
          </div>
        </div>

        <Button onClick={save} disabled={saving} className="gap-2">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save announcement
        </Button>
      </div>

      {text && (
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Preview</p>
          <div className="flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground">
            <Megaphone className="h-4 w-4 shrink-0" />
            <span className="truncate">{text}</span>
          </div>
        </div>
      )}
    </div>
  );
}