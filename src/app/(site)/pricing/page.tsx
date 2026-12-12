import type { Metadata } from "next";
import { Sparkles, Zap } from "lucide-react";
import { getLocale } from "@/lib/locale";
import { getDictionary } from "@/lib/i18n";
import { currentVisitorHash } from "@/lib/analytics";
import { getAccessStatus, readPassToken } from "@/lib/access";
import { getCurrentUser } from "@/lib/session";
import { FREE_FILM_LIMIT } from "@/lib/films";
import { AccessPurchase } from "@/components/access-purchase";
import { googleEnabled } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Films & Download Passes — Pricing",
  description:
    "Watch 10 films free, then pick a day, week or month pass for unlimited films and downloads. Pay with JazzCash, Raast or WhatsApp.",
  alternates: { canonical: "/pricing" },
};

export default async function PricingPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string }>;
}) {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const params = await searchParams;
  const visitorHash = await currentVisitorHash();
  const token = await readPassToken();
  const user = await getCurrentUser();
  const status = await getAccessStatus(visitorHash, token, user?.id);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
      <div className="max-w-3xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-primary">
          <Sparkles className="h-3.5 w-3.5" />
          {dict.access.unlimited}
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
          {locale === "ur" ? "فلمیں اور ڈاؤن لوڈ پاس" : "Films & download passes"}
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {locale === "ur"
            ? "پہلی 10 فلمیں مفت دیکھیں، پھر دن، ہفتے یا مہینے کا پاس لیں — بغیر حد فلمیں اور ڈاؤن لوڈ۔ پاس ختم ہونے پر دوبارہ حاصل کریں۔"
            : "Watch your first 10 films free, then pick a day, week or month pass for unlimited films and downloads. When the pass ends, renew it in one tap."}
        </p>
        <div className="mt-5 flex flex-wrap gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/50 px-3 py-1.5 font-semibold">
            <Zap className="h-3.5 w-3.5 text-primary" />
            {FREE_FILM_LIMIT} {dict.films.freeLeft}
          </span>
          <span className="rounded-full border border-border/70 bg-card/50 px-3 py-1.5 text-muted-foreground">
            {dict.access.unlimited}
          </span>
          <span className="rounded-full border border-border/70 bg-card/50 px-3 py-1.5 text-muted-foreground">
            JazzCash · Raast
          </span>
        </div>
      </div>

      <div className="mt-10">
        <AccessPurchase
          dict={dict}
          locale={locale}
          initialPlan={params.plan}
          initialStatus={status}
          user={user ? { name: user.name, email: user.email } : null}
          googleEnabled={googleEnabled}
        />
      </div>
    </div>
  );
}
