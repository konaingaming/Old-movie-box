"use client";

import { useEffect } from "react";
import { ArrowUpRight, Play, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AdCardData {
  id: number;
  title: string;
  description: string | null;
  imageUrl: string | null;
  position: string;
}

const LABELS = {
  en: { sponsored: "Sponsored", ad: "Advertisement" },
  ur: { sponsored: "اسپانسر شدہ", ad: "اشتہار" },
};

export function AdCard({
  ad,
  locale = "en",
  variant = "banner",
}: {
  ad: AdCardData;
  locale?: "en" | "ur";
  variant?: "strip" | "banner" | "card" | "video";
}) {
  useEffect(() => {
    const key = `udp_ad_imp_${ad.id}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // storage unavailable
    }
    fetch(`/api/ads/${ad.id}/impression`, { method: "POST" }).catch(() => {});
  }, [ad.id]);

  const label = locale === "ur" ? LABELS.ur.sponsored : LABELS.en.sponsored;
  const href = `/api/ads/${ad.id}/click`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer sponsored"
      className={cn(
        "group relative block overflow-hidden rounded-2xl border border-border/70 bg-card/70 transition-all hover:border-primary/40 hover:shadow-[0_0_35px_-18px_var(--brand)]",
        variant === "strip" && "flex items-center gap-4 p-3",
        variant === "banner" && "flex flex-col gap-4 p-4 sm:flex-row sm:items-center",
        variant === "card" && "flex flex-col",
        variant === "video" && "flex flex-col",
      )}
    >
      <span className="absolute end-3 top-3 z-10 rounded-full border border-border/80 bg-background/80 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.16em] text-muted-foreground backdrop-blur">
        {label}
      </span>

      {ad.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={ad.imageUrl}
          alt=""
          loading="lazy"
          className={cn(
            "w-full shrink-0 object-cover",
            variant === "strip" && "h-14 w-20 rounded-lg",
            variant === "banner" && "h-36 rounded-xl sm:h-24 sm:w-44",
            (variant === "card" || variant === "video") && "h-40 rounded-none",
          )}
        />
      ) : (
        <div
          className={cn(
            "flex shrink-0 items-center justify-center bg-[linear-gradient(135deg,color-mix(in_srgb,var(--brand)_22%,transparent),transparent)]",
            variant === "strip" && "h-14 w-20 rounded-lg",
            variant === "banner" && "h-36 rounded-xl sm:h-24 sm:w-44",
            (variant === "card" || variant === "video") && "h-32",
          )}
        >
          <Sparkles className="h-6 w-6 text-primary" />
        </div>
      )}

      <div className={cn("min-w-0 flex-1", variant === "card" && "p-4", variant === "video" && "p-4")}>
        <div className="flex items-start gap-2">
          <h3 className="line-clamp-2 text-sm font-bold leading-snug">{ad.title}</h3>
          <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
        </div>
        {ad.description && (
          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{ad.description}</p>
        )}
        {variant === "video" && (
          <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
            <Play className="h-3.5 w-3.5" /> Watch
          </span>
        )}
      </div>
    </a>
  );
}
