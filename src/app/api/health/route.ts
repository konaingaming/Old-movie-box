import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { getActiveAds, getPlatformRows, getSiteContent } from "@/lib/ads";
import { notificationChannels } from "@/lib/notify";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Public health/diagnostics endpoint. It reports only booleans and error
 * messages, never secret values, so it is safe to expose.
 */
export async function GET() {
  const checks: Record<string, unknown> = {
    env: {
      DATABASE_URL: Boolean(process.env.DATABASE_URL),
      BETTER_AUTH_SECRET: Boolean(process.env.BETTER_AUTH_SECRET),
      BETTER_AUTH_URL: Boolean(process.env.BETTER_AUTH_URL),
      NEXT_PUBLIC_SITE_URL: Boolean(process.env.NEXT_PUBLIC_SITE_URL),
      NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION: Boolean(
        process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
      ),
    },
    alerts: notificationChannels(),
  };

  const timed = async (name: string, run: () => Promise<unknown>) => {
    const started = Date.now();
    try {
      const value = await run();
      checks[name] = { ok: true, ms: Date.now() - started, size: Array.isArray(value) ? value.length : undefined };
    } catch (error) {
      checks[name] = {
        ok: false,
        ms: Date.now() - started,
        error: error instanceof Error ? error.message : String(error),
      };
    }
  };

  await timed("dbSelect1", () => db.execute(sql`select 1`));
  await timed("platforms", () => getPlatformRows());
  await timed("siteContent", () => getSiteContent());
  await timed("ads", () => getActiveAds("homepage_banner"));

  const allOk = Object.values(checks).every(
    (value) => typeof value !== "object" || value === null || (value as { ok?: boolean }).ok !== false,
  );

  return NextResponse.json({ ok: allOk, checks }, { headers: { "Cache-Control": "no-store" } });
}
