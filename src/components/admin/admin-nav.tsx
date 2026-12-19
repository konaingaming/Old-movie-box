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
  Bell,
} from "lucide-react";
import { cn } from "@/lib/utils";

const groups = [
  {
    label: "Overview",
    items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Revenue",
    items: [
      { href: "/admin/payments", label: "Payments", icon: Wallet },
      { href: "/admin/ads", label: "Advertisements", icon: Megaphone },
      { href: "/admin/referrals", label: "Referral clicks", icon: MousePointerClick },
    ],
  },
  {
    label: "People",
    items: [
      { href: "/admin/users", label: "Users & accounts", icon: Users },
      { href: "/admin/access", label: "Access passes", icon: KeyRound },
      { href: "/admin/messages", label: "Messages", icon: Mail },
    ],
  },
  {
    label: "Site",
    items: [
      { href: "/admin/announcement", label: "Announcement", icon: Bell },
      { href: "/admin/content", label: "Content", icon: FileText },
      { href: "/admin/platforms", label: "Platforms", icon: MonitorSmartphone },
    ],
  },
];

const flat = groups.flatMap((g) => g.items);

export function AdminNav({
  orientation = "vertical",
  pendingPayments = 0,
}: {
  orientation?: "vertical" | "horizontal";
  pendingPayments?: number;
}) {
  const pathname = usePathname();

  function badge(href: string) {
    if (href === "/admin/payments" && pendingPayments > 0) {
      return (
        <span className="rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground">
          {pendingPayments}
        </span>
      );
    }
    return null;
  }

  if (orientation === "horizontal") {
    return (
      <nav className="no-scrollbar flex gap-1 overflow-x-auto">
        {flat.map((item) => {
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
              {badge(item.href)}
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <nav className="flex flex-col gap-4 px-3">
      {groups.map((group) => (
        <div key={group.label}>
          <p className="mb-1 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground/70">
            {group.label}
          </p>
          <div className="flex flex-col gap-0.5">
            {group.items.map((item) => {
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
                  {badge(item.href)}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}