import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Clapperboard, Film, Search, ShieldCheck } from "lucide-react";
import { getLocale } from "@/lib/locale";
import { getDictionary } from "@/lib/i18n";
import { AFFILIATE, partnerUrl } from "@/lib/partners";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Where to watch a film legally — official platforms",
  description:
    "Find the official, legal platforms to stream or buy a famous film. We do not host or stream copyrighted movies.",
  alternates: { canonical: "/films/where-to-watch" },
};

interface Platform {
  key: string;
  name: string;
  blurb: string;
  url: (q: string) => string;
}

const PLATFORMS: Platform[] = [
  {
    key: "justwatch",
    name: "JustWatch",
    blurb: "Compare every legal streaming service for this film in one place.",
    url: (q) =>
      partnerUrl(`https://www.justwatch.com/in/search?q=${encodeURIComponent(q)}`, {
        campaign: "where_to_watch",
        channel: "justwatch",
        affiliate: AFFILIATE.justwatch,
      }),
  },
  {
    key: "netflix",
    name: "Netflix",
    blurb: "Search Netflix's official catalogue.",
    url: (q) =>
      partnerUrl(`https://www.netflix.com/search?q=${encodeURIComponent(q)}`, {
        campaign: "where_to_watch",
        channel: "netflix",
      }),
  },
  {
    key: "prime",
    name: "Prime Video",
    blurb: "Rent, buy or stream on Amazon Prime Video.",
    url: (q) =>
      partnerUrl(`https://www.primevideo.com/search/ref=atv_nb_sr?phrase=${encodeURIComponent(q)}`, {
        campaign: "where_to_watch",
        channel: "prime",
        affiliate: AFFILIATE.amazon,
      }),
  },
  {
    key: "apple",
    name: "Apple TV",
    blurb: "Rent or buy from the Apple TV store.",
    url: (q) => `https://tv.apple.com/search?term=${encodeURIComponent(q)}`,
  },
  {
    key: "hotstar",
    name: "Disney+ Hotstar",
    blurb: "Check Disney+ Hotstar for Indian and international titles.",
    url: (q) =>
      partnerUrl(`https://www.hotstar.com/in/search?q=${encodeURIComponent(q)}`, {
        campaign: "where_to_watch",
        channel: "hotstar",
      }),
  },
  {
    key: "youtube",
    name: "Official trailer",
    blurb: "Watch the official trailer on YouTube.",
    url: (q) =>
      partnerUrl(
        `https://www.youtube.com/results?search_query=${encodeURIComponent(`${q} official trailer`)}`,
        { campaign: "where_to_watch", channel: "youtube", affiliate: AFFILIATE.youtube },
      ),
  },
];

export default async function WhereToWatchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim().slice(0, 120) : "";

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
      <Link
        href="/films"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" />
        {dict.films.backToFilms}
      </Link>

      <section className="mt-4 overflow-hidden rounded-3xl border border-primary/20 bg-[radial-gradient(circle_at_15%_10%,color-mix(in_srgb,var(--brand)_16%,transparent),transparent_55%)] p-6 sm:p-10">
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
          <Clapperboard className="h-3.5 w-3.5" />
          {dict.films.whereHeading}
        </span>
        <h1 className="mt-4 text-balance text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-4xl">
          {dict.films.whereTitle}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          {dict.films.whereSubtitle}
        </p>

        <form action="/films/where-to-watch" method="get" className="mt-6 flex max-w-xl gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              name="q"
              defaultValue={query}
              placeholder={dict.films.whereSearchPlaceholder}
              aria-label={dict.films.whereSearchPlaceholder}
              className="h-11 w-full rounded-xl border border-border/70 bg-background/70 ps-9 pe-3 text-sm outline-none transition-colors focus:border-primary/50"
            />
          </div>
          <button
            type="submit"
            className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground transition-transform hover:scale-[1.02]"
          >
            <Search className="h-4 w-4" />
            {dict.films.whereFind}
          </button>
        </form>
      </section>

      {query ? (
        <section className="mt-8">
          <div className="flex items-center gap-2">
            <Film className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">
              {dict.films.whereIntro} “{query}”
            </h2>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {PLATFORMS.map((platform) => (
              <a
                key={platform.key}
                href={platform.url(query)}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start justify-between gap-3 rounded-2xl border border-border/70 bg-card/60 p-4 transition-colors hover:border-primary/50"
              >
                <div>
                  <p className="text-sm font-bold">{platform.name}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{platform.blurb}</p>
                </div>
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border/70 text-muted-foreground transition-colors group-hover:border-primary/40 group-hover:text-primary">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </a>
            ))}
          </div>
        </section>
      ) : (
        <p className="mt-8 rounded-2xl border border-border/70 bg-card/50 p-6 text-center text-sm text-muted-foreground">
          {dict.films.whereEmpty}
        </p>
      )}

      <p className="mt-8 flex items-start justify-center gap-2 text-center text-[11px] leading-relaxed text-muted-foreground">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
        {dict.films.whereNote}
      </p>
    </div>
  );
}
