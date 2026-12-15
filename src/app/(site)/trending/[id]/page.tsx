import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Languages, Play, Ticket, Users } from "lucide-react";
import { getLocale } from "@/lib/locale";
import { TRENDING_FILMS, ticketsUrl, trailerUrl, whereToWatchUrl } from "@/lib/trending";
import { trendingPoster } from "@/lib/trending-posters";
import { siteUrl } from "@/lib/site";
import { WatchlistButton } from "@/components/watchlist-button";

export const dynamic = "force-dynamic";

function findFilm(id: string) {
  return TRENDING_FILMS.find((film) => film.id === id) ?? null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const film = findFilm(id);
  if (!film) return { title: "Film not found" };

  const title = `${film.title} (${film.year}) — Where to Watch & Official Trailer`;
  const description = `${film.title} (${film.year}, ${film.language}) — ${film.tagline} Find where to watch legally, the official trailer and tickets.`;
  const poster = trendingPoster(film.id);

  return {
    title,
    description,
    alternates: { canonical: `/trending/${film.id}` },
    openGraph: {
      title,
      description,
      type: "video.movie",
      url: `${siteUrl}/trending/${film.id}`,
      images: poster ? [{ url: poster }] : undefined,
    },
  };
}

export default async function TrendingFilmPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const film = findFilm(id);
  if (!film) notFound();

  const locale = await getLocale();
  const poster = trendingPoster(film.id);

  const related = TRENDING_FILMS.filter(
    (other) =>
      other.id !== film.id &&
      (other.category === film.category ||
        other.genres.some((g) => film.genres.includes(g))),
  ).slice(0, 8);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Movie",
    name: film.title,
    datePublished: String(film.year),
    inLanguage: film.language,
    genre: film.genres,
    description: film.tagline,
    image: poster ?? undefined,
    url: `${siteUrl}/trending/${film.id}`,
  };

  const L = {
    en: {
      back: "All trending",
      where: "Where to watch",
      trailer: "Official trailer",
      tickets: "Book tickets",
      save: "Save to My List",
      saved: "In My List",
      related: "More like this",
      note: "Every button opens an official platform (JustWatch, YouTube, BookMyShow). Old Movie Box does not stream or host these films.",
      overview: "Overview",
      details: "Details",
      language: "Language",
      year: "Release year",
      genres: "Genres",
    },
    ur: {
      back: "تمام ٹرینڈنگ",
      where: "کہاں دیکھیں",
      trailer: "آفیشل ٹریلر",
      tickets: "ٹکٹ بک کریں",
      save: "میری فہرست میں محفوظ کریں",
      saved: "فہرست میں شامل",
      related: "اسی طرح کی مزید",
      note: "ہر بٹن ایک آفیشل پلیٹ فارم (JustWatch، YouTube، BookMyShow) کھولتا ہے۔ Old Movie Box ان فلموں کو اسٹریم یا ہوسٹ نہیں کرتا۔",
      overview: "تعارف",
      details: "تفصیلات",
      language: "زبان",
      year: "سال",
      genres: "اصناف",
    },
  }[locale];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Link
        href="/trending"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {L.back}
      </Link>

      <section className="mt-4 overflow-hidden rounded-3xl border border-primary/25 bg-card/50">
        <div className="grid gap-6 p-5 sm:grid-cols-[220px_minmax(0,1fr)] sm:p-7">
          <div className="relative mx-auto aspect-[2/3] w-44 overflow-hidden rounded-2xl border border-border/70 bg-muted sm:mx-0 sm:w-full">
            {poster ? (
              <Image
                src={poster}
                alt={`${film.title} (${film.year}) poster`}
                fill
                sizes="220px"
                className="object-cover"
                unoptimized
                priority
              />
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground">
                <Play className="h-8 w-8" />
              </div>
            )}
          </div>

          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl">
              {film.title}
            </h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" /> {film.year}
              </span>
              <span className="inline-flex items-center gap-1">
                <Languages className="h-3.5 w-3.5" /> {film.language}
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="h-3.5 w-3.5" /> {film.genres.join(", ")}
              </span>
            </p>

            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{film.tagline}</p>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <a
                href={whereToWatchUrl(film.title)}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground transition-transform hover:scale-[1.02]"
              >
                <Play className="h-4 w-4" />
                {L.where}
              </a>
              <a
                href={trailerUrl(film.title, film.year)}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-border/70 px-4 text-sm font-semibold transition-colors hover:border-primary/40 hover:text-primary"
              >
                {L.trailer}
              </a>
              <a
                href={ticketsUrl(film.title)}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-border/70 px-4 text-sm font-semibold transition-colors hover:border-primary/40 hover:text-primary"
              >
                <Ticket className="h-4 w-4" />
                {L.tickets}
              </a>
              <WatchlistButton
                item={{
                  id: `trending:${film.id}`,
                  title: film.title,
                  year: film.year,
                  poster,
                  href: `/trending/${film.id}`,
                  kind: "online",
                }}
                variant="full"
                labelAdd={L.save}
                labelSaved={L.saved}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mt-6 rounded-3xl border border-border/70 bg-card/40 p-5 sm:p-6">
        <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-muted-foreground">
          {L.details}
        </h2>
        <dl className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-border/60 bg-background/40 p-4">
            <dt className="text-[11px] uppercase tracking-wide text-muted-foreground">{L.year}</dt>
            <dd className="mt-1 text-lg font-extrabold">{film.year}</dd>
          </div>
          <div className="rounded-2xl border border-border/60 bg-background/40 p-4">
            <dt className="text-[11px] uppercase tracking-wide text-muted-foreground">{L.language}</dt>
            <dd className="mt-1 text-lg font-extrabold">{film.language}</dd>
          </div>
          <div className="rounded-2xl border border-border/60 bg-background/40 p-4">
            <dt className="text-[11px] uppercase tracking-wide text-muted-foreground">{L.genres}</dt>
            <dd className="mt-1 text-lg font-extrabold capitalize">{film.genres.join(", ")}</dd>
          </div>
        </dl>
        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">{L.note}</p>
      </section>

      {related.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg font-extrabold tracking-tight sm:text-xl">{L.related}</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {related.map((other) => {
              const otherPoster = trendingPoster(other.id);
              return (
                <Link
                  key={other.id}
                  href={`/trending/${other.id}`}
                  className="group overflow-hidden rounded-2xl border border-border/70 bg-card/60 transition-colors hover:border-primary/40"
                >
                  <div className="relative aspect-[2/3] overflow-hidden bg-muted">
                    {otherPoster ? (
                      <Image
                        src={otherPoster}
                        alt={`${other.title} poster`}
                        fill
                        sizes="(max-width: 640px) 45vw, 200px"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                        unoptimized
                      />
                    ) : null}
                  </div>
                  <div className="p-2.5">
                    <p className="line-clamp-2 text-xs font-bold leading-snug">{other.title}</p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">{other.year}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
