import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Play, Ticket } from "lucide-react";
import type { TrendingFilm } from "@/lib/trending";
import { posterHue, ticketsUrl, trailerUrl, whereToWatchUrl } from "@/lib/trending";
import { trendingPoster } from "@/lib/trending-posters";
import { WatchlistButton } from "@/components/watchlist-button";

const STREAM_LABEL = { en: "Where to watch", ur: "کہاں دیکھیں" } as const;
const TRAILER_LABEL = { en: "Trailer", ur: "ٹریلر" } as const;
const SAVE_LABEL = { en: "Save", ur: "محفوظ" } as const;
const SAVED_LABEL = { en: "Saved", ur: "محفوظ شدہ" } as const;

export function TrendingCard({
  film,
  locale = "en",
}: {
  film: TrendingFilm;
  locale?: "en" | "ur";
}) {
  const hue = posterHue(film.id);
  const bg = `linear-gradient(160deg, hsl(${hue} 55% 22%), hsl(${(hue + 40) % 360} 60% 10%))`;
  const poster = trendingPoster(film.id);

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-border/70 bg-card/50 transition-colors hover:border-primary/40">
      <div className="relative aspect-[2/3] overflow-hidden" style={{ background: bg }}>
        {poster ? (
          <Image
            src={poster}
            alt={`${film.title} (${film.year}) poster`}
            fill
            sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 220px"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            unoptimized
          />
        ) : (
          <div className="pointer-events-none absolute inset-0 grid-lines opacity-40" aria-hidden />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/10"
          aria-hidden
        />
        <span className="absolute start-3 top-3 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white/90 backdrop-blur">
          {film.language}
        </span>
        <WatchlistButton
          item={{
            id: `trending:${film.id}`,
            title: film.title,
            year: film.year,
            poster,
            href: `/trending/${film.id}`,
            kind: "online",
          }}
          labelAdd={SAVE_LABEL[locale]}
          labelSaved={SAVED_LABEL[locale]}
        />
        <div className="absolute inset-x-0 bottom-0 p-3">
          <h3 className="text-lg font-extrabold leading-tight text-white drop-shadow">
            <Link href={`/trending/${film.id}`} className="transition-colors hover:text-primary">
              {film.title}
            </Link>
          </h3>
          <p className="mt-0.5 text-xs font-semibold text-white/75">
            {film.year} · {film.genres.join(", ")}
          </p>
        </div>
      </div>

      <div className="space-y-2 p-3">
        <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
          {film.tagline}
        </p>
        <div className="flex flex-wrap gap-1.5">
          <a
            href={whereToWatchUrl(film.title)}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-primary px-2 py-1.5 text-[11px] font-bold text-primary-foreground transition-transform hover:scale-[1.02]"
          >
            <Play className="h-3 w-3" />
            {STREAM_LABEL[locale]}
          </a>
          <a
            href={trailerUrl(film.title, film.year)}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="inline-flex items-center justify-center gap-1 rounded-lg border border-border/70 px-2 py-1.5 text-[11px] font-semibold text-foreground/85 transition-colors hover:border-primary/40 hover:text-primary"
          >
            <ArrowUpRight className="h-3 w-3" />
            {TRAILER_LABEL[locale]}
          </a>
          <a
            href={ticketsUrl(film.title)}
            target="_blank"
            rel="noopener noreferrer nofollow"
            aria-label="Tickets"
            className="inline-flex items-center justify-center rounded-lg border border-border/70 px-2 py-1.5 text-foreground/70 transition-colors hover:border-primary/40 hover:text-primary"
          >
            <Ticket className="h-3 w-3" />
          </a>
        </div>
      </div>
    </article>
  );
}
