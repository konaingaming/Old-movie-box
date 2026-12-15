import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { ArrowLeft, Flame, Info, Play, ShieldCheck, Ticket } from "lucide-react";
import { getLocale } from "@/lib/locale";
import {
  filterTrending,
  ticketsUrl,
  trailerUrl,
  TRENDING_FILMS,
  TRENDING_FILTERS,
  whereToWatchUrl,
  type TrendingFilter,
} from "@/lib/trending";
import { trendingPoster } from "@/lib/trending-posters";
import { TrendingCard } from "@/components/trending-card";
import { WatchlistButton } from "@/components/watchlist-button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Trending Movies — Where to Watch Legally (Bollywood, Hollywood, Horror, Comedy)",
  description:
    "The hottest new Bollywood, Hollywood, regional, horror and comedy movies — with official trailer and legal streaming links. Find where to watch any trending film.",
  alternates: { canonical: "/trending" },
};

const COPY = {
  en: {
    badge: "Trending now",
    title1: "New movies,",
    title2: "where to watch.",
    subtitle:
      "The films everyone is talking about — Bollywood, Hollywood, regional, horror, comedy. Open the official trailer, find the legal streaming service, or book tickets. We never host copyrighted films.",
    note: "Every button opens an official platform (JustWatch, YouTube, BookMyShow). Old Movie Box does not stream or host these films.",
    empty: "No films in this category yet.",
  },
  ur: {
    badge: "ابھی ٹرینڈنگ",
    title1: "نئی فلمیں،",
    title2: "کہاں دیکھیں۔",
    subtitle:
      "وہ فلمیں جن کی سب بات کر رہے ہیں — بالی ووڈ، ہالی ووڈ، ریجنل، ہارر، کامیڈی۔ آفیشل ٹریلر دیکھیں، قانونی اسٹریمنگ سروس تلاش کریں، یا ٹکٹ بک کریں۔ ہم کاپی رائٹ فلمیں ہوسٹ نہیں کرتے۔",
    note: "ہر بٹن ایک آفیشل پلیٹ فارم (JustWatch، YouTube، BookMyShow) کھولتا ہے۔ Old Movie Box ان فلموں کو اسٹریم یا ہوسٹ نہیں کرتا۔",
    empty: "اس کیٹیگری میں ابھی کوئی فلم نہیں۔",
  },
};

export default async function TrendingPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; film?: string }>;
}) {
  const locale = await getLocale();
  const t = COPY[locale];
  const params = await searchParams;
  if (params.film && TRENDING_FILMS.some((film) => film.id === params.film)) {
    redirect(`/trending/${params.film}`);
  }
  const active = (
    TRENDING_FILTERS.some((f) => f.key === params.filter) ? params.filter : "all"
  ) as TrendingFilter;

  const films = filterTrending(active);
  const featured = params.film
    ? TRENDING_FILMS.find((film) => film.id === params.film) ?? null
    : null;

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Trending movies — where to watch legally",
    itemListElement: films.slice(0, 30).map((film, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Movie",
        name: film.title,
        datePublished: String(film.year),
        inLanguage: film.language,
        genre: film.genres,
      },
    })),
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />
      <section className="relative overflow-hidden rounded-3xl border border-primary/20 bg-[radial-gradient(circle_at_15%_10%,color-mix(in_srgb,var(--brand)_16%,transparent),transparent_55%)] p-6 sm:p-10">
        <div className="pointer-events-none absolute inset-0 grid-lines" aria-hidden />
        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
            <Flame className="h-3.5 w-3.5" />
            {t.badge}
          </span>
          <h1 className="mt-4 max-w-2xl text-balance text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl">
            {t.title1} <span className="neon-text">{t.title2}</span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {t.subtitle}
          </p>
        </div>
      </section>

      {featured && (
        <section className="mt-6 overflow-hidden rounded-3xl border border-primary/30 bg-card/50">
          <div className="grid gap-5 p-4 sm:grid-cols-[180px_minmax(0,1fr)] sm:p-6">
            <div className="relative mx-auto aspect-[2/3] w-40 overflow-hidden rounded-2xl border border-border/70 bg-muted sm:mx-0 sm:w-full">
              {trendingPoster(featured.id) ? (
                <Image
                  src={trendingPoster(featured.id) as string}
                  alt={`${featured.title} poster`}
                  fill
                  sizes="180px"
                  className="object-cover"
                  unoptimized
                  priority
                />
              ) : null}
            </div>
            <div className="min-w-0">
              <Link
                href="/trending"
                className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground transition-colors hover:text-primary"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {locale === "en" ? "All trending" : "تمام ٹرینڈنگ"}
              </Link>
              <h2 className="mt-2 text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">
                {featured.title}
              </h2>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {featured.year} · {featured.language} · {featured.genres.join(", ")}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {featured.tagline}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <a
                  href={whereToWatchUrl(featured.title)}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground transition-transform hover:scale-[1.02]"
                >
                  <Play className="h-4 w-4" />
                  {locale === "en" ? "Where to watch" : "کہاں دیکھیں"}
                </a>
                <a
                  href={trailerUrl(featured.title, featured.year)}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-border/70 px-4 text-sm font-semibold transition-colors hover:border-primary/40 hover:text-primary"
                >
                  {locale === "en" ? "Trailer" : "ٹریلر"}
                </a>
                <a
                  href={ticketsUrl(featured.title)}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-border/70 px-4 text-sm font-semibold transition-colors hover:border-primary/40 hover:text-primary"
                >
                  <Ticket className="h-4 w-4" />
                  {locale === "en" ? "Tickets" : "ٹکٹ"}
                </a>
                <WatchlistButton
                  item={{
                    id: `trending:${featured.id}`,
                    title: featured.title,
                    year: featured.year,
                    poster: trendingPoster(featured.id),
                    href: `/trending?film=${featured.id}`,
                    kind: "online",
                  }}
                  variant="full"
                  labelAdd={locale === "en" ? "Save to My List" : "میری فہرست میں محفوظ کریں"}
                  labelSaved={locale === "en" ? "In My List" : "فہرست میں شامل"}
                />
              </div>
            </div>
          </div>
        </section>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        {TRENDING_FILTERS.map((f) => {
          const href = f.key === "all" ? "/trending" : `/trending?filter=${f.key}`;
          const isActive = active === f.key;
          return (
            <Link
              key={f.key}
              href={href}
              className={
                isActive
                  ? "rounded-full bg-primary px-4 py-1.5 text-xs font-bold text-primary-foreground"
                  : "rounded-full border border-border/70 bg-card/50 px-4 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
              }
            >
              {locale === "en" ? f.en : f.ur}
            </Link>
          );
        })}
      </div>

      {films.length ? (
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
          {films.map((film) => (
            <TrendingCard key={film.id} film={film} locale={locale} />
          ))}
        </div>
      ) : (
        <p className="mt-10 text-sm text-muted-foreground">{t.empty}</p>
      )}

      <div className="mt-10 flex items-start gap-3 rounded-2xl border border-border/70 bg-card/40 p-4 text-xs leading-relaxed text-muted-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <div>
          <p>{t.note}</p>
          <p className="mt-1.5 text-[11px] text-muted-foreground/80">
            Some partner links may earn us a small commission at no extra cost to you.
          </p>
          <Link
            href="/films"
            className="mt-2 inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Watch free public-domain films instead
          </Link>
        </div>
      </div>
    </div>
  );
}
