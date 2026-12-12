import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { outboundClicks } from "@/lib/schema";
import { currentVisitorHash } from "@/lib/analytics";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Central outbound redirect. Every "watch / trailer / tickets" link on the site
 * points here so clicks are recorded and each platform gets our referral (and,
 * once a programme is connected, our affiliate) parameters.
 */
const PROVIDERS = {
  justwatch: (q: string) =>
    `https://www.justwatch.com/in/search?q=${encodeURIComponent(q)}`,
  prime: (q: string) =>
    `https://www.primevideo.com/search/ref=atv_nb_sr?phrase=${encodeURIComponent(q)}`,
  hotstar: (q: string) =>
    `https://www.hotstar.com/in/search?q=${encodeURIComponent(q)}`,
  netflix: (q: string) =>
    `https://www.netflix.com/search?q=${encodeURIComponent(q)}`,
  apple: (q: string) => `https://tv.apple.com/search?term=${encodeURIComponent(q)}`,
  youtube: (q: string) =>
    `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`,
  bookmyshow: (q: string) =>
    `https://in.bookmyshow.com/search?q=${encodeURIComponent(q)}`,
  zee5: (q: string) => `https://www.zee5.com/search?q=${encodeURIComponent(q)}`,
  sonyliv: (q: string) =>
    `https://www.sonyliv.com/search?searchTerm=${encodeURIComponent(q)}`,
} as const;

type Provider = keyof typeof PROVIDERS;

const AFFILIATE_ENV: Partial<Record<Provider, string | undefined>> = {
  justwatch: process.env.NEXT_PUBLIC_AFFILIATE_JUSTWATCH,
  prime: process.env.NEXT_PUBLIC_AFFILIATE_AMAZON,
  hotstar: process.env.NEXT_PUBLIC_AFFILIATE_HOTSTAR,
  apple: process.env.NEXT_PUBLIC_AFFILIATE_APPLE,
  youtube: process.env.NEXT_PUBLIC_AFFILIATE_YOUTUBE,
  bookmyshow: process.env.NEXT_PUBLIC_AFFILIATE_BOOKMYSHOW,
  zee5: process.env.NEXT_PUBLIC_AFFILIATE_ZEE5,
};

function isProvider(value: string): value is Provider {
  return Object.prototype.hasOwnProperty.call(PROVIDERS, value);
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const provider = (url.searchParams.get("to") ?? "").toLowerCase();
  const title = (url.searchParams.get("q") ?? "").slice(0, 120).trim();
  const source = (url.searchParams.get("src") ?? "").slice(0, 40);

  if (!isProvider(provider)) {
    return NextResponse.redirect(new URL("/films", url.origin), 302);
  }

  const base = PROVIDERS[provider](title || "movies");

  let destination: URL;
  try {
    destination = new URL(base);
  } catch {
    return NextResponse.redirect(new URL("/films", url.origin), 302);
  }

  destination.searchParams.set("utm_source", "oldmoviebox");
  destination.searchParams.set("utm_medium", "referral");
  destination.searchParams.set("utm_campaign", source || "outbound");

  const affiliate = AFFILIATE_ENV[provider];
  if (affiliate) {
    for (const pair of affiliate.split("&")) {
      const eq = pair.indexOf("=");
      const key = (eq === -1 ? pair : pair.slice(0, eq)).trim();
      if (!key) continue;
      destination.searchParams.set(key, eq === -1 ? "" : pair.slice(eq + 1));
    }
  }

  // Logging must never block the redirect.
  try {
    const visitorHash = await currentVisitorHash();
    await db.insert(outboundClicks).values({
      provider,
      title,
      source: source || "outbound",
      destination: destination.toString(),
      visitorHash,
    });
  } catch {
    // ignore analytics failures
  }

  return NextResponse.redirect(destination.toString(), 302);
}
