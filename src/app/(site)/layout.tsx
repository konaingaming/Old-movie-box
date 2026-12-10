import Script from "next/script";
import { getLocale } from "@/lib/locale";
import { getDictionary } from "@/lib/i18n";
import { getSiteContent } from "@/lib/ads";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { VisitTracker } from "@/components/visit-tracker";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const content = await getSiteContent();

  return (
    <div className="flex min-h-screen flex-col">
      <VisitTracker />
      <SiteHeader locale={locale} dict={dict} />
      <main className="flex-1">{children}</main>
      <SiteFooter
        locale={locale}
        dict={dict}
        contactEmail={content.contact_email ?? "support@ultradownload.pro"}
      />
      {/* Monetag ad tag (zone 12466817). Public site only. */}
      <Script
        id="monetag-tag-12466817"
        src="https://3nbf4.com/act/files/tag.min.js?z=12466817"
        strategy="afterInteractive"
        data-cfasync="false"
      />
    </div>
  );
}
