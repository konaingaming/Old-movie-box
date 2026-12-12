"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Megaphone,
  MonitorSmartphone,
  FileText,
  Mail,
  KeyRound,
  Users,
  Wallet,
  MousePointerClick,
} from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/users", label: "Users & accounts", icon: Users },
  { href: "/admin/ads", label: "Advertisements", icon: Megaphone },
  { href: "/admin/payments", label: "Payments", icon: Wallet },
  { href: "/admin/referrals", label: "Referral clicks", icon: MousePointerClick },
  { href: "/admin/access", label: "Access passes", icon: KeyRound },
  { href: "/admin/platforms", label: "Platforms", icon: MonitorSmartphone },
  { href: "/admin/content", label: "Content", icon: FileText },
  { href: "/admin/messages", label: "Messages", icon: Mail },
];

export function AdminNav({
  orientation = "vertical",
  pendingPayments = 0,
}: {
  orientation?: "vertical" | "horizontal";
  pendingPayments?: number;
}) {
  const pathname = usePathname();

  if (orientation === "horizontal") {
    return (
      <nav className="no-scrollbar flex gap-1 overflow-x-auto">
        {items.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors",
                active
                  ? "bg-primary/15 text-primary"
                  : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
              )}
            >
              <item.icon className="h-3.5 w-3.5" />
              {item.label}
              {item.href === "/admin/payments" && pendingPayments > 0 && (
                <span className="rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground">
                  {pendingPayments}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <nav className="flex flex-col gap-1 px-3">
      {items.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-primary/15 text-primary"
                : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
            )}
          >
            <item.icon className="h-4 w-4" />
            <span className="flex-1">{item.label}</span>
            {item.href === "/admin/payments" && pendingPayments > 0 && (
              <span className="rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground">
                {pendingPayments}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
