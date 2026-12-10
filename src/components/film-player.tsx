"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Lock, ShieldCheck, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PaywallDialog } from "@/components/paywall-dialog";
import type { FilmStatus } from "@/lib/films";
import type { AccessStatus } from "@/lib/access";
import type { Dictionary, Locale } from "@/lib/i18n";

export function FilmPlayer({
  film,
  videoUrl,
  poster,
  initialStatus,
  dict,
  locale,
  premiumLocked = false,
}: {
  film: { id: string; title: string };
  videoUrl: string | null;
  poster: string;
  initialStatus: FilmStatus;
  dict: Dictionary;
  locale: Locale;
  premiumLocked?: boolean;
}) {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const recorded = useRef(false);
  const [status, setStatus] = useState<FilmStatus>(initialStatus);
  const [blocked, setBlocked] = useState(false);
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [mode, setMode] = useState<"limit" | "expired" | "purchase">("limit");
  const [error, setError] = useState<string | null>(null);

  const canPlay = Boolean(videoUrl) && !blocked;

  async function record() {
    if (recorded.current) return;
    recorded.current = true;
    try {
      const res = await fetch("/api/films/watch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filmId: film.id, filmTitle: film.title }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        status?: FilmStatus;
      };
      if (data.status) setStatus(data.status);
      if (!res.ok || !data.ok) {
        recorded.current = false;
        videoRef.current?.pause();
        setBlocked(true);
        setMode(data.status?.expired ? "expired" : "limit");
        setPaywallOpen(true);
      }
    } catch {
      recorded.current = false;
      setError(dict.films.playError);
    }
  }

  const paywallStatus: AccessStatus = {
    used: status.used,
    limit: status.limit,
    remaining: status.remaining,
    unlocked: status.unlocked,
    planId: null,
    planName: status.planName,
    expiresAt: status.expiresAt,
    code: null,
    accountCode: status.accountCode,
  };

  function onUnlocked(next: AccessStatus) {
    setStatus((current) => ({
      ...current,
      used: next.used,
      remaining: next.remaining,
      unlocked: next.unlocked,
      planName: next.planName,
      expiresAt: next.expiresAt,
      expired: false,
    }));
    setBlocked(false);
    setPaywallOpen(false);
    router.refresh();
  }

  const lockedMode: "limit" | "expired" = status.expired ? "expired" : "limit";
  const lockTitle = premiumLocked
    ? dict.films.premiumLocked
    : lockedMode === "expired"
      ? dict.films.renewTitle
      : dict.films.limitTitle;
  const lockDesc = premiumLocked
    ? dict.films.premiumLockNote
    : lockedMode === "expired"
      ? dict.films.renewDesc
      : dict.films.limitDesc;
  const lockCta = premiumLocked
    ? dict.films.premiumUnlockCta
    : lockedMode === "expired"
      ? dict.access.renew
      : dict.films.unlock;
  const openMode: "limit" | "expired" | "purchase" = premiumLocked ? "purchase" : lockedMode;

  if (!canPlay) {
    return (
      <div className="overflow-hidden rounded-3xl border border-border/70 bg-card/60">
        <div className="relative flex aspect-video flex-col items-center justify-center gap-3 bg-black/80 px-6 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-primary/40 bg-primary/10 text-primary">
            <Lock className="h-7 w-7" />
          </span>
          <h2 className="text-lg font-extrabold text-white">{lockTitle}</h2>
          <p className="max-w-md text-sm leading-relaxed text-white/70">{lockDesc}</p>
          <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
            <Button
              type="button"
              onClick={() => {
                setMode(openMode);
                setPaywallOpen(true);
              }}
              className="gap-1.5 font-bold"
            >
              <Ticket className="h-4 w-4" />
              {lockCta}
            </Button>
            <Button asChild variant="outline" className="gap-1.5">
              <Link href="/pricing">{dict.access.viewPlans}</Link>
            </Button>
          </div>
        </div>
        <PaywallDialog
          open={paywallOpen}
          onOpenChange={setPaywallOpen}
          dict={dict}
          locale={locale}
          status={paywallStatus}
          onUnlocked={onUnlocked}
          mode={mode}
        />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-3xl border border-border/70 bg-black">
        <video
          ref={videoRef}
          controls
          playsInline
          preload="metadata"
          poster={poster}
          onPlay={() => void record()}
          className="aspect-video w-full bg-black"
        >
          <source src={videoUrl!} />
        </video>
      </div>

      <StatusRibbon dict={dict} locale={locale} status={status} />

      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}

      <PaywallDialog
        open={paywallOpen}
        onOpenChange={setPaywallOpen}
        dict={dict}
        locale={locale}
        status={paywallStatus}
        onUnlocked={onUnlocked}
        mode={mode}
      />
    </div>
  );
}

function StatusRibbon({
  dict,
  locale,
  status,
}: {
  dict: Dictionary;
  locale: Locale;
  status: FilmStatus;
}) {
  if (status.unlocked) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-primary/30 bg-primary/5 px-4 py-3 text-sm">
        <span className="inline-flex items-center gap-2 font-bold text-primary">
          <CheckCircle2 className="h-4 w-4" />
          {dict.films.member}
        </span>
        <span className="text-xs text-muted-foreground">
          {dict.films.memberUntil}{" "}
          {status.expiresAt
            ? new Date(status.expiresAt).toLocaleDateString(locale === "ur" ? "ur-PK" : "en-PK", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })
            : "∞"}
        </span>
      </div>
    );
  }

  if (status.used >= status.limit) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border/70 bg-card/60 px-4 py-3 text-sm">
        <span className="inline-flex items-center gap-2 font-semibold">
          <ShieldCheck className="h-4 w-4 text-primary" />
          {status.dailyRemaining > 0
            ? `${status.dailyRemaining} ${dict.films.dailyFree}`
            : dict.films.dailyEmpty}
        </span>
        <a href="/pricing" className="text-xs font-semibold text-primary hover:underline">
          {dict.films.unlock}
        </a>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border/70 bg-card/60 px-4 py-3 text-sm">
      <span className="inline-flex items-center gap-2 font-semibold">
        <ShieldCheck className="h-4 w-4 text-primary" />
        {status.used} {dict.films.of} {status.limit} {dict.films.watchesUsed}
      </span>
      <span className="text-primary">
        {status.remaining} {dict.films.freeLeft}
      </span>
    </div>
  );
}
