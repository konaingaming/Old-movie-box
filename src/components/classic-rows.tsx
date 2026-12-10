import Link from "next/link";
import { Lock, Play, ShieldCheck, Sparkles } from "lucide-react";
import type { Dictionary } from "@/lib/i18n";
import { classicPoster, type ClassicFilm } from "@/lib/classics";

export function FilmRail({
  title,
  subtitle,
  films,
  locked = false,
  dict,
}: {
  title: string;
  subtitle?: string;
  films: ClassicFilm[];
  locked?: boolean;
  dict: Dictionary;
}) {
  if (films.length === 0) return null;
  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-extrabold tracking-tight sm:text-2xl">
            {title}
            {locked && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-500">
                <Lock className="h-3 w-3" />
                {dict.films.premiumBadge}
              </span>
            )}
          </h2>
          {subtitle && (
            <p className="mt-1 max-w-2xl text-xs text-muted-foreground sm:text-sm">{subtitle}</p>
          )}
        </div>
      </div>
      <div className="-mx-4 mt-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        {films.map((film) => (
          <Link
            key={film.id}
            href={`/films/${encodeURIComponent(film.id)}`}
            className="group w-36 shrink-0 snap-start overflow-hidden rounded-2xl border border-border/70 bg-card/60 transition-colors hover:border-primary/50 sm:w-44"
          >
            <div className="relative aspect-[2/3] overflow-hidden bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={classicPoster(film.id)}
                alt={film.title}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              {locked ? (
                <>
                  <span className="absolute inset-0 bg-black/45" />
                  <span className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-white">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/50 backdrop-blur">
                      <Lock className="h-5 w-5" />
                    </span>
                    <span className="rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider backdrop-blur">
                      {dict.films.premiumBadge}
                    </span>
                  </span>
                </>
              ) : (
                <span className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all duration-200 group-hover:bg-black/40 group-hover:opacity-100">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Play className="h-5 w-5" />
                  </span>
                </span>
              )}
              <span className="absolute start-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur">
                {locked ? (
                  <Sparkles className="h-3 w-3 text-amber-400" />
                ) : (
                  <ShieldCheck className="h-3 w-3 text-primary" />
                )}
                {film.genre}
              </span>
            </div>
            <div className="p-2.5">
              <h3 className="line-clamp-2 text-sm font-bold leading-snug">{film.title}</h3>
              <p className="mt-0.5 line-clamp-1 text-[11px] text-muted-foreground">
                {[film.year, film.director].filter(Boolean).join(" · ")}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
