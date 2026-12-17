import type { Metadata } from "next";
import Link from "next/link";
import { Clapperboard, Film, Lock, Play, Search, ShieldCheck, Sparkles, Ticket } from "lucide-react";
import { getLocale } from "@/lib/locale";
import { getDictionary } from "@/lib/i18n";
import { currentVisitorHash } from "@/lib/analytics";
import { getCurrentUser } from "@/lib/session";
import { FILMS_PER_PAGE, getFilmStatusFromCookies, searchFilms } from "@/lib/films";
import { FAMOUS_FILMS, PREMIUM_FILMS, classicPoster } from "@/lib/classics";
import { goUrl } from "@/lib/partners";
import { TRENDING_FILMS, ticketsUrl, trailerUrl, whereToWatchUrl } from "@/lib/trending";
import { trendingPoster } from "@/lib/trending-posters";
import { searchOnlineFilms } from "@/lib/wiki-films";
import { WatchlistButton } from "@/components/watchlist-button";
import { FilmRail } from "@/components/classic-rows";
import { TrendingRail } from "@/components/trending-rail";
import { TrendingCard } from "@/components/trending-card";
import { PremiumUnlock } from "@/components/premium-unlock";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Films — Free Public-Domain & Creative Commons Movies",
  description:
    "Watch famous public-domain classics free, unlock the premium collection with a code, and browse thousands of Creative Commons films from the Internet Archive.",
  alternates: { canonical: "/films" },
};

export default async function FilmsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q : "";
  const requestedPage = Number(params.page ?? "1");
  const page = Number.isFinite(requestedPage) ? Math.min(Math.max(1, Math.floor(requestedPage)), 40) : 1;

  const [result, visitorHash, user, onlineFilms] = await Promise.all([
    searchFilms(query, page),
    currentVisitorHash(),
    getCurrentUser(),
    query.trim().length >= 2 ? searchOnlineFilms(query) : Promise.resolve([]),
  ]);
  const status = await getFilmStatusFromCookies(visitorHash, user?.id ?? null);

  // New/famous releases cannot be streamed for free, so we never host them.
  // Instead we match them by name and link to the official platforms.
  const needle = query.trim().toLowerCase();
  const queryWords = needle.split(/\s+/).filter((w) => w.length >= 3);
  const titleWords = (title: string) =>
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .split(" ")
      .filter(Boolean);
  const trendingMatches = needle
    ? TRENDING_FILMS.filter((film) => {
        const words = titleWords(film.title);
        return (
          needle.includes(film.title.toLowerCase()) ||
          words.some((w) => queryWords.includes(w))
        );
      }).slice(0, 4)
    : [];

  // Drop online results that are already shown as a curated trending match.
  const matchedTitles = new Set(
    trendingMatches.map((film) => film.title.toLowerCase().replace(/[^a-z0-9]+/g, "")),
  );
  const onlineOnly = onlineFilms.filter(
    (film) => !matchedTitles.has(film.title.toLowerCase().replace(/[^a-z0-9]+/g, "")),
  );

  const pageHref = (next: number) => {
    const sp = new URLSearchParams();
    if (query) sp.set("q", query);
    if (next > 1) sp.set("page", String(next));
    const qs = sp.toString();
    return qs ? `/films?${qs}` : "/films";
  };

  const hasPrev = page > 1;
  const hasNext = page < 40 && page * FILMS_PER_PAGE < result.total;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <section className="relative overflow-hidden rounded-3xl border border-primary/20 bg-[radial-gradient(circle_at_15%_10%,color-mix(in_srgb,var(--brand)_16%,transparent),transparent_55%)] p-6 sm:p-10">
        <div className="pointer-events-none absolute inset-0 grid-lines" aria-hidden />
        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            {dict.films.badge}
          </span>
          <h1 className="mt-4 max-w-2xl text-balance text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl">
            {dict.films.title1} <span className="neon-text">{dict.films.title2}</span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {dict.films.subtitle}
          </p>

          <form action="/films" method="get" className="mt-6 flex max-w-xl gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                name="q"
                defaultValue={query}
                placeholder={dict.films.searchPlaceholder}
                aria-label={dict.films.search}
                className="h-11 w-full rounded-xl border border-border/70 bg-background/70 ps-9 pe-3 text-sm outline-none transition-colors focus:border-primary/50"
              />
            </div>
            <button
              type="submit"
              className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground transition-transform hover:scale-[1.02]"
            >
              <Search className="h-4 w-4" />
              {dict.films.search}
            </button>
          </form>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <FilmStatusPill dict={dict} locale={locale} status={status} />
            <Link
              href="/films/where-to-watch"
              className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/60 px-3 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
            >
              <Clapperboard className="h-3.5 w-3.5" />
              {dict.films.whereCta}
            </Link>
          </div>

          {!status.unlocked &&
            (status.expired ||
              (status.remaining === 0 && status.dailyRemaining === 0)) && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/30 bg-primary/10 px-4 py-3">
              <div>
                <p className="text-sm font-bold">
                  {status.expired ? dict.films.renewTitle : dict.films.limitTitle}
                </p>
                <p className="text-xs text-muted-foreground">
                  {status.expired ? dict.films.renewDesc : dict.films.limitDesc}
                </p>
              </div>
              <Link
                href="/pricing"
                className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground transition-transform hover:scale-[1.02]"
              >
                <Ticket className="h-4 w-4" />
                {status.expired ? dict.access.renew : dict.films.unlock}
              </Link>
            </div>
          )}
        </div>
      </section>

      {!query && (
        <div className="mt-6">
          <TrendingRail locale={locale} limit={12} />
        </div>
      )}

      {!query && (
        <section className="mt-10">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                {locale === "en" ? "All latest & upcoming films" : "تمام نئی اور آنے والی فلمیں"}
              </h2>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                {locale === "en"
                  ? "Every 2025–2027 release we track. Tap a poster for the trailer and official where-to-watch links."
                  : "2025–2027 کی تمام فلمیں۔ ٹریلر اور سرکاری کہاں دیکھیں لنکس کے لیے پوسٹر پر ٹیپ کریں۔"}
              </p>
            </div>
            <p className="text-xs font-semibold text-muted-foreground">
              {TRENDING_FILMS.length} {locale === "en" ? "films" : "فلمیں"}
            </p>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {TRENDING_FILMS.map((film) => (
              <TrendingCard key={film.id} film={film} locale={locale} />
            ))}
          </div>
        </section>
      )}

      {!query && (
        <div className="mt-2">
          <FilmRail
            title={dict.films.famousTitle}
            subtitle={dict.films.famousSubtitle}
            films={FAMOUS_FILMS}
            dict={dict}
          />
        </div>
      )}

      {!query && (
        <section id="premium" className="mt-12 scroll-mt-24 rounded-3xl border border-amber-500/30 bg-amber-500/[0.04] p-5 sm:p-7">
          <FilmRail
            title={dict.films.premiumTitle}
            subtitle={dict.films.premiumSubtitle}
            films={PREMIUM_FILMS}
            locked={!status.unlocked}
            dict={dict}
          />

          <TrendingRail locale={locale} limit={12} embedded />

          <div className="mt-6 rounded-2xl border border-amber-500/30 bg-background/40 p-4 sm:p-5">
            <div className="flex items-start gap-2.5">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold">{dict.films.premiumLocked}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {status.unlocked ? dict.films.unlockHint : dict.films.premiumLockNote}
                </p>
              </div>
            </div>
            <div className="mt-4">
              <PremiumUnlock dict={dict} unlocked={status.unlocked} />
            </div>
            {!status.unlocked && (
              <Link
                href="/pricing#pay"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
              >
                <Ticket className="h-3.5 w-3.5" />
                {dict.access.viewPlans}
              </Link>
            )}
          </div>
        </section>
      )}

      <section className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">
              {query ? `${dict.films.resultsFor} “${query}”` : dict.films.freeTitle}
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {query ? "" : dict.films.freeSubtitle}
            </p>
          </div>
          {result.total > 0 && (
            <p className="text-xs text-muted-foreground">
              {dict.films.showing} {result.films.length} {dict.films.of}{" "}
              {result.total.toLocaleString(locale === "ur" ? "ur-PK" : "en-US")}
            </p>
          )}
        </div>

        {onlineOnly.length > 0 && (
          <section className="mt-6 rounded-3xl border border-primary/25 bg-primary/[0.04] p-4 sm:p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
                  {locale === "en" ? "Found online" : "آن لائن ملا"}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {locale === "en"
                    ? `“${query}” is a new/copyrighted film. Open it on an official platform to watch legally.`
                    : `“${query}” نئی/کاپی رائٹ فلم ہے۔ قانونی طور پر دیکھنے کے لیے آفیشل پلیٹ فارم کھولیں۔`}
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {onlineOnly.map((film) => (
                <article
                  key={film.id}
                  className="group overflow-hidden rounded-2xl border border-border/70 bg-card/60 transition-colors hover:border-primary/40"
                >
                  <div className="relative aspect-[2/3] overflow-hidden bg-muted">
                    {film.poster ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={film.poster}
                        alt={`${film.title} poster`}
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
                    <WatchlistButton
                      item={{
                        id: `online:${film.id}`,
                        title: film.title,
                        year: film.year || undefined,
                        poster: film.poster,
                        href: `/films?q=${encodeURIComponent(film.title)}`,
                        kind: "online",
                      }}
                    />
                    <div className="absolute inset-x-0 bottom-0 p-2.5">
                      <h3 className="line-clamp-2 text-sm font-extrabold leading-tight text-white">
                        {film.title}
                      </h3>
                      {film.year && (
                        <p className="text-[11px] font-semibold text-white/70">{film.year}</p>
                      )}
                    </div>
                  </div>
                  <div className="space-y-1.5 p-2.5">
                    <a
                      href={whereToWatchUrl(`${film.title}${film.year ? ` ${film.year}` : ""}`)}
                      target="_blank"
                      rel="noopener noreferrer sponsored"
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary px-2 py-1.5 text-[11px] font-bold text-primary-foreground"
                    >
                      <Play className="h-3 w-3" />
                      {locale === "en" ? "Where to watch" : "کہاں دیکھیں"}
                    </a>
                    <a
                      href={trailerUrl(film.title, Number(film.year) || 0)}
                      target="_blank"
                      rel="noopener noreferrer sponsored"
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-border/70 px-2 py-1.5 text-[11px] font-semibold transition-colors hover:border-primary/40 hover:text-primary"
                    >
                      {locale === "en" ? "Trailer" : "ٹریلر"}
                    </a>
                  </div>
                </article>
              ))}
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
              {locale === "en"
                ? "Posters and details from Wikipedia. Every button opens an official platform — we never host these films."
                : "پوسٹرز اور تفصیل ویکیپیڈیا سے۔ ہر بٹن آفیشل پلیٹ فارم کھولتا ہے — ہم یہ فلمیں ہوسٹ نہیں کرتے۔"}
            </p>
          </section>
        )}

        {trendingMatches.length > 0 && (
          <section className="mt-6 rounded-3xl border border-primary/25 bg-primary/[0.04] p-4 sm:p-5">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
              {dict.films.whereIntro}
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {trendingMatches.map((film) => (
                <div key={film.id} className="rounded-2xl border border-border/70 bg-background/50 p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-sm font-bold">
                      <Link href={`/trending/${film.id}`} className="transition-colors hover:text-primary">
                        {film.title}
                      </Link>{" "}
                      <span className="font-normal text-muted-foreground">({film.year})</span>
                    </p>
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      {film.language}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <a
                      href={whereToWatchUrl(film.title)}
                      target="_blank"
                      rel="noopener noreferrer sponsored"
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-bold text-primary-foreground"
                    >
                      {dict.films.watchOn} JustWatch
                    </a>
                    <a
                      href={trailerUrl(film.title, film.year)}
                      target="_blank"
                      rel="noopener noreferrer sponsored"
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border/70 px-3 text-xs font-semibold transition-colors hover:border-primary/40"
                    >
                      {dict.films.trailer}
                    </a>
                    <a
                      href={ticketsUrl(film.title)}
                      target="_blank"
                      rel="noopener noreferrer sponsored"
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border/70 px-3 text-xs font-semibold transition-colors hover:border-primary/40"
                    >
                      {dict.films.tickets}
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {result.films.length === 0 ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-3xl border border-border/70 bg-card/50 p-8 text-center">
              <Film className="mx-auto h-8 w-8 text-muted-foreground" />
              <p className="mt-3 text-base font-bold">
                {query ? dict.films.noResultsNewTitle : dict.films.noResults}
              </p>
              {query && (
                <>
                  <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
                    {dict.films.noResultsNewDesc}
                  </p>
                  <Link
                    href={`/films/where-to-watch?q=${encodeURIComponent(query)}`}
                    className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground transition-transform hover:scale-[1.02]"
                  >
                    <Ticket className="h-4 w-4" />
                    {dict.films.whereCta}
                  </Link>
                </>
              )}
            </div>

            {query && (
              <div className="rounded-3xl border border-border/70 bg-card/40 p-5">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
                  {dict.films.whereIntro}
                </p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {whereLinks(query).map((link) => (
                    <a
                      key={link.key}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between gap-2 rounded-xl border border-border/70 bg-background/50 px-4 py-3 text-sm font-semibold transition-colors hover:border-primary/50"
                    >
                      {link.name}
                      <span className="text-muted-foreground transition-colors group-hover:text-primary">
                        →
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-3xl border border-border/70 bg-card/40 p-5">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
                {dict.films.noResultsTryFree}
              </p>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {FAMOUS_FILMS.slice(0, 4).map((film) => (
                  <Link
                    key={film.id}
                    href={`/films/${encodeURIComponent(film.id)}`}
                    className="group overflow-hidden rounded-xl border border-border/70 bg-card/60 transition-colors hover:border-primary/40"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-muted">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={classicPoster(film.id)}
                        alt={film.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <p className="line-clamp-2 p-2.5 text-xs font-bold leading-snug">{film.title}</p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {result.films.map((film) => (
              <Link
                key={film.id}
                href={`/films/${encodeURIComponent(film.id)}`}
                className="group overflow-hidden rounded-2xl border border-border/70 bg-card/60 transition-colors hover:border-primary/40"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={film.poster}
                    alt={film.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all duration-200 group-hover:bg-black/40 group-hover:opacity-100">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Play className="h-5 w-5" />
                    </span>
                  </span>
                  <WatchlistButton
                    item={{
                      id: `film:${film.id}`,
                      title: film.title,
                      year: film.year ?? undefined,
                      poster: film.poster,
                      href: `/films/${encodeURIComponent(film.id)}`,
                      kind: "free",
                    }}
                  />
                </div>
                <div className="p-3">
                  <h3 className="line-clamp-2 text-sm font-bold leading-snug">{film.title}</h3>
                  <p className="mt-1 line-clamp-1 text-[11px] text-muted-foreground">
                    {[film.year, film.creator].filter(Boolean).join(" · ") || dict.films.license}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}

        {(hasPrev || hasNext) && (
          <div className="mt-8 flex items-center justify-center gap-3">
            {hasPrev && (
              <Link
                href={pageHref(page - 1)}
                className="inline-flex h-10 items-center rounded-xl border border-border/70 bg-card/60 px-4 text-sm font-semibold transition-colors hover:border-primary/40"
              >
                ← {page - 1}
              </Link>
            )}
            <span className="text-xs text-muted-foreground">
              {page} / {Math.min(40, Math.max(1, Math.ceil(result.total / FILMS_PER_PAGE)))}
            </span>
            {hasNext && (
              <Link
                href={pageHref(page + 1)}
                className="inline-flex h-10 items-center rounded-xl border border-border/70 bg-card/60 px-4 text-sm font-semibold transition-colors hover:border-primary/40"
              >
                {page + 1} →
              </Link>
            )}
          </div>
        )}

        <p className="mt-8 flex items-start justify-center gap-2 text-center text-[11px] leading-relaxed text-muted-foreground">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
          {dict.films.streamNote}
        </p>
      </section>
    </div>
  );
}

function FilmStatusPill({
  dict,
  locale,
  status,
}: {
  dict: ReturnType<typeof getDictionary>;
  locale: "en" | "ur";
  status: Awaited<ReturnType<typeof getFilmStatusFromCookies>>;
}) {
  if (status.unlocked) {
    return (
      <span className="inline-flex flex-wrap items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">
        <ShieldCheck className="h-3.5 w-3.5" />
        {dict.films.member}
        {status.expiresAt && (
          <span className="font-normal text-muted-foreground">
            · {dict.films.memberUntil}{" "}
            {new Date(status.expiresAt).toLocaleDateString(locale === "ur" ? "ur-PK" : "en-PK", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </span>
        )}
      </span>
    );
  }

  if (status.expired) {
    return (
      <span className="inline-flex flex-wrap items-center gap-2 rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-500">
        {dict.access.expiredBadge}
        <Link href="/pricing" className="rounded-full bg-amber-500/20 px-2 py-0.5 underline-offset-2 hover:underline">
          {dict.access.renew}
        </Link>
      </span>
    );
  }

  if (status.used >= status.limit) {
    return (
      <span className="inline-flex flex-wrap items-center gap-2 rounded-full border border-border/70 bg-card/60 px-3 py-1.5 text-xs font-semibold">
        {status.dailyRemaining > 0 ? (
          <>
            <span className="text-primary">{status.dailyRemaining}</span>
            {dict.films.dailyFree}
          </>
        ) : (
          <span className="text-muted-foreground">{dict.films.dailyEmpty}</span>
        )}
        <Link href="/pricing" className="rounded-full bg-primary/15 px-2 py-0.5 text-primary underline-offset-2 hover:underline">
          {dict.films.unlock}
        </Link>
      </span>
    );
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-2 rounded-full border border-border/70 bg-card/60 px-3 py-1.5 text-xs font-semibold">
      <span className="text-primary">{status.remaining}</span>
      {dict.films.freeLeft}
      <span className="font-normal text-muted-foreground">
        · {status.used} {dict.films.of} {status.limit} {dict.films.watchesUsed}
      </span>
    </span>
  );
}

/** Official, legal places to watch a title we do not host (all via /go). */
function whereLinks(query: string) {
  return [
    { key: "justwatch", name: "JustWatch — compare all services", href: goUrl("justwatch", query, "films_search_empty") },
    { key: "prime", name: "Prime Video", href: goUrl("prime", query, "films_search_empty") },
    { key: "hotstar", name: "Disney+ Hotstar", href: goUrl("hotstar", query, "films_search_empty") },
    { key: "youtube", name: "Official trailer on YouTube", href: goUrl("youtube", `${query} official trailer`, "films_search_empty") },
  ];
}
