"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  Eye,
  ImagePlus,
  Loader2,
  MousePointerClick,
  Pencil,
  Plus,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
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
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AD_POSITIONS } from "@/lib/types";

export interface AdminAd {
  id: number;
  title: string;
  description: string | null;
  imageUrl: string | null;
  destinationUrl: string;
  position: string;
  html: string | null;
  status: string;
  requesterName: string | null;
  requesterEmail: string | null;
  enabled: boolean;
  startDate: string | null;
  endDate: string | null;
  impressions: number;
  clicks: number;
  createdAt: string;
}

function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 16);
}

function positionLabel(value: string) {
  return AD_POSITIONS.find((p) => p.value === value)?.label ?? value;
}

export function AdsManager({ initialAds }: { initialAds: AdminAd[] }) {
  const router = useRouter();
  const [ads, setAds] = useState<AdminAd[]>(initialAds);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminAd | null>(null);
  const [deleting, setDeleting] = useState<AdminAd | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const totals = ads.reduce(
    (acc, ad) => ({
      impressions: acc.impressions + ad.impressions,
      clicks: acc.clicks + ad.clicks,
      active: acc.active + (ad.enabled ? 1 : 0),
    }),
    { impressions: 0, clicks: 0, active: 0 },
  );

  function openCreate() {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(ad: AdminAd) {
    setEditing(ad);
    setDialogOpen(true);
  }

  async function toggle(ad: AdminAd, enabled: boolean) {
    setBusyId(ad.id);
    try {
      const res = await fetch(`/api/admin/ads/${ad.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled }),
      });
      if (!res.ok) throw new Error();
      setAds((prev) => prev.map((item) => (item.id === ad.id ? { ...item, enabled } : item)));
      toast.success(enabled ? "Advertisement enabled" : "Advertisement paused");
      router.refresh();
    } catch {
      toast.error("Could not update the advertisement");
    } finally {
      setBusyId(null);
    }
  }

  async function review(ad: AdminAd, status: "approved" | "rejected") {
    setBusyId(ad.id);
    try {
      const res = await fetch(`/api/admin/ads/${ad.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, enabled: status === "approved" }),
      });
      if (!res.ok) throw new Error();
      setAds((prev) =>
        prev.map((item) =>
          item.id === ad.id ? { ...item, status, enabled: status === "approved" } : item,
        ),
      );
      toast.success(status === "approved" ? "Advertisement approved and live" : "Advertisement rejected");
      router.refresh();
    } catch {
      toast.error("Could not update the request");
    } finally {
      setBusyId(null);
    }
  }

  async function remove() {
    if (!deleting) return;
    setBusyId(deleting.id);
    try {
      const res = await fetch(`/api/admin/ads/${deleting.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setAds((prev) => prev.filter((item) => item.id !== deleting.id));
      toast.success("Advertisement deleted");
      setDeleting(null);
      router.refresh();
    } catch {
      toast.error("Could not delete the advertisement");
    } finally {
      setBusyId(null);
    }
  }

  function upsert(ad: AdminAd) {
    setAds((prev) => {
      const exists = prev.some((item) => item.id === ad.id);
      return exists ? prev.map((item) => (item.id === ad.id ? ad : item)) : [ad, ...prev];
    });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Advertisements</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Your own ad network: upload creative, choose placements and track performance.
          </p>
        </div>
        <Button onClick={openCreate} className="gap-1.5 font-semibold">
          <Plus className="h-4 w-4" /> New advertisement
        </Button>
      </div>

      <PendingRequests ads={ads.filter((ad) => ad.status === "pending")} busyId={busyId} onReview={review} />

      <div className="grid gap-3 sm:grid-cols-4">
        {[
          { label: "Total ads", value: ads.length, icon: BarChart3 },
          { label: "Active", value: totals.active, icon: Eye },
          { label: "Impressions", value: totals.impressions, icon: Eye },
          { label: "Clicks", value: totals.clicks, icon: MousePointerClick },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-border/70 bg-card/60 p-4">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {stat.label}
              </p>
              <stat.icon className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-2 text-2xl font-extrabold tabular-nums">{stat.value.toLocaleString()}</p>
          </div>
        ))}
      </div>

      {ads.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border/80 bg-card/40 p-10 text-center">
          <p className="text-sm font-medium">No advertisements yet</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Create your first placement to show it on the homepage.
          </p>
          <Button onClick={openCreate} className="mt-4 gap-1.5">
            <Plus className="h-4 w-4" /> New advertisement
          </Button>
        </div>
      ) : (
        <div className="grid gap-3">
          {ads.map((ad) => (
            <div
              key={ad.id}
              className="rounded-2xl border border-border/70 bg-card/60 p-4"
            >
              <div className="flex flex-wrap items-start gap-3">
                {ad.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={ad.imageUrl}
                    alt=""
                    className="h-16 w-24 shrink-0 rounded-lg border border-border/60 object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-24 shrink-0 items-center justify-center rounded-lg border border-border/60 bg-secondary text-muted-foreground">
                    <ImagePlus className="h-5 w-5" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-bold">{ad.title}</h2>
                    <span className="rounded-full border border-border/70 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                      {positionLabel(ad.position)}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        ad.enabled
                          ? "bg-primary/15 text-primary"
                          : "bg-secondary text-muted-foreground"
                      }`}
                    >
                      {ad.enabled ? "Active" : "Paused"}
                    </span>
                    {ad.status !== "approved" && (
                      <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase text-amber-500">
                        {ad.status}
                      </span>
                    )}
                  </div>
                  {ad.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{ad.description}</p>
                  )}
                  <p className="mt-1.5 truncate text-[11px] text-muted-foreground">
                    {ad.destinationUrl}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
                    <span>{ad.impressions.toLocaleString()} impressions</span>
                    <span>{ad.clicks.toLocaleString()} clicks</span>
                    {ad.startDate && <span>Starts {new Date(ad.startDate).toLocaleDateString()}</span>}
                    {ad.endDate && <span>Ends {new Date(ad.endDate).toLocaleDateString()}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={ad.enabled}
                    onCheckedChange={(checked) => toggle(ad, checked)}
                    disabled={busyId === ad.id}
                    aria-label={`Toggle ${ad.title}`}
                  />
                  <Button variant="outline" size="icon-sm" onClick={() => openEdit(ad)} aria-label="Edit advertisement">
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon-sm"
                    onClick={() => setDeleting(ad)}
                    aria-label="Delete advertisement"
                    className="text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit advertisement" : "New advertisement"}</DialogTitle>
            <DialogDescription>
              Every placement is labelled Sponsored or Advertisement on the site.
            </DialogDescription>
          </DialogHeader>
          <AdForm
            ad={editing}
            onCancel={() => setDialogOpen(false)}
            onSaved={(saved) => {
              upsert(saved);
              setDialogOpen(false);
              toast.success(editing ? "Advertisement updated" : "Advertisement created");
            }}
          />
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this advertisement?</AlertDialogTitle>
            <AlertDialogDescription>
              &ldquo;{deleting?.title}&rdquo; and its statistics will be removed permanently.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={remove}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function PendingRequests({
  ads,
  busyId,
  onReview,
}: {
  ads: AdminAd[];
  busyId: number | null;
  onReview: (ad: AdminAd, status: "approved" | "rejected") => void;
}) {
  if (!ads.length) return null;
  return (
    <div className="space-y-3 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4">
      <div className="flex items-center gap-2">
        <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-500">
          {ads.length} pending
        </span>
        <h2 className="text-sm font-bold">Ad requests awaiting review</h2>
      </div>
      <div className="grid gap-3">
        {ads.map((ad) => (
          <div key={ad.id} className="rounded-xl border border-border/70 bg-card/70 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-bold">{ad.title}</h3>
              <span className="rounded-full border border-border/70 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                {positionLabel(ad.position)}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {ad.requesterName ?? "—"}
              {ad.requesterEmail ? ` · ${ad.requesterEmail}` : ""}
            </p>
            {ad.description && (
              <p className="mt-1 whitespace-pre-wrap text-xs text-muted-foreground">{ad.description}</p>
            )}
            {ad.html && (
              <pre className="mt-2 max-h-40 overflow-auto rounded-lg border border-border/60 bg-background/60 p-2 text-[11px] text-muted-foreground">
                <code>{ad.html}</code>
              </pre>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                size="sm"
                className="gap-1.5"
                disabled={busyId === ad.id}
                onClick={() => onReview(ad, "approved")}
              >
                {busyId === ad.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                Accept
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5 text-destructive"
                disabled={busyId === ad.id}
                onClick={() => onReview(ad, "rejected")}
              >
                <XCircle className="h-3.5 w-3.5" />
                Reject
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AdForm({
  ad,
  onCancel,
  onSaved,
}: {
  ad: AdminAd | null;
  onCancel: () => void;
  onSaved: (ad: AdminAd) => void;
}) {
  const [title, setTitle] = useState(ad?.title ?? "");
  const [description, setDescription] = useState(ad?.description ?? "");
  const [destinationUrl, setDestinationUrl] = useState(ad?.destinationUrl ?? "");
  const [position, setPosition] = useState(ad?.position ?? "homepage_banner");
  const [imageUrl, setImageUrl] = useState(ad?.imageUrl ?? "");
  const [html, setHtml] = useState(ad?.html ?? "");
  const [enabled, setEnabled] = useState(ad?.enabled ?? true);
  const [startDate, setStartDate] = useState(toLocalInput(ad?.startDate ?? null));
  const [endDate, setEndDate] = useState(toLocalInput(ad?.endDate ?? null));
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function upload(file: File) {
    setUploading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: form });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error ?? "Upload failed");
        return;
      }
      setImageUrl(data.url);
    } catch {
      setError("Upload failed. Try a smaller image.");
    } finally {
      setUploading(false);
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (!title.trim()) {
      setError("Add a title.");
      return;
    }
    const raw = destinationUrl.trim();
    if (raw.startsWith("/") && !raw.startsWith("//")) {
      // internal house-ad destination
    } else {
      try {
        const parsed = new URL(raw);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") throw new Error();
      } catch {
        setError("Destination must be a valid URL or a path starting with /.");
        return;
      }
    }
    if (startDate && endDate && new Date(endDate) <= new Date(startDate)) {
      setError("End date must be after the start date.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim() || null,
        destinationUrl: destinationUrl.trim(),
        position,
        imageUrl: imageUrl.trim() || null,
        html: html.trim() || null,
        enabled,
        startDate: startDate || null,
        endDate: endDate || null,
      };
      const res = await fetch(ad ? `/api/admin/ads/${ad.id}` : "/api/admin/ads", {
        method: ad ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { ad?: AdminAd; error?: string };
      if (!res.ok || !data.ad) {
        setError(data.error ?? "Could not save the advertisement.");
        return;
      }
      onSaved({ ...data.ad, createdAt: String(data.ad.createdAt) });
    } catch {
      setError("Network error. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="ad-title">Title</Label>
        <Input
          id="ad-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Spring sale — 20% off"
          maxLength={140}
          required
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="ad-description">Description</Label>
        <Textarea
          id="ad-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short line shown under the title"
          maxLength={600}
          rows={2}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="ad-destination">Destination URL</Label>
        <Input
          id="ad-destination"
          value={destinationUrl}
          onChange={(e) => setDestinationUrl(e.target.value)}
          placeholder="https://example.com/offer"
          inputMode="url"
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Position</Label>
          <Select value={position} onValueChange={setPosition}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select position" />
            </SelectTrigger>
            <SelectContent>
              {AD_POSITIONS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Status</Label>
          <div className="flex h-9 items-center justify-between rounded-md border border-input px-3">
            <span className="text-sm">{enabled ? "Enabled" : "Disabled"}</span>
            <Switch checked={enabled} onCheckedChange={setEnabled} aria-label="Enable advertisement" />
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="ad-start">Start date</Label>
          <Input
            id="ad-start"
            type="datetime-local"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ad-end">End date</Label>
          <Input
            id="ad-end"
            type="datetime-local"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="ad-image">Creative</Label>
        <div className="flex gap-2">
          <Input
            id="ad-image"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://… or upload an image"
            inputMode="url"
          />
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => fileRef.current?.click()}
            aria-label="Upload image"
            disabled={uploading}
          >
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) upload(file);
              e.target.value = "";
            }}
          />
        </div>
        <p className="text-[11px] text-muted-foreground">
          PNG, JPEG, WebP or GIF up to 1.5 MB. Optional — text-only ads work too.
        </p>
        {imageUrl && (
          <div className="relative inline-block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl}
              alt="Ad preview"
              className="h-24 max-w-full rounded-lg border border-border/60 object-cover"
            />
            <button
              type="button"
              onClick={() => setImageUrl("")}
              className="absolute -end-2 -top-2 rounded-full border border-border bg-background p-1 text-muted-foreground hover:text-destructive"
              aria-label="Remove image"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="ad-html">Ad code / script (optional)</Label>
        <Textarea
          id="ad-html"
          value={html}
          onChange={(e) => setHtml(e.target.value)}
          placeholder="<script src=…></script> or raw HTML banner"
          rows={4}
          className="font-mono text-xs"
        />
        <p className="text-[11px] text-muted-foreground">
          If provided, this HTML/script renders in the chosen slot instead of the card.
        </p>
      </div>

      {error && (
        <p role="alert" className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-2.5 text-xs text-destructive">          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2 pt-1">
        <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading || uploading} className="gap-1.5">
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {ad ? "Save changes" : "Create advertisement"}
        </Button>
      </div>
    </form>
  );
}
