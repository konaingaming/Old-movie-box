import type { Metadata } from "next";
import { Sparkles, Zap } from "lucide-react";
import { getLocale } from "@/lib/locale";
import { getDictionary } from "@/lib/i18n";
import { currentVisitorHash } from "@/lib/analytics";
import { getAccessStatus } from "@/lib/access";
import { FREE_DOWNLOAD_LIMIT } from "@/lib/plans";
import { AccessPurchase } from "@/components/access-purchase";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Download Passes & Pricing",
  description:
    "Try ULTRA DOWNLOAD PRO with 10 free downloads, then pick a day, week or month pass for unlimited downloads. Pay with JazzCash or Raast.",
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
  const status = await getAccessStatus(visitorHash);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
      <div className="max-w-3xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-primary">
          <Sparkles className="h-3.5 w-3.5" />
          {dict.access.unlimited}
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
          {dict.access.title}
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {dict.access.subtitle}
        </p>
        <div className="mt-5 flex flex-wrap gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/50 px-3 py-1.5 font-semibold">
            <Zap className="h-3.5 w-3.5 text-primary" />
            {FREE_DOWNLOAD_LIMIT} {dict.access.freeLeft}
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
        />
      </div>
    </div>
  );
}
