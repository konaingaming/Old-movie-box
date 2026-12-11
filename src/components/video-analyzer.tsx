"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  ClipboardPaste,
  Copy,
  Download,
  ExternalLink,
  ImageDown,
  Info,
  Link2,
  Loader2,
  Lock,
  RotateCcw,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  User,
  Clock,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PlatformBadge } from "@/components/platform-icon";
import { detectPlatform } from "@/lib/platforms";
import { formatBytes, formatDuration } from "@/lib/format";
import { addHistory } from "@/lib/history";
import type { AnalyzeResult, VideoFormat } from "@/lib/types";
import type { AccessStatus } from "@/lib/access";
import type { Dictionary } from "@/lib/i18n";
import { PaywallDialog } from "@/components/paywall-dialog";

const THUMB_HOSTS = [
  "i.ytimg.com",
  "img.youtube.com",
  "preview.redd.it",
  "external-preview.redd.it",
  "i.redd.it",
  "i.vimeocdn.com",
];

function canFetchThumbnail(url: string | null): boolean {
  if (!url) return false;
  try {
    const host = new URL(url).hostname.toLowerCase();
    return THUMB_HOSTS.some((allowed) => host === allowed || host.endsWith(`.${allowed}`));
  } catch {
    return false;
  }
}

function saveBlob(blob: Blob, name: string) {
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = name;
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
}

const POLICY_STYLES: Record<
  string,
  { icon: typeof ShieldCheck; className: string }
> = {
  permitted: { icon: ShieldCheck, className: "border-primary/40 bg-primary/10 text-primary" },
  restricted: {
    icon: ShieldAlert,
    className: "border-amber-500/40 bg-amber-500/10 text-amber-500",
  },
  authorized_only: {
    icon: ShieldCheck,
    className: "border-sky-500/40 bg-sky-500/10 text-sky-400",
  },
};

export function VideoAnalyzer({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: "en" | "ur";
}) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalyzeResult | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [pasteHint, setPasteHint] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [access, setAccess] = useState<AccessStatus | null>(null);
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [thumbBusy, setThumbBusy] = useState(false);
  const [sharing, setSharing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const detected = useMemo(() => (url ? detectPlatform(url) : null), [url]);

  useEffect(() => {
    setImgError(false);
  }, [result?.sourceUrl]);

  useEffect(() => {
    function onPaste(event: ClipboardEvent) {
      const active = document.activeElement;
      if (
        active instanceof HTMLElement &&
        (active.tagName === "INPUT" || active.tagName === "TEXTAREA")
      ) {
        return;
      }
      const text = event.clipboardData?.getData("text")?.trim();
      if (!text || !/^https?:\/\//i.test(text)) return;
      event.preventDefault();
      setUrl(text);
      setError(null);
      setPasteHint(false);
      inputRef.current?.focus();
    }
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/access")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        const next = data as AccessStatus;
        setAccess(next);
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
        return dict.errors.fetchFailed;
    }
  }

  async function analyze(event?: React.FormEvent, overrideUrl?: string) {
    event?.preventDefault();
    const value = (overrideUrl ?? url).trim();
    if (!value) {
      setError(dict.errors.invalidUrl);
      inputRef.current?.focus();
      return;
    }
    if (!/^https?:\/\//i.test(value)) {
      setError(dict.errors.invalidUrl);
      inputRef.current?.focus();
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: value }),
      });
      const data = (await res.json()) as AnalyzeResult | { error?: string; code?: string };
      if (!res.ok) {
        setError(errorMessage("code" in data ? data.code : undefined));
        return;
      }
      const analyzed = data as AnalyzeResult;
      setResult(analyzed);
      addHistory({
        title: analyzed.title,
        platform: analyzed.platform.slug,
        platformName: analyzed.platform.name,
        thumbnail: analyzed.thumbnail,
        url: analyzed.sourceUrl,
        status:
          analyzed.platform.policy === "restricted" || analyzed.formats.length === 0
            ? "restricted"
            : "analyzed",
      });
      requestAnimationFrame(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    } catch {
      setError(dict.errors.network);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    function onTry(event: Event) {
      const detail = (event as CustomEvent<{ url?: string }>).detail;
      const value = detail?.url?.trim();
      if (!value) return;
      setUrl(value);
      setError(null);
      setPasteHint(false);
      void analyze(undefined, value);
    }
    window.addEventListener("udp-try-url", onTry);
    return () => window.removeEventListener("udp-try-url", onTry);
    // analyze is stable for this purpose; the listener re-registers on each render otherwise
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function pasteLink() {
    setPasteHint(false);
    inputRef.current?.focus();
    try {
      const text = (await navigator.clipboard.readText()).trim();
      if (text) {
        setUrl(text);
        setError(null);
        setPasteHint(false);
      } else {
        setPasteHint(true);
      }
    } catch {
      setPasteHint(true);
    }
  }

  async function startDownload(
    formatId: string,
    downloadUrl: string,
    quality: string,
    filename: string,
    sizeBytes: number | null,
  ) {
    if (!result) return;
    // Downloads are members-only. Make sure we know the access state before
    // doing anything (including the large-file direct-open path).
    const current = access ?? (await refreshAccess());
    if (!current?.unlocked) {
      setPaywallOpen(true);
      return;
    }
    setDownloadingId(formatId);

    try {
      // Very large files stream straight from the source to avoid using device memory.
      if (sizeBytes && sizeBytes > 250 * 1024 * 1024) {
        toast.message(dict.result.downloadTooLarge);
        const anchor = document.createElement("a");
        anchor.href = downloadUrl;
        anchor.target = "_blank";
        anchor.rel = "noopener";
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
      } else {
        const res = await fetch(downloadUrl);
        if (res.status === 402) {
          setPaywallOpen(true);
          await refreshAccess();
          return;
        }
        if (!res.ok) {
          const data = (await res.json().catch(() => null)) as { error?: string } | null;
          toast.error(data?.error ?? dict.result.downloadFailed);
          return;
        }
        const disposition = res.headers.get("content-disposition") ?? "";
        const headerName = /filename="?([^";]+)"?/i.exec(disposition)?.[1];
        const blob = await res.blob();
        saveBlob(blob, headerName ? decodeURIComponent(headerName) : filename);
      }

      addHistory({
        title: result.title,
        platform: result.platform.slug,
        platformName: result.platform.name,
        thumbnail: result.thumbnail,
        url: result.sourceUrl,
        status: "downloaded",
      });
      toast.success(`${dict.result.downloadStarted} · ${quality}`);
      const next = await refreshAccess();
      if (next && !next.unlocked) {
        setPaywallOpen(true);
      }
    } catch {
      toast.error(dict.result.downloadFailed);
    } finally {
      setDownloadingId(null);
    }
  }

  async function copyLink() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.sourceUrl);
      setCopied(true);
      toast.success(dict.result.copied);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error(dict.errors.network);
    }
  }

  async function shareResult() {
    if (!result) return;
    setSharing(true);
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title: result.title, url: result.sourceUrl });
      } else {
        await navigator.clipboard.writeText(result.sourceUrl);
        toast.success(dict.result.shared);
      }
    } catch {
      // The user dismissed the share sheet; nothing to report.
    } finally {
      setSharing(false);
    }
  }

  async function downloadThumbnail() {
    if (!result?.thumbnail) return;
    setThumbBusy(true);
    try {
      const res = await fetch(
        `/api/thumbnail?url=${encodeURIComponent(result.thumbnail)}&name=${encodeURIComponent(
          (result.title || "thumbnail").slice(0, 60),
        )}`,
      );
      if (!res.ok) {
        toast.error(dict.result.thumbnailFailed);
        return;
      }
      const blob = await res.blob();
      const ext = blob.type.split("/")[1]?.replace("jpeg", "jpg") || "jpg";
      saveBlob(blob, `${(result.title || "thumbnail").replace(/[^\w\s-]/g, "").slice(0, 60).trim() || "thumbnail"}.${ext}`);
      toast.success(dict.result.thumbnailStarted);
    } catch {
      toast.error(dict.result.thumbnailFailed);
    } finally {
      setThumbBusy(false);
    }
  }

  async function copyDirectLink(format: VideoFormat) {
    try {
      const absolute = new URL(format.downloadUrl, window.location.origin).toString();
      await navigator.clipboard.writeText(absolute);
      toast.success(dict.result.directCopied);
    } catch {
      toast.error(dict.errors.network);
    }
  }

  function reset() {
    setResult(null);
    setUrl("");
    setError(null);
    inputRef.current?.focus();
  }

  const policy = result ? POLICY_STYLES[result.platform.policy] ?? POLICY_STYLES.restricted : null;
  const PolicyIcon = policy?.icon;

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="animate-glow rounded-3xl border border-border/70 surface p-3 sm:p-4">
        <form onSubmit={analyze} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <label htmlFor="video-url" className="sr-only">
              {dict.hero.placeholder}
            </label>
            <span className="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3.5">
              {detected ? (
                <PlatformBadge
                  slug={detected.slug}
                  color={detected.brandColor}
                  name={detected.name}
                  size="sm"
                />
              ) : (
                <Sparkles className="h-4 w-4 text-muted-foreground" />
              )}
            </span>
            <Input
              id="video-url"
              ref={inputRef}
              value={url}
              onChange={(event) => {
                setUrl(event.target.value);
                if (error) setError(null);
                if (pasteHint) setPasteHint(false);
              }}
              onPaste={() => setPasteHint(false)}
              placeholder={dict.hero.placeholder}
              type="url"
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
              aria-invalid={!!error}
              className="h-14 rounded-2xl border-border/70 bg-background/60 pe-24 ps-16 text-base shadow-none focus-visible:ring-primary/40"
            />
            <button
              type="button"
              onClick={pasteLink}
              className="absolute end-2 top-2 inline-flex h-10 items-center gap-1.5 rounded-xl border border-border/70 bg-background/70 px-3 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
            >
              <ClipboardPaste className="h-3.5 w-3.5" />
              {dict.hero.paste}
            </button>
          </div>
          <Button
            type="submit"
            size="lg"
            disabled={loading}
            className="h-14 shrink-0 rounded-2xl px-6 text-base font-bold shadow-[0_0_30px_-12px_var(--brand)]"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                {dict.hero.analyzing}
              </>
            ) : (
              <>
                <Download className="h-5 w-5" />
                {dict.hero.fetch}
              </>
            )}
          </Button>
        </form>

        <p className="mt-3 px-1 text-center text-xs text-muted-foreground sm:text-start">
          {dict.hero.hint}
        </p>
        {pasteHint && (
          <p
            role="status"
            className="mt-2 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-2.5 text-xs text-amber-600 dark:text-amber-400"
          >
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {dict.hero.pasteHint}
          </p>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-3 rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
          <div className="flex-1">
            <p className="font-medium">{error}</p>
          </div>
          <button
            type="button"
            onClick={() => analyze()}
            className="text-xs font-semibold text-destructive underline-offset-4 hover:underline"
          >
            {dict.common.retry}
          </button>
        </div>
      )}

      {loading && <AnalyzingSkeleton dict={dict} />}

      {result && !loading && (
        <div ref={resultRef} className="mt-5 animate-fade-up overflow-hidden rounded-3xl border border-border/70 bg-card/70">
          <div className="grid gap-0 md:grid-cols-[minmax(0,320px)_1fr]">
            <div className="relative aspect-video w-full overflow-hidden bg-secondary md:aspect-auto md:min-h-[220px]">
              {result.embedUrl ? (
                <iframe
                  src={result.embedUrl}
                  title={result.title}
                  className="h-full w-full"
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              ) : result.thumbnail && !imgError ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={result.thumbnail}
                  alt={result.title}
                  className="h-full w-full object-cover"
                  onError={() => setImgError(true)}
                />
              ) : (
                <div className="flex h-full min-h-[180px] w-full items-center justify-center bg-[radial-gradient(circle_at_50%_30%,color-mix(in_srgb,var(--brand)_18%,transparent),transparent_70%)]">
                  <PlatformBadge
                    slug={result.platform.slug}
                    color={result.platform.brandColor}
                    name={result.platform.name}
                    size="lg"
                  />
                </div>
              )}
              {!result.embedUrl && (
                <span className="absolute start-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider backdrop-blur">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: result.platform.brandColor }}
                  />
                  {result.platform.name}
                </span>
              )}
            </div>

            <div className="flex flex-col p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-lg font-bold leading-snug">{result.title}</h2>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={reset}
                  aria-label={dict.result.reset}
                  title={dict.result.reset}
                >
                  <RotateCcw className="h-4 w-4" />
                </Button>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
                {result.author && (
                  <span className="inline-flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5" /> {dict.result.author} {result.author}
                  </span>
                )}
                {formatDuration(result.durationSeconds) && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    {formatDuration(result.durationSeconds)}
                  </span>
                )}
              </div>

              {policy && PolicyIcon && (
                <div className={`mt-3 inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${policy.className}`}>
                  <PolicyIcon className="h-3.5 w-3.5" />
                  {dict.platforms[result.platform.policy]}
                </div>
              )}

              {!access?.unlocked && (
                <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-relaxed text-muted-foreground">
                  <Lock className="mt-0.5 h-3 w-3 shrink-0 text-primary" />
                  {dict.result.downloadLockedNote}
                </p>
              )}

              {result.formats[0] && (
                <Button
                  size="lg"
                  onClick={() =>
                    startDownload(
                      result.formats[0].id,
                      result.formats[0].downloadUrl,
                      result.formats[0].quality,
                      `${result.title.slice(0, 80)}.${result.formats[0].format}`,
                      result.formats[0].sizeBytes,
                    )
                  }
                  disabled={downloadingId === result.formats[0].id}
                  className="mt-4 w-full gap-2 rounded-xl text-base font-bold shadow-[0_0_34px_-14px_var(--brand)]"
                >
                  {downloadingId === result.formats[0].id ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : !access?.unlocked ? (
                    <Lock className="h-5 w-5" />
                  ) : (
                    <Download className="h-5 w-5" />
                  )}
                  {downloadingId === result.formats[0].id
                    ? dict.result.starting
                    : !access?.unlocked
                      ? dict.result.membersOnly
                      : dict.result.downloadBest}
                  <span className="rounded-md bg-primary-foreground/20 px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-wide">
                    {result.formats[0].quality}
                  </span>
                </Button>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={copyLink} className="gap-1.5">
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? dict.result.copied : dict.result.copy}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={shareResult}
                  disabled={sharing}
                  className="gap-1.5"
                >
                  {sharing ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Share2 className="h-3.5 w-3.5" />
                  )}
                  {dict.result.share}
                </Button>
                {canFetchThumbnail(result.thumbnail) && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={downloadThumbnail}
                    disabled={thumbBusy}
                    className="gap-1.5"
                  >
                    {thumbBusy ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <ImageDown className="h-3.5 w-3.5" />
                    )}
                    {dict.result.thumbnail}
                  </Button>
                )}
                <Button variant="outline" size="sm" asChild className="gap-1.5">
                  <a href={result.sourceUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-3.5 w-3.5" />
                    {dict.result.openSource}
                  </a>
                </Button>
              </div>
            </div>
          </div>

          {result.notice && (
            <div className="mx-4 mb-4 flex items-start gap-3 rounded-xl border border-border/70 bg-background/50 p-3 text-sm sm:mx-5">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <p className="text-muted-foreground">{result.notice}</p>
            </div>
          )}

          <div className="border-t border-border/60 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">
                {dict.result.quality}
              </h3>
              {result.formats.length > 0 && (
                <span className="text-xs text-muted-foreground">
                  {result.formats.length} {locale === "ur" ? "فارمیٹ" : "format(s)"}
                </span>
              )}
            </div>

            {result.formats.length > 0 ? (
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {result.formats.map((format) => (
                  <div
                    key={format.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-background/40 p-2.5 ps-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="rounded-lg border border-primary/30 bg-primary/10 px-2 py-1 text-xs font-bold text-primary">
                        {format.quality}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold uppercase">{format.format}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {formatBytes(format.sizeBytes) ?? dict.result.unknownSize}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => copyDirectLink(format)}
                        aria-label={dict.result.copyDirect}
                        title={dict.result.copyDirect}
                      >
                        <Link2 className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        onClick={() =>
                          startDownload(
                            format.id,
                            format.downloadUrl,
                            format.quality,
                            `${result.title.slice(0, 80)}.${format.format}`,
                            format.sizeBytes,
                          )
                        }
                        disabled={downloadingId === format.id}
                        className="gap-1.5"
                      >
                        {downloadingId === format.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : !access?.unlocked ? (
                          <Lock className="h-3.5 w-3.5" />
                        ) : (
                          <Download className="h-3.5 w-3.5" />
                        )}
                        <span className="hidden sm:inline">
                          {downloadingId === format.id
                            ? dict.result.starting
                            : !access?.unlocked
                              ? dict.result.membersOnly
                              : dict.result.download}
                        </span>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-3 rounded-xl border border-dashed border-border/80 bg-background/30 p-4 text-center">
                <p className="text-sm font-medium">{dict.result.unavailable}</p>
                <p className="mt-1 text-xs text-muted-foreground">{dict.result.noFormats}</p>
                <Button asChild size="sm" variant="outline" className="mt-3 gap-1.5">
                  <a href={result.sourceUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-3.5 w-3.5" />
                    {dict.result.openSource}
                  </a>
                </Button>
              </div>
            )}
          </div>
        </div>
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

function AnalyzingSkeleton({ dict }: { dict: Dictionary }) {
  return (
    <div className="mt-5 overflow-hidden rounded-3xl border border-border/70 bg-card/60">
      <div className="grid gap-0 md:grid-cols-[minmax(0,320px)_1fr]">
        <div className="aspect-video animate-pulse bg-secondary md:aspect-auto md:min-h-[220px]" />
        <div className="space-y-3 p-5">
          <div className="h-5 w-3/4 animate-pulse rounded bg-secondary" />
          <div className="h-3 w-1/3 animate-pulse rounded bg-secondary" />
          <div className="h-3 w-1/2 animate-pulse rounded bg-secondary" />
          <div className="pt-4">
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              {dict.hero.analyzing}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
