import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { getAdminUser } from "@/lib/session";
import type { Dictionary } from "@/lib/i18n";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { LanguageToggle } from "./language-toggle";
import { MobileNav, type NavItem } from "./mobile-nav";
import { AdSlot } from "./ad-slot";

export async function SiteHeader({
  locale,
  dict,
}: {
  locale: "en" | "ur";
  dict: Dictionary;
}) {
  const admin = await getAdminUser();

  const navItems: NavItem[] = [
    { href: "/#platforms", label: dict.nav.platforms },
    { href: "/#how", label: dict.nav.how },
    { href: "/#faq", label: dict.nav.faq },
    { href: "/#history", label: dict.nav.history },
    { href: "/pricing", label: dict.nav.pricing },
    { href: "/advertise", label: dict.nav.advertise },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
          <Logo compact />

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
          </nav>

          <div className="flex items-center gap-2">
            <LanguageToggle locale={locale} label={dict.lang.switch} />
            <ThemeToggle labels={dict.theme} />
            <ButtonLink admin={admin} dict={dict} />
            <MobileNav
              items={navItems}
              locale={locale}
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
  dict,
}: {
  admin: unknown;
  dict: Dictionary;
}) {
  return (
    <Link
      href={admin ? "/admin" : "/auth/sign-in"}
      className="hidden h-9 items-center gap-1.5 rounded-md bg-primary px-3.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 sm:inline-flex"
    >
      <ShieldCheck className="h-4 w-4" />
      {admin ? dict.nav.admin : dict.nav.signIn}
    </Link>
  );
}
