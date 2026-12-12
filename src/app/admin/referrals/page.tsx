import { count, desc, gte, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { outboundClicks } from "@/lib/schema";

export const dynamic = "force-dynamic";

const PROVIDER_LABEL: Record<string, string> = {
  justwatch: "JustWatch",
  prime: "Prime Video",
  hotstar: "Disney+ Hotstar",
  netflix: "Netflix",
  apple: "Apple TV",
  youtube: "YouTube",
  bookmyshow: "BookMyShow",
  zee5: "ZEE5",
  sonyliv: "SonyLIV",
};

export default async function AdminReferralsPage() {
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [byProvider, byDay, recent, totalRow] = await Promise.all([
    db
      .select({ provider: outboundClicks.provider, clicks: count() })
      .from(outboundClicks)
      .where(gte(outboundClicks.createdAt, since))
      .groupBy(outboundClicks.provider)
      .orderBy(desc(count())),
    db
      .select({
        day: sql<string>`to_char(${outboundClicks.createdAt}, 'YYYY-MM-DD')`,
        clicks: count(),
      })
      .from(outboundClicks)
      .where(gte(outboundClicks.createdAt, since))
      .groupBy(sql`to_char(${outboundClicks.createdAt}, 'YYYY-MM-DD')`)
      .orderBy(desc(sql`to_char(${outboundClicks.createdAt}, 'YYYY-MM-DD')`))
      .limit(14),
    db.select().from(outboundClicks).orderBy(desc(outboundClicks.id)).limit(40),
    db.select({ clicks: count() }).from(outboundClicks),
  ]);

  const total = Number(totalRow[0]?.clicks ?? 0);
  const monthTotal = byProvider.reduce((sum, row) => sum + Number(row.clicks), 0);
  const topProvider = byProvider[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Referral clicks</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Every click that sends a visitor to an official platform (watch, trailer, tickets). This is
          the traffic we bill affiliate and promotion partners for.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Total clicks (all time)" value={total.toLocaleString("en-US")} />
        <Stat label="Clicks (last 30 days)" value={monthTotal.toLocaleString("en-US")} />
        <Stat
          label="Top platform"
          value={topProvider ? PROVIDER_LABEL[topProvider.provider] ?? topProvider.provider : "—"}
          hint={topProvider ? `${Number(topProvider.clicks).toLocaleString("en-US")} clicks` : undefined}
        />
      </div>

      <section className="rounded-2xl border border-border/70 bg-card/40">
        <h2 className="border-b border-border/60 px-4 py-3 text-sm font-bold">By platform (30 days)</h2>
        {byProvider.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground">No clicks recorded yet.</p>
        ) : (
          <ul className="divide-y divide-border/60">
            {byProvider.map((row) => {
              const pct = monthTotal ? Math.round((Number(row.clicks) / monthTotal) * 100) : 0;
              return (
                <li key={row.provider} className="flex items-center gap-3 px-4 py-3">
                  <span className="w-36 shrink-0 truncate text-sm font-semibold">
                    {PROVIDER_LABEL[row.provider] ?? row.provider}
                  </span>
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                    <span className="block h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                  </span>
                  <span className="w-20 shrink-0 text-end text-xs text-muted-foreground">
                    {Number(row.clicks).toLocaleString("en-US")} · {pct}%
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-border/70 bg-card/40">
          <h2 className="border-b border-border/60 px-4 py-3 text-sm font-bold">Daily (last 14 days)</h2>
          <ul className="divide-y divide-border/60">
            {byDay.length === 0 && (
              <li className="px-4 py-6 text-center text-sm text-muted-foreground">No data.</li>
            )}
            {byDay.map((row) => (
              <li key={row.day} className="flex items-center justify-between px-4 py-2.5 text-sm">
                <span className="text-muted-foreground">{row.day}</span>
                <span className="font-semibold">{Number(row.clicks).toLocaleString("en-US")}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-border/70 bg-card/40">
          <h2 className="border-b border-border/60 px-4 py-3 text-sm font-bold">Latest clicks</h2>
          <ul className="divide-y divide-border/60">
            {recent.length === 0 && (
              <li className="px-4 py-6 text-center text-sm text-muted-foreground">No clicks yet.</li>
            )}
            {recent.map((row) => (
              <li key={row.id} className="px-4 py-2.5">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="truncate font-semibold">{row.title || "(no title)"}</span>
                  <span className="shrink-0 text-[11px] text-muted-foreground">
                    {PROVIDER_LABEL[row.provider] ?? row.provider}
                  </span>
                </div>
                <p className="truncate text-[11px] text-muted-foreground">
                  {row.source} · {new Date(row.createdAt).toLocaleString("en-US")}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-border/70 bg-card/40 p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-extrabold tracking-tight">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
