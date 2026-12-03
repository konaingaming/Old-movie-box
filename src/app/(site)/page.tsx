import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity,
  ChevronDown,
  Download,
  Link2,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { getLocale } from "@/lib/locale";
import { getDictionary } from "@/lib/i18n";
import { getActiveAds, getPlatformRows, getSiteContent, platformFallbackRows } from "@/lib/ads";
import { getPublicStats } from "@/lib/stats";
import { PLATFORMS, type DownloadPolicy } from "@/lib/platforms";
import { AnalyzerTabs } from "@/components/analyzer-tabs";
import { ExampleLinks } from "@/components/example-links";
import { HistoryPanel } from "@/components/history-panel";
import { PlatformBadge, PlatformIcon } from "@/components/platform-icon";
import { AdSlot } from "@/components/ad-slot";
import { AdCard } from "@/components/ad-card";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All-in-One Video Downloader",
  description:
    "Paste a video link and inspect available formats. Download authorized content from Reddit, Vimeo and direct links, with transparent platform policies.",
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
  const content = await getSiteContent();

  const rows = (await getPlatformRows()) ?? platformFallbackRows();
  const enabled = rows.filter((row) => row.enabled);
  const sponsored = await getActiveAds("sponsored_card").catch(() => []);
  const stats = await getPublicStats().catch(() => null);

  const title1 = locale === "en" ? content.hero_title_1 : dict.hero.title1;
  const title2 = locale === "en" ? content.hero_title_2 : dict.hero.title2;
  const subtitle = locale === "en" ? content.hero_subtitle : dict.hero.subtitle;

  const steps = [
    { icon: Link2, ...dict.how.step1 },
    { icon: ScanSearch, ...dict.how.step2 },
    { icon: Download, ...dict.how.step3 },
  ];

  const faqs = [1, 2, 3, 4, 5, 6].map((i) => ({
    q: dict.faq[`q${i}` as keyof typeof dict.faq] as string,
    a: dict.faq[`a${i}` as keyof typeof dict.faq] as string,
  }));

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

          <div className="mt-8">
            <AnalyzerTabs dict={dict} locale={locale} />
          </div>

          <ExampleLinks dict={dict} />

          {stats && (
            <div className="mx-auto mt-6 grid max-w-2xl grid-cols-3 gap-2 sm:gap-3">
              {[
                { label: dict.stats.links, value: stats.submissions },
                { label: dict.stats.downloads, value: stats.downloads },
                { label: dict.stats.visitors, value: stats.visitors },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-border/70 bg-card/50 px-2 py-3 text-center"
                >
                  <p className="text-lg font-extrabold tabular-nums text-primary sm:text-xl">
                    {stat.value.toLocaleString(locale === "ur" ? "ur-PK" : "en-PK")}
                  </p>
                  <p className="mt-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground sm:text-[11px]">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          )}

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

      <AdSlot position="homepage_banner" locale={locale} className="mx-auto max-w-6xl px-4 pb-4" />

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

      {/* How it works */}
      <section id="how" className="scroll-mt-24 py-14">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHeading title={dict.how.title} subtitle={dict.how.subtitle} />
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {steps.map((step, index) => (
              <div
                key={step.title}
                className="relative overflow-hidden rounded-2xl border border-border/70 bg-card/50 p-5"
              >
                <span className="pointer-events-none absolute -end-2 -top-6 text-7xl font-black text-primary/5">
                  {index + 1}
                </span>
                <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
                  <step.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-bold">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{step.desc}</p>
              </div>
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
              {sponsored.slice(0, 3).map((ad) => (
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
              ))}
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

      {/* History */}
      <section id="history" className="scroll-mt-24 py-14">
        <div className="mx-auto max-w-3xl px-4">
          <HistoryPanel dict={dict} locale={locale} />
        </div>
      </section>

      {/* Closing CTA */}
      <section className="pb-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="relative overflow-hidden rounded-3xl border border-primary/25 bg-[radial-gradient(circle_at_20%_20%,color-mix(in_srgb,var(--brand)_18%,transparent),transparent_60%)] p-8 text-center sm:p-12">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              {locale === "ur" ? "ابھی ایک لنک آزمائیں" : "Ready to try a link?"}
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
              {locale === "ur"
                ? "اوپر والے خانے میں کوئی ویڈیو لنک پیسٹ کریں اور دستیاب فارمیٹس دیکھیں۔"
                : "Paste a video link above and see exactly which formats the platform allows."}
            </p>
            <Link
              href="#top"
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground transition-transform hover:scale-[1.02]"
            >
              <Download className="h-4 w-4" />
              {dict.hero.fetch}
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
