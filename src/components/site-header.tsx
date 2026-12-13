import Link from "next/link";
import { Download, ShieldCheck } from "lucide-react";
import { getAdminUser, getCurrentUser } from "@/lib/session";
import type { Dictionary } from "@/lib/i18n";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { LanguageToggle } from "./language-toggle";
import { MobileNav, type NavItem } from "./mobile-nav";
import { InstallApp } from "./install-app";
import { AdSlot } from "./ad-slot";

export async function SiteHeader({
  locale,
  dict,
}: {
  locale: "en" | "ur";
  dict: Dictionary;
}) {
  const admin = await getAdminUser();
  const user = admin ? null : await getCurrentUser();

  const navItems: NavItem[] = [
    { href: "/films", label: dict.nav.films },
    { href: "/reels", label: dict.nav.reels },
    { href: "/trending", label: dict.nav.trending },
    { href: "/my-list", label: dict.nav.myList },
    { href: "/#platforms", label: dict.nav.platforms },
    { href: "/#faq", label: dict.nav.faq },
    { href: "/pricing", label: dict.nav.pricing },
    { href: "/advertise", label: dict.nav.advertise },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-4">
          <Logo compact className="min-w-0 shrink" />

          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/app"
              className="inline-flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary/15"
            >
              <Download className="h-4 w-4" />
              {dict.nav.downloadApp}
            </Link>
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <LanguageToggle locale={locale} label={dict.lang.switch} />
            <InstallApp label={dict.nav.install} />
            <ThemeToggle labels={dict.theme} />
            <ButtonLink admin={admin} signedIn={Boolean(user)} dict={dict} />
            <MobileNav
              items={navItems}
              locale={locale}
              dict={dict}
              footerHref={admin ? "/admin" : "/auth/sign-in"}
              footerLabel={admin ? dict.nav.admin : dict.nav.signIn}
            />
          </div>
        </div>
      </header>

      <AdSlot
        position="header"
        locale={locale}
        className="mx-auto max-w-6xl px-4 pt-3"
      />
    </>
  );
}

function ButtonLink({
  admin,
  signedIn,
  dict,
}: {
  admin: unknown;
  signedIn: boolean;
  dict: Dictionary;
}) {
  const href = admin ? "/admin" : signedIn ? "/pricing" : "/auth/sign-in";
  const label = admin ? dict.nav.admin : signedIn ? dict.nav.account : dict.nav.signIn;

  return (
    <Link
      href={href}
      className="hidden h-9 items-center gap-1.5 rounded-md bg-primary px-3.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 sm:inline-flex"
    >
      <ShieldCheck className="h-4 w-4" />
      {label}
    </Link>
  );
}
