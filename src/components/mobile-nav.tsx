"use client";

import Link from "next/link";
import { Menu } from "lucide-react";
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

export interface NavItem {
  href: string;
  label: string;
}

export function MobileNav({
  items,
  locale,
  footerHref,
  footerLabel,
}: {
  items: NavItem[];
  locale: "en" | "ur";
  footerHref: string;
  footerLabel: string;
}) {
  return (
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
        <div className="mt-6 px-2">
          <Button asChild className="w-full" size="lg">
            <Link href={footerHref}>{footerLabel}</Link>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
