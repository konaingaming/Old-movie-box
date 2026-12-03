"use client";

import { useEffect, useRef, useState } from "react";
import { Download, ExternalLink, ListPlus, Loader2, ScanSearch, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { PlatformBadge } from "@/components/platform-icon";
import { PaywallDialog } from "@/components/paywall-dialog";
import { addHistory } from "@/lib/history";
import type { AnalyzeResult } from "@/lib/types";
import type { AccessStatus } from "@/lib/access";
import type { Dictionary } from "@/lib/i18n";

const MAX_LINKS = 10;
const CONCURRENCY = 2;

type ItemStatus = "loading" | "done" | "error";

interface BatchItem {
  id: string;
  url: string;
  status: ItemStatus;
  result?: AnalyzeResult;
  error?: string;
}

function parseLinks(value: string): string[] {
  return value
    .split(/[\n\r]+/)
    .map((line) => line.trim())
    .filter((line) => /^https?:\/\//i.test(line));
}

export function BatchAnalyzer({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: "en" | "ur";
}) {
  const [text, setText] = useState("");
  const [items, setItems] = useState<BatchItem[]>([]);
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [access, setAccess] = useState<AccessStatus | null>(null);
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const cursorRef = useRef(0);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/access")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data) setAccess(data as AccessStatus);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  async function refreshAccess(): Promise<AccessStatus | null> {
    try {
      const res = await fetch("/api/access");
      if (res.ok) {
        const next = (await res.json()) as AccessStatus;
        setAccess(next);
        return next;
      }
    } catch {
      // non-blocking
    }
    return null;
  }

  const limitReached = Boolean(access && !access.unlocked && access.remaining <= 0);
  const parsedCount = parseLinks(text).length;

  function errorMessage(code?: string): string {
    switch (code) {
      case "invalid":
        return dict.errors.invalidUrl;
      case "unsupported":
        return dict.errors.unsupported;
      case "notMedia":
        return dict.errors.notMedia;
      case "rateLimited":
        return dict.errors.rateLimited;
      default:
        return dict.analyzer.batchFailed;
    }
  }

  async function analyzeAll() {
    if (running) return;
    const links = parseLinks(text);
    if (links.length === 0) {
      toast.error(dict.analyzer.batchEmpty);
      return;
    }
    if (links.length > MAX_LINKS) toast.message(dict.analyzer.batchLimit);

    const selected = links.slice(0, MAX_LINKS);
    const stamp = Date.now();
    const initial: BatchItem[] = selected.map((url, index) => ({
      id: `${stamp}-${index}`,
      url,
      status: "loading",
    }));

    setItems(initial);
    setProgress({ done: 0, total: initial.length });
    setRunning(true);
    cursorRef.current = 0;
    let completed = 0;

    const worker = async () => {
      while (cursorRef.current < initial.length) {
        const index = cursorRef.current;
        cursorRef.current += 1;
        const item = initial[index];
        if (!item) return;

        try {
          const res = await fetch("/api/analyze", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url: item.url }),
          });
          const data = (await res.json()) as AnalyzeResult | { code?: string };
          if (!res.ok) {
            setItems((prev) =>
              prev.map((entry) =>
                entry.id === item.id
                  ? {
                      ...entry,
                      status: "error",
                      error: errorMessage("code" in data ? data.code : undefined),
                    }
                  : entry,
              ),
            );
          } else {
            const result = data as AnalyzeResult;
            setItems((prev) =>
              prev.map((entry) =>
                entry.id === item.id ? { ...entry, status: "done", result } : entry,
              ),
            );
            addHistory({
              title: result.title,
              platform: result.platform.slug,
              platformName: result.platform.name,
              thumbnail: result.thumbnail,
              url: result.sourceUrl,
              status:
                result.platform.policy === "restricted" || result.formats.length === 0
                  ? "restricted"
                  : "analyzed",
            });
          }
        } catch {
          setItems((prev) =>
            prev.map((entry) =>
              entry.id === item.id
                ? { ...entry, status: "error", error: dict.errors.network }
                : entry,
            ),
          );
        }

        completed += 1;
        setProgress({ done: completed, total: initial.length });
      }
    };

    await Promise.all(
      Array.from({ length: Math.min(CONCURRENCY, initial.length) }, () => worker()),
    );
    setRunning(false);
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  function clearAll() {
    setItems([]);
    setText("");
    setProgress({ done: 0, total: 0 });
  }

  async function download(item: BatchItem) {
    const result = item.result;
    const format = result?.formats[0];
    if (!result || !format) return;

    if (limitReached) {
      setPaywallOpen(true);
      return;
    }

    setDownloadingId(item.id);
    const saveBlob = (blob: Blob, name: string) => {
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = name;
      anchor.rel = "noopener";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
    };

    try {
      const res = await fetch(format.downloadUrl);
      if (res.status === 402) {
        setPaywallOpen(true);
        await refreshAccess();
        return;
      }
      if (!res.ok) {
        toast.error(dict.result.downloadFailed);
        return;
      }
      const disposition = res.headers.get("content-disposition") ?? "";
      const headerName = /filename="?([^";]+)"?/i.exec(disposition)?.[1];
      const blob = await res.blob();
      saveBlob(
        blob,
        headerName
          ? decodeURIComponent(headerName)
          : `${result.title.slice(0, 80)}.${format.format}`,
      );
      addHistory({
        title: result.title,
        platform: result.platform.slug,
        platformName: result.platform.name,
        thumbnail: result.thumbnail,
        url: result.sourceUrl,
        status: "downloaded",
      });
      toast.success(`${dict.result.downloadStarted} · ${format.quality}`);
      const next = await refreshAccess();
      if (next && !next.unlocked && next.remaining <= 0) setPaywallOpen(true);
    } catch {
      toast.error(dict.result.downloadFailed);
    } finally {
      setDownloadingId(null);
    }
  }

  return (
    <div className="rounded-3xl border border-border/70 surface p-3 sm:p-4">
      <div className="p-1 sm:p-2">
        <h2 className="flex items-center gap-2 text-sm font-bold">
          <ListPlus className="h-4 w-4 text-primary" />
          {dict.analyzer.batchTitle}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          {dict.analyzer.batchSubtitle}
        </p>
        <Textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={dict.analyzer.batchPlaceholder}
          rows={4}
          spellCheck={false}
          className="mt-3 min-h-24 resize-y rounded-2xl border-border/70 bg-background/60 font-mono text-sm shadow-none focus-visible:ring-primary/40"
          aria-label={dict.analyzer.batchTitle}
        />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] text-muted-foreground">
            {Math.min(parsedCount, MAX_LINKS)} / {MAX_LINKS}
          </span>
          <div className="flex items-center gap-2">
            {items.length > 0 && !running && (
              <Button variant="ghost" size="sm" onClick={clearAll} className="text-muted-foreground">
                {dict.analyzer.clearAll}
              </Button>
            )}
            <Button
              onClick={analyzeAll}
              disabled={running}
              className="gap-1.5 rounded-xl font-bold shadow-[0_0_30px_-12px_var(--brand)]"
            >
              {running ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ScanSearch className="h-4 w-4" />
              )}
              {running
                ? dict.analyzer.batchAnalyzing
                    .replace("{done}", String(progress.done))
                    .replace("{total}", String(progress.total))
                : dict.analyzer.batchAnalyze}
            </Button>
          </div>
        </div>
      </div>

      {items.length > 0 && (
        <ul className="mt-3 space-y-2">
          {items.map((item) => {
            const result = item.result;
            const format = result?.formats[0];
            return (
              <li
                key={item.id}
                className="rounded-2xl border border-border/70 bg-background/40 p-2.5"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/70 bg-secondary">
                    {result?.thumbnail ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={result.thumbnail}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : item.status === "loading" ? (
                      <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                    ) : (
                      <span className="text-[10px] text-muted-foreground">—</span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {result?.title ?? item.url}
                    </p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted-foreground">
                      {result ? (
                        <>
                          <PlatformBadge
                            slug={result.platform.slug}
                            color={result.platform.brandColor}
                            name={result.platform.name}
                            size="sm"
                          />
                          <span className="truncate">{result.platform.name}</span>
                          {format && (
                            <span className="rounded bg-primary/10 px-1.5 py-0.5 font-semibold text-primary">
                              {format.quality}
                            </span>
                          )}
                        </>
                      ) : item.status === "error" ? (
                        <span className="text-destructive">{item.error}</span>
                      ) : (
                        <span>{dict.hero.analyzing}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    {result && format && (
                      <Button
                        size="sm"
                        onClick={() => download(item)}
                        disabled={downloadingId === item.id}
                        className="gap-1.5"
                      >
                        {downloadingId === item.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Download className="h-3.5 w-3.5" />
                        )}
                        <span className="hidden sm:inline">{dict.result.download}</span>
                      </Button>
                    )}
                    {result && !format && (
                      <Button size="sm" variant="outline" asChild className="gap-1.5">
                        <a href={result.sourceUrl} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">
                            {result.embedUrl ? dict.result.watchHere : dict.analyzer.batchOpen}
                          </span>
                        </a>
                      </Button>
                    )}
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      onClick={() => removeItem(item.id)}
                      aria-label={dict.analyzer.batchRemove}
                      title={dict.analyzer.batchRemove}
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {items.length === 0 && (
        <p className="mt-3 px-1 text-center text-xs text-muted-foreground">
          {dict.analyzer.batchEmptyResult}
        </p>
      )}

      <PaywallDialog
        open={paywallOpen}
        onOpenChange={setPaywallOpen}
        dict={dict}
        locale={locale}
        status={access}
        onUnlocked={(next) => {
          setAccess(next);
          window.setTimeout(() => setPaywallOpen(false), 1200);
        }}
      />
    </div>
  );
}
