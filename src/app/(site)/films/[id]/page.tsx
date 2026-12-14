import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, ExternalLink, Film as FilmIcon, ShieldCheck } from "lucide-react";
import { getLocale } from "@/lib/locale";
import { getDictionary } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";
import { currentVisitorHash } from "@/lib/analytics";
import { getCurrentUser } from "@/lib/session";
import { getFilm, getFilmStatusFromCookies, isFilmWatched } from "@/lib/films";
import { CLASSIC_FILMS, classicPoster, isPremiumFilm } from "@/lib/classics";
import { FilmPlayer } from "@/components/film-player";
import { ShareRow } from "@/components/share-row";
import { WatchlistButton } from "@/components/watchlist-button";
import { FilmRail } from "@/components/classic-rows";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const film = await getFilm(id);
  if (!film) return { title: "Film not found" };
  return {
    title: `${film.title} — Free Film`,
    description: film.description?.slice(0, 160) ?? `Watch ${film.title} free and legally.`,
    alternates: { canonical: `/films/${encodeURIComponent(film.id)}` },
  };
}

function formatDuration(seconds: number | null): string | null {
  if (!seconds || seconds <= 0) return null;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

export default async function FilmDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const locale = await getLocale();
  const dict = getDictionary(locale);

  const film = await getFilm(id);
  if (!film) notFound();

  const [visitorHash, user] = await Promise.all([currentVisitorHash(), getCurrentUser()]);
  const [status, watchedThis] = await Promise.all([
    getFilmStatusFromCookies(visitorHash, user?.id ?? null),
    isFilmWatched(film.id, visitorHash, user?.id ?? null),
  ]);

  const premiumLocked = isPremiumFilm(film.id) && !status.unlocked;
  const allowed = !premiumLocked && (status.canWatch || watchedThis);
  const duration = formatDuration(film.durationSeconds);

  const related = CLASSIC_FILMS.filter((entry) => entry.id !== film.id).slice(0, 10);

  const movieJsonLd = {
    "@context": "https://schema.org",
    "@type": "Movie",
    name: film.title,
    ...(film.year ? { datePublished: String(film.year) } : {}),
    ...(film.description ? { description: film.description.slice(0, 300) } : {}),
    ...(film.creator ? { director: { "@type": "Person", name: film.creator } } : {}),
    ...(film.poster ? { image: film.poster } : {}),
    url: `${siteUrl}/films/${encodeURIComponent(film.id)}`,
    isFamilyFriendly: true,
    genre: "Classic",
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(movieJsonLd) }}
      />
      <Link
        href="/films"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" />
        {dict.films.backToFilms}
      </Link>

      <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div>
          <FilmPlayer
            film={{ id: film.id, title: film.title }}
            videoUrl={allowed ? film.videoUrl : null}
            poster={film.poster}
            initialStatus={status}
            dict={dict}
            locale={locale}
            premiumLocked={premiumLocked}
          />
        </div>

        <aside className="space-y-4">
          <div>
            <h1 className="text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">
              {film.title}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              {film.year && (
                <span className="rounded-full border border-border/70 bg-card/60 px-2.5 py-1 font-semibold">
                  {film.year}
                </span>
              )}
              {duration && (
                <span className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-card/60 px-2.5 py-1">
                  <Clock className="h-3 w-3" />
                  {duration}
                </span>
              )}
              <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 font-semibold text-primary">
                <ShieldCheck className="h-3 w-3" />
                {film.licenseName}
              </span>
            </div>
            {film.creator && (
              <p className="mt-2 text-sm text-muted-foreground">
                {dict.films.directedBy} {film.creator}
              </p>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <WatchlistButton
                item={{
                  id: `film:${film.id}`,
                  title: film.title,
                  year: film.year ?? undefined,
                  poster: classicPoster(film.id),
                  href: `/films/${encodeURIComponent(film.id)}`,
                  kind: "free",
                }}
                variant="full"
                labelAdd={locale === "en" ? "Save to My List" : "میری فہرست میں محفوظ کریں"}
                labelSaved={locale === "en" ? "In My List" : "فہرست میں شامل"}
              />
              <ShareRow title={film.title} locale={locale} />
            </div>
          </div>

          {film.description && (
            <div className="rounded-2xl border border-border/70 bg-card/50 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                <FilmIcon className="mb-0.5 me-1 inline h-3.5 w-3.5" />
                {dict.films.license}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-foreground/80">{film.description}</p>
            </div>
          )}

          <div className="rounded-2xl border border-border/70 bg-card/50 p-4 text-xs leading-relaxed text-muted-foreground">
            <p>{dict.films.streamNote}</p>
            <a
              href={film.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              {dict.films.source}
            </a>
            {film.licenseUrl && (
              <a
                href={film.licenseUrl}
                target="_blank"
                rel="noopener noreferrer license"
                className="ms-3 inline-flex items-center gap-1 font-semibold text-muted-foreground hover:text-primary hover:underline"
              >
                {dict.films.license}
              </a>
            )}
          </div>

          {!status.unlocked && (
            <Link
              href="/pricing"
              className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-primary text-sm font-bold text-primary-foreground transition-transform hover:scale-[1.02]"
            >
              {status.expired ? dict.access.renew : dict.films.unlock}
            </Link>
          )}
        </aside>
      </div>

      {related.length > 0 && (
        <div className="mt-12 border-t border-border/60 pt-8">
          <FilmRail
            title={locale === "en" ? "More free classics" : "مزید مفت کلاسک فلمیں"}
            subtitle={
              locale === "en"
                ? "Hand-picked public-domain films you can watch right now."
                : "منتخب پبلک ڈومین فلمیں جو آپ ابھی دیکھ سکتے ہیں۔"
            }
            films={related}
            dict={dict}
          />
        </div>
      )}
    </div>
  );
}
