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
    </div>
  );
}
