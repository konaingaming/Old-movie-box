"use client";

import { useState } from "react";
import Link from "next/link";
import { CreditCard, Download, Menu } from "lucide-react";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";
import { PaywallDialog } from "@/components/paywall-dialog";
import type { AccessStatus } from "@/lib/access";
import { getDictionary, type Dictionary } from "@/lib/i18n";

export interface NavItem {
  href: string;
  label: string;
}

export function MobileNav({
  items,
  locale,
  dict,
  footerHref,
  footerLabel,
}: {
  items: NavItem[];
  locale: "en" | "ur";
  dict: Dictionary;
  footerHref: string;
  footerLabel: string;
}) {
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [status, setStatus] = useState<AccessStatus | null>(null);
  const t = dict ?? getDictionary(locale);

  function openPayment() {
    setPaymentOpen(true);
    fetch("/api/access")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setStatus(data as AccessStatus);
      })
      .catch(() => {});
  }

  return (
    <>
      <Sheet>
        <SheetTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className="md:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-4 w-4" />
          </Button>
        </SheetTrigger>
        <SheetContent
          side={locale === "ur" ? "left" : "right"}
          className="w-[86%] max-w-xs border-border/70 bg-background"
        >
          <SheetHeader>
            <SheetTitle className="text-start">
              <Logo />
            </SheetTitle>
          </SheetHeader>
          <nav className="mt-6 flex flex-col gap-1 px-2">
            {items.map((item) => (
              <SheetClose asChild key={item.href}>
                <Link
                  href={item.href}
                  className="rounded-lg px-3 py-3 text-sm font-medium text-foreground/85 transition-colors hover:bg-accent hover:text-accent-foreground"
                >
                  {item.label}
                </Link>
              </SheetClose>
            ))}
          </nav>
          <div className="mt-4 space-y-2 border-t border-border/60 px-2 pt-4">
            <SheetClose asChild>
              <Link
                href="/app"
                className="flex w-full items-center gap-2 rounded-lg border border-primary/30 bg-primary/10 px-3 py-3 text-sm font-semibold text-primary transition-colors hover:bg-primary/15"
              >
                <Download className="h-4 w-4" />
                {t.nav.downloadApp}
              </Link>
            </SheetClose>
            <SheetClose asChild>
              <button
                type="button"
                onClick={openPayment}
                className="flex w-full items-center gap-2 rounded-lg border border-border/60 px-3 py-3 text-sm font-semibold text-foreground/85 transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                <CreditCard className="h-4 w-4" />
                {t.nav.payment}
              </button>
            </SheetClose>
          </div>
          <div className="mt-6 px-2">
            <Button asChild className="w-full" size="lg">
              <Link href={footerHref}>{footerLabel}</Link>
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      <PaywallDialog
        open={paymentOpen}
        onOpenChange={setPaymentOpen}
        dict={t}
        locale={locale}
        status={status}
        mode="purchase"
        onUnlocked={(next) => setStatus(next)}
      />
    </>
  );
}
