"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ChevronUp,
  ExternalLink,
  Heart,
  Info,
  Play,
  Share2,
  Volume2,
} from "lucide-react";

export interface ReelFilm {
  id: string;
  title: string;
  year: string;
  director: string;
  country: string;
  genre: string;
  blurb: string;
  poster: string;
  embedUrl: string;
  href: string;
}

const LIKES_KEY = "omb_reel_likes";

export function ReelsFeed({ films }: { films: ReelFilm[] }) {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState<string | null>(null);
  const [likes, setLikes] = useState<Record<string, boolean>>({});
  const [shared, setShared] = useState(false);
  const sectionRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LIKES_KEY);
      if (raw) setLikes(JSON.parse(raw) as Record<string, boolean>);
    } catch {
      /* storage unavailable */
    }
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const index = Number((entry.target as HTMLElement).dataset.index);
            if (Number.isInteger(index)) setActive(index);
          }
        }
      },
      { threshold: 0.6 },
    );
    for (const el of sectionRefs.current) if (el) observer.observe(el);
    return () => observer.disconnect();
  }, [films.length]);

  function toggleLike(id: string) {
    setLikes((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem(LIKES_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }

  async function share(film: ReelFilm) {
    const url = `${window.location.origin}${film.href}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: film.title, text: `${film.title} (${film.year})`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setShared(true);
      setTimeout(() => setShared(false), 1800);
    } catch {
      /* cancelled */
    }
  }

  return (
    <div className="relative h-[calc(100dvh-4rem)] w-full snap-y snap-mandatory overflow-y-auto overscroll-contain bg-black">
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between px-4 pt-4">
        <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-white backdrop-blur">
          Reels
        </span>
        <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white/80 backdrop-blur">
          {active + 1} / {films.length}
        </span>
      </div>

      {films.map((film, index) => {
        const isActive = index === active;
        const isPlaying = playing === film.id;
        return (
          <section
            key={film.id}
            data-index={index}
            ref={(el) => {
              sectionRefs.current[index] = el;
            }}
            className="relative h-[calc(100dvh-4rem)] w-full snap-start overflow-hidden"
          >
            {/* Ambient backdrop */}
            <div className="absolute inset-0" aria-hidden>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={film.poster}
                alt=""
                className="h-full w-full scale-110 object-cover opacity-30 blur-2xl"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-black/40" />
            </div>

            {/* Stage: poster / player */}
            <div className="absolute inset-x-0 top-16 bottom-44 flex items-center justify-center px-4">
              {isPlaying ? (
                <div className="aspect-video w-full max-w-3xl overflow-hidden rounded-2xl border border-white/15 bg-black shadow-[0_20px_80px_-20px_rgba(57,255,20,0.45)]">
                  <iframe
                    src={`${film.embedUrl}?autoplay=1`}
                    title={film.title}
                    className="h-full w-full"
                    allow="autoplay; fullscreen; encrypted-media"
                    allowFullScreen
                  />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setPlaying(film.id)}
                  className="group relative w-40 shrink-0 sm:w-56"
                  aria-label={`Play ${film.title}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={film.poster}
                    alt={film.title}
                    className="aspect-[2/3] w-full rounded-2xl object-cover shadow-[0_25px_80px_-30px_rgba(0,0,0,0.9)] ring-1 ring-white/10 transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/90 text-primary-foreground shadow-[0_0_40px_-6px_var(--brand)] transition-transform duration-300 group-hover:scale-110">
                      <Play className="ms-0.5 h-7 w-7 fill-current" />
                    </span>
                  </span>
                </button>
              )}
            </div>

            {/* Right action rail */}
            <div className="absolute end-3 bottom-48 z-10 flex flex-col items-center gap-5">
              <button
                type="button"
                onClick={() => toggleLike(film.id)}
                className="flex flex-col items-center gap-1 text-white"
                aria-label={likes[film.id] ? "Unlike" : "Like"}
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 backdrop-blur transition-colors hover:bg-white/20">
                  <Heart
                    className={`h-5 w-5 ${likes[film.id] ? "fill-primary text-primary" : ""}`}
                  />
                </span>
                <span className="text-[10px] font-semibold text-white/80">
                  {likes[film.id] ? "Liked" : "Like"}
                </span>
              </button>

              <Link
                href={film.href}
                className="flex flex-col items-center gap-1 text-white"
                aria-label={`Open ${film.title}`}
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 backdrop-blur transition-colors hover:bg-white/20">
                  <Info className="h-5 w-5" />
                </span>
                <span className="text-[10px] font-semibold text-white/80">Info</span>
              </Link>

              <button
                type="button"
                onClick={() => share(film)}
                className="flex flex-col items-center gap-1 text-white"
                aria-label="Share"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 backdrop-blur transition-colors hover:bg-white/20">
                  <Share2 className="h-5 w-5" />
                </span>
                <span className="text-[10px] font-semibold text-white/80">
                  {shared ? "Copied" : "Share"}
                </span>
              </button>
            </div>

            {/* Bottom info */}
            <div className="absolute inset-x-0 bottom-0 z-10 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
              <div className="max-w-[calc(100%-4.5rem)]">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
                  #{index + 1} Free classic
                </span>
                <h2 className="mt-2 text-2xl font-extrabold leading-tight text-white drop-shadow sm:text-3xl">
                  {film.title}
                </h2>
                <p className="mt-1 text-xs font-semibold text-white/75">
                  {film.year} · {film.genre} · {film.country}
                </p>
                <p className="text-[11px] text-white/55">Directed by {film.director}</p>
                <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-white/85">
                  {film.blurb}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {!isPlaying ? (
                    <button
                      type="button"
                      onClick={() => setPlaying(film.id)}
                      className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground transition-transform hover:scale-[1.02]"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      Play now
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPlaying(null)}
                      className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white/20"
                    >
                      <Volume2 className="h-4 w-4" />
                      Close player
                    </button>
                  )}
                  <Link
                    href={film.href}
                    className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-3 text-xs font-semibold text-white/85 backdrop-blur transition-colors hover:bg-white/15"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Full page
                  </Link>
                </div>
              </div>
            </div>

            {/* Swipe hint on first slide */}
            {index === 0 && isActive && !isPlaying && (
              <div className="pointer-events-none absolute inset-x-0 bottom-3 z-10 flex justify-center">
                <span className="inline-flex animate-bounce items-center gap-1 text-[11px] font-semibold text-white/60">
                  Swipe up <ChevronUp className="h-3.5 w-3.5" />
                </span>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
