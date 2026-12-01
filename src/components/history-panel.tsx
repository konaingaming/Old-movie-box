"use client";

import { useEffect, useState } from "react";
import { ExternalLink, History, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import { PlatformBadge } from "@/components/platform-icon";
import { HISTORY_EVENT, clearHistory, loadHistory } from "@/lib/history";
import { relativeTime } from "@/lib/format";
import type { HistoryEntry } from "@/lib/types";
import type { Dictionary } from "@/lib/i18n";

const STATUS_STYLE: Record<HistoryEntry["status"], string> = {
  downloaded: "border-primary/40 bg-primary/10 text-primary",
  analyzed: "border-sky-500/40 bg-sky-500/10 text-sky-400",
  restricted: "border-amber-500/40 bg-amber-500/10 text-amber-500",
  error: "border-destructive/40 bg-destructive/10 text-destructive",
};

export function HistoryPanel({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: "en" | "ur";
}) {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setEntries(loadHistory());
    setMounted(true);
    const refresh = () => setEntries(loadHistory());
    window.addEventListener(HISTORY_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(HISTORY_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  return (
    <div className="rounded-3xl border border-border/70 bg-card/50">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-border/70 bg-background/60 text-primary">
            <History className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-bold">{dict.history.title}</h2>
            <p className="text-xs text-muted-foreground">{dict.history.subtitle}</p>
          </div>
        </div>
        {entries.length > 0 && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" size="sm" className="gap-1.5 text-muted-foreground">
                <Trash2 className="h-3.5 w-3.5" />
                {dict.history.clear}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{dict.history.clear}</AlertDialogTitle>
                <AlertDialogDescription>{dict.history.confirm}</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>{dict.history.cancel}</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => {
                    clearHistory();
                    setEntries([]);
                  }}
                  className="bg-destructive text-white hover:bg-destructive/90"
                >
                  {dict.history.confirmYes}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      <div className="p-4 sm:p-5">
        {!mounted ? (
          <div className="space-y-2">
            {[0, 1].map((i) => (
              <div key={i} className="h-14 animate-pulse rounded-xl bg-secondary/60" />
            ))}
          </div>
        ) : entries.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">{dict.history.empty}</p>
        ) : (
          <ul className="space-y-2">
            {entries.map((entry) => (
              <li
                key={entry.id}
                className="flex items-center gap-3 rounded-xl border border-border/60 bg-background/40 p-2.5"
              >
                <PlatformBadge
                  slug={entry.platform}
                  color="#39ff14"
                  name={entry.platformName}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{entry.title}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {entry.platformName} · {relativeTime(entry.at, locale)}
                  </p>
                </div>
                <span
                  className={`hidden shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold sm:inline ${STATUS_STYLE[entry.status]}`}
                >
                  {dict.history[entry.status === "downloaded" ? "downloaded" : entry.status === "restricted" ? "restricted" : "analyzed"]}
                </span>
                <Button variant="ghost" size="icon-sm" asChild aria-label={dict.result.openSource}>
                  <a href={entry.url} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
