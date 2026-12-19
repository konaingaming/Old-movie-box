import Link from "next/link";
import {
  ArrowUpRight,
  Bell,
  Download,
  Eye,
  FileText,
  Link2,
  Mail as MailIcon,
  Megaphone,
  MousePointerClick,
  Users,
} from "lucide-react";
import { getDashboardStats } from "@/lib/stats";
import { getAdminUser } from "@/lib/session";
import { PlatformBadge } from "@/components/platform-icon";

export default async function AdminDashboardPage() {
  const admin = await getAdminUser();
  const stats = await getDashboardStats();

  const cards = [
    { label: "Total visitors", value: stats.visitors, hint: `${stats.pageviews} page views`, icon: Users },
    { label: "Total downloads", value: stats.downloads, hint: "Authorized files served", icon: Download },
    { label: "Link submissions", value: stats.submissions, hint: "Analyzed links", icon: Link2 },
    { label: "Ad impressions", value: stats.impressions, hint: "All placements", icon: Eye },
    { label: "Ad clicks", value: stats.clicks, hint: `${stats.ctr}% click-through`, icon: MousePointerClick },
  ];

  const maxDaily = Math.max(
    1,
    ...stats.daily.map((d) => Math.max(d.downloads, d.submissions)),
  );
  const maxPlatform = Math.max(
    1,
    ...stats.platforms.map((p) => p.submissions + p.downloads),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Welcome back, {admin?.name.split(" ")[0] ?? "operator"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            A live view of traffic, downloads and your advertising system.
          </p>
        </div>
        <Link
          href="/admin/ads"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-sm font-semibold text-primary-foreground"
        >
          <Megaphone className="h-4 w-4" /> Manage ads
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {[
          { href: "/admin/announcement", label: "Post a release", hint: "Banner + countdown", icon: Bell },
          { href: "/admin/payments", label: "Review payments", hint: "Approve passes", icon: Users },
          { href: "/admin/content", label: "Edit homepage", hint: "Hero & footer text", icon: FileText },
          { href: "/admin/messages", label: "Inbox", hint: "Visitor messages", icon: MailIcon },
        ].map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="group flex flex-col gap-1 rounded-2xl border border-border/70 bg-card/60 p-3.5 transition-colors hover:border-primary/40"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <action.icon className="h-4 w-4" />
            </span>
            <span className="mt-1 text-sm font-bold leading-tight">{action.label}</span>
            <span className="text-[11px] text-muted-foreground">{action.hint}</span>
          </Link>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((card) => (
          <div key={card.label} className="rounded-2xl border border-border/70 bg-card/60 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                {card.label}
              </p>
              <card.icon className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-3 text-2xl font-extrabold tabular-nums">{card.value.toLocaleString()}</p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">{card.hint}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="rounded-2xl border border-border/70 bg-card/60 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold">Last 14 days</h2>
              <p className="text-xs text-muted-foreground">Downloads vs link submissions</p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-sm bg-primary" /> Downloads
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-sm bg-sky-500" /> Submissions
              </span>
            </div>
          </div>
          <div className="mt-5 overflow-x-auto">
            <div className="flex min-w-[520px] items-end gap-1.5">
              {stats.daily.map((day) => (
                <div key={day.day} className="flex flex-1 flex-col items-center gap-1.5">
                  <div className="flex h-36 w-full items-end justify-center gap-1">
                    <div
                      className="w-1/3 rounded-t bg-primary/80"
                      style={{ height: `${Math.max(2, (day.downloads / maxDaily) * 100)}%` }}
                      title={`${day.downloads} downloads`}
                    />
                    <div
                      className="w-1/3 rounded-t bg-sky-500/70"
                      style={{ height: `${Math.max(2, (day.submissions / maxDaily) * 100)}%` }}
                      title={`${day.submissions} submissions`}
                    />
                  </div>
                  <span className="text-[9px] text-muted-foreground">{day.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-border/70 bg-card/60 p-4 sm:p-5">
          <h2 className="text-sm font-bold">Most popular platforms</h2>
          <p className="text-xs text-muted-foreground">Submissions and downloads combined</p>
          <div className="mt-4 space-y-3">
            {stats.platforms.map((platform) => {
              const total = platform.submissions + platform.downloads;
              return (
                <div key={platform.slug} className="flex items-center gap-2.5">
                  <PlatformBadge slug={platform.slug} color={platform.color} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="truncate font-medium">{platform.name}</span>
                      <span className="tabular-nums text-muted-foreground">{total}</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(2, (total / maxPlatform) * 100)}%`,
                          backgroundColor: platform.color,
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-border/70 bg-card/60 p-4 sm:p-5">
          <h2 className="text-sm font-bold">Monthly statistics</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                  <th className="pb-2 font-semibold">Month</th>
                  <th className="pb-2 text-end font-semibold">Downloads</th>
                  <th className="pb-2 text-end font-semibold">Submissions</th>
                </tr>
              </thead>
              <tbody>
                {stats.monthly.map((month) => (
                  <tr key={month.month} className="border-t border-border/50">
                    <td className="py-2">{month.label}</td>
                    <td className="py-2 text-end tabular-nums">{month.downloads}</td>
                    <td className="py-2 text-end tabular-nums">{month.submissions}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-border/70 bg-card/60 p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Recent submissions</h2>
            <Link href="/admin/ads" className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
              Ads <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
          {stats.recent.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No link submissions yet. They appear here as visitors use the tool.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-border/50">
              {stats.recent.map((item) => (
                <li key={item.id} className="flex items-center gap-2.5 py-2.5">
                  <PlatformBadge slug={item.platformSlug} color="#39ff14" size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium">{item.url}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {new Date(item.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full border border-border/70 px-2 py-0.5 text-[10px] capitalize text-muted-foreground">
                    {item.outcome}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
