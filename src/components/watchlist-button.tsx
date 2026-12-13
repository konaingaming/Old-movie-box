"use client";

import { useEffect, useState } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import {
  isInWatchlist,
  toggleWatchlist,
  watchlistEventName,
  type WatchlistItem,
} from "@/lib/watchlist";

export function WatchlistButton({
  item,
  variant = "icon",
  labelAdd = "Save",
  labelSaved = "Saved",
}: {
  item: WatchlistItem;
  variant?: "icon" | "full";
  labelAdd?: string;
  labelSaved?: string;
}) {
  const [saved, setSaved] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const sync = () => setSaved(isInWatchlist(item.id));
    sync();
    window.addEventListener(watchlistEventName(), sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(watchlistEventName(), sync);
      window.removeEventListener("storage", sync);
    };
  }, [item.id]);

  function onClick(event: React.MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    setSaved(toggleWatchlist(item));
  }

  const active = mounted && saved;
  const Icon = active ? BookmarkCheck : Bookmark;
  const text = active ? labelSaved : labelAdd;

  if (variant === "full") {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={active}
        className={
          active
            ? "inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-primary/50 bg-primary/15 px-4 text-sm font-bold text-primary"
            : "inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-border/70 bg-card/60 px-4 text-sm font-semibold text-foreground/85 transition-colors hover:border-primary/40 hover:text-primary"
        }
      >
        <Icon className="h-4 w-4" />
        {text}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={text}
      title={text}
      className={
        active
          ? "absolute end-3 top-3 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground shadow"
          : "absolute end-3 top-3 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white/90 backdrop-blur transition-colors hover:bg-black/70"
      }
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}
