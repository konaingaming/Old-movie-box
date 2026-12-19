import Link from "next/link";
import { Download, Film, Mail, Sparkles } from "lucide-react";
import type { Dictionary } from "@/lib/i18n";
import { Logo } from "./logo";
import { AdSlot } from "./ad-slot";

export async function SiteFooter({
  locale,
  dict,
  contactEmail,
}: {
  locale: "en" | "ur";
  dict: Dictionary;
  contactEmail: string;
}) {
  const year = new Date().getFullYear();
  const chips = [
    { href: "/films", label: locale === "ur" ? "مفت فلمیں" : "Free films", Icon: Film },
    { href: "/trending", label: locale === "ur" ? "ٹرینڈنگ" : "Trending", Icon: Sparkles },
    { href: "/app", label: locale === "ur" ? "اینڈرائیڈ ایپ" : "Android app", Icon: Download },
  ];

  return (
    <footer className="mt-20 border-t border-border/60 bg-card/40 pb-24 md:pb-0">
      <AdSlot
        position="footer"
        locale={locale}
        className="mx-auto max-w-6xl px-4 pt-8"
      />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            {dict.footer.tagline}
          </p>
          <div className="flex flex-wrap gap-2">
            {chips.map((chip) => (
              <Link
                key={chip.href}
                href={chip.href}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border/70 px-2.5 py-1.5 text-xs font-semibold text-foreground/80 transition-colors hover:border-primary/40 hover:text-primary"
              >
                <chip.Icon className="h-3.5 w-3.5" />
                {chip.label}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">
            {dict.footer.product}
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href="/" className="text-foreground/80 transition-colors hover:text-primary">
                {dict.nav.home}
              </Link>
            </li>
            <li>
              <Link href="/films" className="text-foreground/80 transition-colors hover:text-primary">
                {dict.nav.films}
              </Link>
            </li>
            <li>
              <Link href="/reels" className="text-foreground/80 transition-colors hover:text-primary">
                {dict.nav.reels}
              </Link>
            </li>
            <li>
              <Link href="/trending" className="text-foreground/80 transition-colors hover:text-primary">
                {dict.nav.trending}
              </Link>
            </li>
            <li>
              <Link href="/my-list" className="text-foreground/80 transition-colors hover:text-primary">
                {dict.nav.myList}
              </Link>
            </li>
            <li>
              <Link href="/app" className="text-foreground/80 transition-colors hover:text-primary">
                {dict.nav.downloadApp}
              </Link>
            </li>
            <li>
              <Link href="/#faq" className="text-foreground/80 transition-colors hover:text-primary">
                {dict.nav.faq}
              </Link>
            </li>
            <li>
              <Link href="/pricing" className="text-foreground/80 transition-colors hover:text-primary">
                {dict.nav.pricing}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">
            {dict.footer.legal}
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href="/privacy" className="text-foreground/80 transition-colors hover:text-primary">
                {dict.footer.privacy}
              </Link>
            </li>
            <li>
              <Link href="/terms" className="text-foreground/80 transition-colors hover:text-primary">
                {dict.footer.terms}
              </Link>
            </li>
            <li>
              <Link href="/about" className="text-foreground/80 transition-colors hover:text-primary">
                {locale === "ur" ? "ہمارے بارے میں" : "About"}
              </Link>
            </li>
            <li>
              <Link href="/contact" className="text-foreground/80 transition-colors hover:text-primary">
                {dict.footer.contact}
              </Link>
            </li>
            <li>
              <Link href="/advertise" className="text-foreground/80 transition-colors hover:text-primary">
                {dict.footer.advertise}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">
            {dict.footer.support}
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <a
                href={`mailto:${contactEmail}`}
                className="inline-flex items-center gap-2 text-foreground/80 transition-colors hover:text-primary"
              >
                <Mail className="h-4 w-4" />
                {contactEmail}
              </a>
            </li>
            <li className="text-muted-foreground">{dict.footer.note}</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border/60">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} Old Movie Box. {dict.footer.rights}
          </p>
          <p className="flex items-center gap-2">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-primary" />
            {dict.ads.advertisement} · {dict.ads.sponsored}
          </p>
        </div>
      </div>
    </footer>
  );
}
