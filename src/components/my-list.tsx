"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, Film, Trash2 } from "lucide-react";
import {
  readWatchlist,
  removeFromWatchlist,
  watchlistEventName,
  type WatchlistItem,
} from "@/lib/watchlist";

const COPY = {
  en: {
    title: "My List",
    subtitle: "Films you saved on this device. Your list stays in your browser — no account needed.",
    empty: "Nothing saved yet.",
    emptyDesc: "Tap the bookmark icon on any film to save it here.",
    browse: "Browse films",
    trending: "Trending films",
    free: "Free classics",
    remove: "Remove",
  },
  ur: {
    title: "میری فہرست",
    subtitle: "اس ڈیوائس پر محفوظ کی گئی فلمیں۔ فہرست صرف آپ کے براؤزر میں رہتی ہے — اکاؤنٹ کی ضرورت نہیں۔",
    empty: "ابھی کچھ محفوظ نہیں۔",
    emptyDesc: "کسی بھی فلم پر بُک مارک آئیکن دبائیں اور وہ یہاں محفوظ ہو جائے گی۔",
    browse: "فلمیں دیکھیں",
    trending: "ٹرینڈنگ فلمیں",
    free: "مفت کلاسیک",
    remove: "ہٹائیں",
  },
};

export function MyList({ locale }: { locale: "en" | "ur" }) {
  const t = COPY[locale];
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const sync = () => setItems(readWatchlist());
    sync();
    window.addEventListener(watchlistEventName(), sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(watchlistEventName(), sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const online = items.filter((item) => item.kind === "online");
  const free = items.filter((item) => item.kind === "free");

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
        <Bookmark className="h-3.5 w-3.5" />
        {locale === "ur" ? "محفوظ" : "Saved"}
      </span>
      <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">{t.title}</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{t.subtitle}</p>

      {mounted && items.length === 0 && (
        <div className="mt-8 rounded-3xl border border-border/70 bg-card/50 p-10 text-center">
          <Bookmark className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-3 text-base font-bold">{t.empty}</p>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">{t.emptyDesc}</p>
          <Link
            href="/films"
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground"
          >
            <Film className="h-4 w-4" />
            {t.browse}
          </Link>
        </div>
      )}

      {[
        { key: "online", label: t.trending, list: online },
        { key: "free", label: t.free, list: free },
      ].map((group) =>
        group.list.length ? (
          <section key={group.key} className="mt-8">
            <h2 className="text-sm font-bold uppercase tracking-[0.16em] text-muted-foreground">
              {group.label}
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {group.list.map((item) => (
                <article
                  key={item.id}
                  className="group relative overflow-hidden rounded-2xl border border-border/70 bg-card/60"
                >
                  <Link href={item.href} className="block">
                    <div className="relative aspect-[2/3] overflow-hidden bg-muted">
                      {item.poster ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={item.poster}
                          alt={item.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-muted-foreground">
                          <Film className="h-8 w-8" />
                        </div>
                      )}
                      <div
                        className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent"
                        aria-hidden
                      />
                      <div className="absolute inset-x-0 bottom-0 p-2.5">
                        <p className="line-clamp-2 text-xs font-extrabold leading-tight text-white">
                          {item.title}
                        </p>
                        {item.year ? (
                          <p className="text-[10px] font-semibold text-white/70">{item.year}</p>
                        ) : null}
                      </div>
                    </div>
                  </Link>
                  <button
                    type="button"
                    onClick={() => removeFromWatchlist(item.id)}
                    aria-label={t.remove}
                    className="absolute end-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white/85 backdrop-blur transition-colors hover:bg-red-500/80"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </article>
              ))}
            </div>
          </section>
        ) : null,
      )}
    </div>
  );
}
