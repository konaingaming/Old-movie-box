import type { Metadata } from "next";
import Link from "next/link";
import {
  ChevronDown,
  Film,
  Lock,
  Play,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { getLocale } from "@/lib/locale";
import { getDictionary } from "@/lib/i18n";
import { getActiveAds, getPlatformRows, getSiteContent, platformFallbackRows } from "@/lib/ads";
import { PLATFORMS, type DownloadPolicy } from "@/lib/platforms";
import { PlatformBadge, PlatformIcon } from "@/components/platform-icon";
import { AdSlot } from "@/components/ad-slot";
import { AdCard } from "@/components/ad-card";
import { AdHtml } from "@/components/ad-html";
import { TrendingRail } from "@/components/trending-rail";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Free Public-Domain Films & Where to Watch New Movies",
  description:
    "Watch free public-domain and Creative Commons classic films, find where to watch new Bollywood and Hollywood movies legally, and download where the platform allows. English & Urdu.",
  alternates: { canonical: "/" },
};

const POLICY_DOT: Record<string, string> = {
  permitted: "bg-primary",
  restricted: "bg-amber-500",
  authorized_only: "bg-sky-400",
};

export default async function HomePage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);

  const [content, rows, sponsored] = await Promise.all([
    getSiteContent(),
    getPlatformRows().then((rows) => rows ?? platformFallbackRows()),
    getActiveAds("sponsored_card"),
  ]);

  const enabled = rows.filter((row) => row.enabled);

  const title1 = locale === "en" ? content.hero_title_1 : dict.hero.title1;
  const title2 = locale === "en" ? content.hero_title_2 : dict.hero.title2;
  const subtitle = locale === "en" ? content.hero_subtitle : dict.hero.subtitle;

  const faqs = [1, 2, 3, 4, 5, 6].map((i) => ({
    q: dict.faq[`q${i}` as keyof typeof dict.faq] as string,
    a: dict.faq[`a${i}` as keyof typeof dict.faq] as string,
  }));

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Old Movie Box",
    url: siteUrl,
    description:
      "Free public-domain and Creative Commons films, plus official where-to-watch links for new movies.",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteUrl}/films?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Old Movie Box",
    url: siteUrl,
    logo: `${siteUrl}/pwa-icon/192`,
    sameAs: [],
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* Hero */}
      <section id="top" className="relative scroll-mt-20 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 grid-lines" aria-hidden />
        <div className="relative mx-auto max-w-6xl px-4 pb-10 pt-10 sm:pt-16">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
              <Zap className="h-3.5 w-3.5" />
              {dict.hero.badge}
            </span>
            <h1 className="mt-5 text-balance text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
              {title1} <span className="neon-text">{title2}</span>
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
              {subtitle}
            </p>
          </div>

          <div className="mx-auto mt-8 flex max-w-2xl flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/films"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-bold text-primary-foreground transition-transform hover:scale-[1.02] sm:w-auto"
            >
              <Film className="h-4 w-4" />
              {locale === "ur" ? "مفت فلمیں دیکھیں" : "Watch free films"}
            </Link>
            <Link
              href="/pricing"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-6 text-sm font-semibold text-primary transition-colors hover:bg-primary/20 sm:w-auto"
            >
              {dict.sources.cta}
            </Link>
          </div>

          <div className="mx-auto mt-3 flex max-w-2xl justify-center">
            <Link
              href="/films#premium"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-5 text-sm font-semibold text-amber-500 transition-colors hover:bg-amber-500/20"
            >
              <Lock className="h-4 w-4" />
              {locale === "ur" ? "پریمیم فلمیں دیکھیں" : "Watch premium films"}
            </Link>
          </div>

          <div className="mx-auto mt-7 flex max-w-4xl flex-wrap items-center justify-center gap-2">
            {enabled.map((row) => (
              <span
                key={row.slug}
                className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/60 px-3 py-1.5 text-xs font-medium"
              >
                <span style={{ color: row.brandColor }}>
                  <PlatformIcon slug={row.slug} className="h-3.5 w-3.5" />
                </span>
                {row.name}
                <span
                  className={`h-1.5 w-1.5 rounded-full ${POLICY_DOT[row.downloadPolicy] ?? "bg-muted-foreground"}`}
                  aria-hidden
                />
              </span>
            ))}
          </div>

          <p className="mx-auto mt-6 flex max-w-3xl items-start justify-center gap-2 text-center text-[11px] leading-relaxed text-muted-foreground">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
            {dict.hero.disclaimer}
          </p>
        </div>
      </section>

      <TrendingRail locale={locale} />

      <AdSlot position="homepage_banner" locale={locale} className="mx-auto max-w-6xl px-4 pb-4" />

      {/* Reels promo */}
      <section className="px-4">
        <Link
          href="/reels"
          className="group relative mx-auto flex max-w-6xl items-center justify-between gap-4 overflow-hidden rounded-3xl border border-primary/30 bg-[radial-gradient(circle_at_15%_50%,color-mix(in_srgb,var(--brand)_24%,transparent),transparent_60%)] p-5 transition-colors hover:border-primary/60 sm:p-7"
        >
          <div className="relative z-10 min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
              <Sparkles className="h-3 w-3" /> New
            </span>
            <h2 className="mt-2 text-xl font-extrabold tracking-tight sm:text-2xl">
              {locale === "ur" ? "ریلز — سوائپ کریں اور فلم دیکھیں" : "Reels — swipe & watch"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {locale === "ur"
                ? "فل سکرین کلاسک فلمیں، ٹیپ کریں اور فوراً چلائیں۔ مفت، کوئی سائن اپ نہیں۔"
                : "Full-screen free classics. Tap to play instantly — no sign-up."}
            </p>
          </div>
          <span className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_0_40px_-8px_var(--brand)] transition-transform group-hover:scale-110">
            <Play className="ms-0.5 h-6 w-6 fill-current" />
          </span>
        </Link>
      </section>

      {/* Films */}
      <section className="py-10">
        <div className="mx-auto max-w-6xl px-4">
          <div className="relative overflow-hidden rounded-3xl border border-primary/25 bg-[radial-gradient(circle_at_80%_20%,color-mix(in_srgb,var(--brand)_18%,transparent),transparent_55%)] p-6 sm:p-10">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
                <Film className="h-3.5 w-3.5" />
                {dict.films.badge}
              </span>
              <h2 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">
                {dict.films.browseTitle}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {dict.films.browseSubtitle}
              </p>
              <Link
                href="/films"
                className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground transition-transform hover:scale-[1.02]"
              >
                <Film className="h-4 w-4" />
                {locale === "ur" ? "فلمیں دیکھیں" : "Browse films"}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* What works */}
      <section className="py-10">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHeading title={dict.sources.title} subtitle={dict.sources.subtitle} />
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {[
              {
                key: "works",
                rows: enabled.filter((row) => row.downloadPolicy !== "restricted"),
                tone: "border-primary/30 bg-primary/5",
                badge: "border-primary/30 bg-primary/10 text-primary",
                desc: dict.sources.worksDesc,
              },
              {
                key: "player",
                rows: enabled.filter((row) => row.downloadPolicy === "restricted"),
                tone: "border-border/70 bg-card/50",
                badge: "border-amber-500/30 bg-amber-500/10 text-amber-500",
                desc: dict.sources.playerDesc,
              },
            ].map((group) => (
              <div key={group.key} className={`rounded-3xl border p-5 ${group.tone}`}>
                <h3 className="text-sm font-bold">
                  {group.key === "works" ? dict.sources.works : dict.sources.player}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{group.desc}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {group.rows.map((row) => (
                    <span
                      key={row.slug}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${group.badge}`}
                    >
                      <span style={{ color: row.brandColor }}>
                        <PlatformIcon slug={row.slug} className="h-3.5 w-3.5" />
                      </span>
                      {row.name}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 text-center">
            <Link
              href="/pricing"
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-4 text-sm font-semibold text-primary transition-colors hover:bg-primary/20"
            >
              <Zap className="h-4 w-4" />
              {dict.sources.cta}
            </Link>
          </div>
        </div>
      </section>

      {/* Platforms */}
      <section id="platforms" className="scroll-mt-24 border-y border-border/50 bg-card/20 py-14">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHeading title={dict.platforms.title} subtitle={dict.platforms.subtitle} />
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {enabled.map((row) => {
              const policy = row.downloadPolicy as DownloadPolicy;
              return (
                <div
                  key={row.slug}
                  className="group flex items-start gap-3 rounded-2xl border border-border/70 bg-card/60 p-4 transition-colors hover:border-primary/40"
                >
                  <PlatformBadge slug={row.slug} color={row.brandColor} name={row.name} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="truncate text-sm font-bold">{row.name}</h3>
                      <span className="inline-flex shrink-0 items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                        <span className={`h-1.5 w-1.5 rounded-full ${POLICY_DOT[policy] ?? "bg-muted-foreground"}`} />
                        {dict.platforms[policy] ?? policy}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {row.policyNote ?? PLATFORMS.find((p) => p.slug === row.slug)?.policyNote}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-4 px-4">
        <AdSlot position="between_content" locale={locale} />
        <AdSlot position="video" locale={locale} />
      </div>

      {/* Sponsored cards */}
      {sponsored.length > 0 && (
        <section className="py-14">
          <div className="mx-auto max-w-6xl px-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
                {dict.ads.sponsored}
              </h2>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {sponsored.slice(0, 3).map((ad) =>
                ad.html ? (
                  <AdHtml key={ad.id} html={ad.html} />
                ) : (
                  <AdCard
                    key={ad.id}
                    ad={{
                      id: ad.id,
                      title: ad.title,
                      description: ad.description,
                      imageUrl: ad.imageUrl,
                      position: ad.position,
                    }}
                    locale={locale}
                    variant="card"
                  />
                ),
              )}
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      <section id="faq" className="scroll-mt-24 border-y border-border/50 bg-card/20 py-14">
        <div className="mx-auto max-w-3xl px-4">
          <SectionHeading title={dict.faq.title} subtitle={dict.faq.subtitle} />
          <div className="mt-8 space-y-2">
            {faqs.map((item) => (
              <details
                key={item.q}
                className="group rounded-2xl border border-border/70 bg-card/50 px-4 transition-colors open:border-primary/30"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-sm font-semibold [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 group-open:text-primary" />
                </summary>
                <p className="pb-4 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="pb-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="relative overflow-hidden rounded-3xl border border-primary/25 bg-[radial-gradient(circle_at_20%_20%,color-mix(in_srgb,var(--brand)_18%,transparent),transparent_60%)] p-8 text-center sm:p-12">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              {locale === "ur" ? "ہمارے پلیٹ فارمز کے بارے میں جانیں" : "Know your platforms"}
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
              {locale === "ur"
                ? "دیکھیں کہ کون سے پلیٹ فارمز پر کیا جائز ہے، اور قانونی ذرائع سے کہاں سے ڈاؤن لوڈ کریں۔"
                : "See which platforms allow what, and where to download legally from free and open sources."}
            </p>
            <Link
              href="#platforms"
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground transition-transform hover:scale-[1.02]"
            >
              <Zap className="h-4 w-4" />
              {locale === "ur" ? "پلیٹ فارمز دیکھیں" : "Explore platforms"}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

function SectionHeading({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
    </div>
  );
}
