import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BarChart3, Check, Mail, Megaphone, ShieldCheck, Sparkles, TrendingUp } from "lucide-react";
import { getLocale } from "@/lib/locale";
import { getDictionary } from "@/lib/i18n";
import { getSiteContent } from "@/lib/ads";
import { AD_PLANS } from "@/lib/ad-plans";
import { AdvertiseForm } from "@/components/advertise-form";
import { PaymentCard } from "@/components/payment-card";

export const metadata: Metadata = {
  title: "Advertise With Us",
  description:
    "Reach a focused, high-intent audience of media downloaders. Transparent placements, flat monthly pricing and real impression and click reporting.",
  alternates: { canonical: "/advertise" },
};

export default async function AdvertisePage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string }>;
}) {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const content = await getSiteContent();
  const params = await searchParams;
  const defaultPlan = AD_PLANS.some((plan) => plan.id === params.plan) ? params.plan : undefined;

  const audience = [
    { icon: TrendingUp, title: dict.advertise.audience1Title, desc: dict.advertise.audience1Desc },
    { icon: BarChart3, title: dict.advertise.audience2Title, desc: dict.advertise.audience2Desc },
    { icon: ShieldCheck, title: dict.advertise.audience3Title, desc: dict.advertise.audience3Desc },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
      <div className="max-w-3xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-primary">
          <Megaphone className="h-3.5 w-3.5" />
          {dict.advertise.badge}
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
          {dict.advertise.title}
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {dict.advertise.subtitle}
        </p>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {audience.map((item) => (
          <div key={item.title} className="rounded-2xl border border-border/70 bg-card/50 p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
              <item.icon className="h-5 w-5" />
            </span>
            <h2 className="mt-4 text-sm font-bold">{item.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 rounded-3xl border border-primary/30 bg-[radial-gradient(circle_at_15%_20%,color-mix(in_srgb,var(--brand)_18%,transparent),transparent_60%)] p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
              <Megaphone className="h-3.5 w-3.5" />
              For streaming apps &amp; platforms
            </span>
            <h2 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">
              We send viewers to your app — get featured
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Every &ldquo;Where to watch&rdquo; click on our Trending page is a high-intent viewer
              ready to stream. Partner with us two ways:
            </p>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                <span>
                  <b className="text-foreground">Affiliate / commission</b> — pay only per signup,
                  subscription or ticket we send you.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                <span>
                  <b className="text-foreground">Featured placement</b> — your platform shown first
                  on matching titles for a flat monthly fee.
                </span>
              </li>
            </ul>
            <p className="mt-3 text-xs text-muted-foreground">
              Already have an affiliate link or tracking ID? Send it and we&rsquo;ll tag every
              outbound click with your code.
            </p>
          </div>
          <a
            href={`mailto:${content.contact_email}?subject=${encodeURIComponent("Streaming partnership — Old Movie Box")}`}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground transition-transform hover:scale-[1.02]"
          >
            <Mail className="h-4 w-4" />
            Become a partner
          </a>
        </div>
      </div>

      <div className="mt-14">
        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          {dict.advertise.placementsTitle}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">{dict.advertise.placementsSubtitle}</p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {AD_PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`relative flex flex-col rounded-3xl border p-5 transition-colors ${
                plan.popular
                  ? "border-primary/60 bg-primary/5 shadow-[0_0_40px_-18px_var(--primary)]"
                  : "border-border/70 bg-card/50"
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-2.5 start-5 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-foreground">
                  {dict.advertise.popular}
                </span>
              )}
              <h3 className="text-sm font-bold">{plan.name[locale]}</h3>
              <p className="mt-1 min-h-10 text-xs leading-relaxed text-muted-foreground">
                {plan.description[locale]}
              </p>
              <p className="mt-4 flex items-baseline gap-1">
                <span className="text-3xl font-extrabold tracking-tight">${plan.price}</span>
                <span className="text-xs text-muted-foreground">{dict.advertise.perMonth}</span>
              </p>
              <ul className="mt-4 flex-1 space-y-2">
                {plan.features[locale].map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-xs text-muted-foreground">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              <Link
                href={`/advertise?plan=${plan.id}#payment`}
                className={`mt-5 inline-flex h-9 items-center justify-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors ${
                  plan.popular
                    ? "bg-primary text-primary-foreground hover:bg-primary/90"
                    : "border border-border bg-background hover:bg-accent"
                }`}
              >
                {dict.advertise.request}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-dashed border-border/80 bg-card/40 p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <div>
            <h3 className="text-sm font-bold">{dict.advertise.customTitle}</h3>
            <p className="mt-1 text-xs text-muted-foreground">{dict.advertise.customDesc}</p>
          </div>
        </div>
        <a
          href={`mailto:${content.contact_email}`}
          className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-background px-3.5 text-xs font-semibold transition-colors hover:bg-accent"
        >
          <Mail className="h-3.5 w-3.5" />
          {dict.advertise.customCta}
        </a>
      </div>

      <div id="payment" className="mt-14 scroll-mt-24">
        <PaymentCard dict={dict} />
      </div>

      <div id="inquiry" className="mt-14 scroll-mt-24">
        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          {dict.advertise.formTitle}
        </h2>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">{dict.advertise.formSubtitle}</p>
        <div className="mt-6 rounded-3xl border border-border/70 bg-card/60 p-5 sm:p-7">
          <AdvertiseForm dict={dict} locale={locale} defaultPlan={defaultPlan} />
        </div>
      </div>
    </div>
  );
}
