import type { Metadata } from "next";
import Link from "next/link";
import {
  ChevronDown,
  Download,
  Film,
  Lock,
  Play,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { getLocale } from "@/lib/locale";
import { getDictionary } from "@/lib/i18n";
import { getActiveAds } from "@/lib/ads";
import { AdSlot } from "@/components/ad-slot";
import { AdCard } from "@/components/ad-card";
import { AdHtml } from "@/components/ad-html";
import { TrendingRail } from "@/components/trending-rail";
import { TrendingCard } from "@/components/trending-card";
import { TRENDING_FILMS } from "@/lib/trending";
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

  const sponsored = await getActiveAds("sponsored_card");

  const title1 = dict.hero.title1;
  const title2 = dict.hero.title2;
  const subtitle = dict.hero.subtitle;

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

      {/* Why Old Movie Box */}
      <section className="py-10">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHeading
            title={locale === "ur" ? "اولڈ مووی باکس کیوں؟" : "Why Old Movie Box"}
            subtitle={
              locale === "ur"
                ? "مفت کلاسک فلمیں، نئی فلموں کے ٹریلر، اور ایک تیز اینڈرائیڈ ایپ — سب ایک جگہ۔"
                : "Free classics, trailers for the newest releases, and a fast Android app — all in one place."
            }
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Film,
                title: locale === "ur" ? "مفت کلاسک فلمیں" : "Free classics",
                desc:
                  locale === "ur"
                    ? "پبلک ڈومین اور کریٹیو کامنز کی بہترین کلاسک فلمیں، بغیر سائن اپ۔"
                    : "Public-domain and Creative Commons classics, no sign-up needed.",
              },
              {
                icon: Sparkles,
                title: locale === "ur" ? "نئی اور آنے والی فلمیں" : "New & upcoming",
                desc:
                  locale === "ur"
                    ? "2025–2027 کی فلموں کے ٹریلر اور کہاں دیکھیں لنکس۔"
                    : "Trailers and where-to-watch links for 2025–2027 releases.",
              },
              {
                icon: Lock,
                title: locale === "ur" ? "پریمیم کلیکشن" : "Premium collection",
                desc:
                  locale === "ur"
                    ? "ریسٹورڈ فلمیں، ایڈ فری، کوڈ سے کھولیں۔"
                    : "Restored films, ad-free, unlocked with a code.",
              },
              {
                icon: Play,
                title: locale === "ur" ? "اینڈرائیڈ ایپ" : "Android app",
                desc:
                  locale === "ur"
                    ? "فل اسکرین دیکھنے کے لیے APK ڈاؤن لوڈ کریں۔"
                    : "Download the APK for a full-screen experience.",
              },
            ].map((f) => (
              <div key={f.title} className="rounded-3xl border border-border/70 bg-card/60 p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
                  <f.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-3 text-sm font-bold">{f.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Latest & upcoming releases */}
      <section className="border-y border-border/50 bg-card/20 py-14">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                {locale === "ur" ? "نئی اور آنے والی فلمیں" : "Latest & upcoming releases"}
              </h2>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                {locale === "ur"
                  ? "2025–2027 کی فلمیں — ٹریلر اور کہاں دیکھیں لنکس کے ساتھ۔"
                  : "2025–2027 films with trailers and where-to-watch links."}
              </p>
            </div>
            <Link
              href="/films"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
            >
              {locale === "ur" ? "تمام فلمیں" : "See all films"}
            </Link>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {TRENDING_FILMS.slice(0, 10).map((film) => (
              <TrendingCard key={film.id} film={film} locale={locale} />
            ))}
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
              {locale === "ur" ? "فلمیں اب آپ کی جیب میں" : "Your movies, on your phone"}
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
              {locale === "ur"
                ? "اینڈرائیڈ ایپ ڈاؤن لوڈ کریں اور کلاسک و نئی فلمیں فل اسکرین پر دیکھیں۔"
                : "Install the Android app and watch classics and new releases full-screen."}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/app"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground transition-transform hover:scale-[1.02]"
              >
                <Download className="h-4 w-4" />
                {locale === "ur" ? "ایپ ڈاؤن لوڈ کریں" : "Get the app"}
              </Link>
              <Link
                href="/films"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-5 text-sm font-semibold text-primary transition-colors hover:bg-primary/20"
              >
                <Film className="h-4 w-4" />
                {locale === "ur" ? "تمام فلمیں" : "Browse all films"}
              </Link>
            </div>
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
