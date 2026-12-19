import { getLocale } from "@/lib/locale";
import { getDictionary } from "@/lib/i18n";
import { getSiteContent } from "@/lib/ads";
import { SiteHeader } from "@/components/site-header";
import { ReleaseBanner } from "@/components/release-banner";
import { SiteFooter } from "@/components/site-footer";
import { VisitTracker } from "@/components/visit-tracker";
import { MobileTabBar } from "@/components/mobile-tab-bar";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const content = await getSiteContent();

  return (
    <div className="flex min-h-screen-dvh flex-col">
      <VisitTracker />
      <SiteHeader locale={locale} dict={dict} />
      <ReleaseBanner />
      <main className="flex-1 pb-24 md:pb-0">{children}</main>
      <MobileTabBar />
      <SiteFooter
        locale={locale}
        dict={dict}
        contactEmail={content.contact_email ?? "oldmoviebox1@gmail.com"}
      />
      {/* Monetag ad tag (zone 12472059). Rendered as a plain script so the
          tag is present in the server HTML (needed for verification too). */}
      <script
        async
        src="https://3nbf4.com/act/files/tag.min.js?z=12472059"
        data-cfasync="false"
      />
    </div>
  );
}
