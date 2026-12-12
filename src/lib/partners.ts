/**
 * Outbound partner links.
 *
 * Every "where to watch / trailer / tickets" click is tagged so streaming
 * platforms can see the referral came from us. When we join a platform's
 * affiliate programme, its tracking query is added automatically from env —
 * no code change needed.
 *
 * Set any of these in the environment (query string form, e.g. "aff_id=123&subid=omb"):
 *   NEXT_PUBLIC_AFFILIATE_JUSTWATCH
 *   NEXT_PUBLIC_AFFILIATE_BOOKMYSHOW
 *   NEXT_PUBLIC_AFFILIATE_YOUTUBE
 *   NEXT_PUBLIC_AFFILIATE_AMAZON
 * These are public (they appear in the link), so NEXT_PUBLIC_ is correct.
 */

const UTM_SOURCE = "oldmoviebox";

function applyQuery(url: URL, rawQuery: string | undefined) {
  if (!rawQuery) return;
  for (const pair of rawQuery.split("&")) {
    const eq = pair.indexOf("=");
    const key = (eq === -1 ? pair : pair.slice(0, eq)).trim();
    if (!key) continue;
    const value = eq === -1 ? "" : pair.slice(eq + 1);
    url.searchParams.set(key, value);
  }
}

/**
 * Build an outbound URL with UTM attribution plus an optional affiliate query.
 */
export function partnerUrl(
  base: string,
  options: {
    campaign: string;
    channel: string;
    affiliate?: string;
  },
): string {
  const url = new URL(base);
  url.searchParams.set("utm_source", UTM_SOURCE);
  url.searchParams.set("utm_medium", "referral");
  url.searchParams.set("utm_campaign", options.campaign);
  url.searchParams.set("utm_content", options.channel);
  applyQuery(url, options.affiliate);
  return url.toString();
}

export const AFFILIATE = {
  justwatch: process.env.NEXT_PUBLIC_AFFILIATE_JUSTWATCH,
  bookmyshow: process.env.NEXT_PUBLIC_AFFILIATE_BOOKMYSHOW,
  youtube: process.env.NEXT_PUBLIC_AFFILIATE_YOUTUBE,
  amazon: process.env.NEXT_PUBLIC_AFFILIATE_AMAZON,
};

/** Providers the /go redirect accepts. Keep in sync with src/app/go/route.ts. */
export type OutboundProvider =
  | "justwatch"
  | "prime"
  | "hotstar"
  | "netflix"
  | "apple"
  | "youtube"
  | "bookmyshow"
  | "zee5"
  | "sonyliv";

/**
 * Internal link that records the click and applies our referral/affiliate
 * parameters before sending the visitor to the platform.
 */
export function goUrl(provider: OutboundProvider, title: string, source: string): string {
  const params = new URLSearchParams({ to: provider });
  if (title) params.set("q", title);
  if (source) params.set("src", source);
  return `/go?${params.toString()}`;
}
