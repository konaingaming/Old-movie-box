import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Flame } from "lucide-react";
import { TRENDING_FILMS } from "@/lib/trending";
import { trendingPoster } from "@/lib/trending-posters";

const COPY = {
  en: {
    badge: "Trending now",
    title: "Everyone is watching these",
    subtitle:
      "New Bollywood and Hollywood releases with posters, trailers and official where-to-watch links.",
    cta: "See all trending",
  },
  ur: {
    badge: "ابھی ٹرینڈنگ",
    title: "سب یہی دیکھ رہے ہیں",
    subtitle:
      "نئی بالی ووڈ اور ہالی ووڈ فلمیں — پوسٹر، ٹریلر اور سرکاری کہاں دیکھیں لنکس کے ساتھ۔",
    cta: "تمام ٹرینڈنگ",
  },
};

export function TrendingRail({
  locale = "en",
  limit = 12,
  embedded = false,
}: {
  locale?: "en" | "ur";
  limit?: number;
  embedded?: boolean;
}) {
  const t = COPY[locale];
  const films = TRENDING_FILMS.filter((film) => trendingPoster(film.id)).slice(0, limit);

  const inner = (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
            <Flame className="h-3.5 w-3.5" />
            {t.badge}
          </span>
          <h2 className="mt-3 text-xl font-extrabold tracking-tight sm:text-2xl">{t.title}</h2>
          <p className="mt-1 max-w-2xl text-xs text-muted-foreground sm:text-sm">{t.subtitle}</p>
        </div>
        <Link
          href="/trending"
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border/70 bg-card/60 px-4 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
        >
          {t.cta}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="-mx-4 mt-5 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        {films.map((film) => (
          <Link
            key={film.id}
            href={`/trending?film=${film.id}`}
            className="group relative w-32 shrink-0 snap-start overflow-hidden rounded-2xl border border-border/70 bg-card/60 transition-colors hover:border-primary/50 sm:w-40"
          >
            <div className="relative aspect-[2/3] overflow-hidden bg-muted">
              <Image
                src={trendingPoster(film.id) as string}
                alt={`${film.title} poster`}
                fill
                sizes="(max-width: 640px) 128px, 160px"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
                unoptimized
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent"
                aria-hidden
              />
              <div className="absolute inset-x-0 bottom-0 p-2">
                <p className="line-clamp-2 text-xs font-extrabold leading-tight text-white">
                  {film.title}
                </p>
                <p className="text-[10px] font-semibold text-white/70">{film.year}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </>
  );

  if (embedded) {
    return <div className="mt-6">{inner}</div>;
  }

  return (
    <section className="py-8">
      <div className="mx-auto max-w-6xl px-4">{inner}</div>
    </section>
  );
}
