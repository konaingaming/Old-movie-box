/**
 * Canonical public site URL. Set NEXT_PUBLIC_SITE_URL (or BETTER_AUTH_URL) to
 * the exact domain you add in Google Search Console, e.g.
 *   https://oldmoviebox.example
 * A wrong value makes canonical URLs, sitemap and verification point at the
 * wrong host, so keep it in sync with the live domain.
 */
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  process.env.BETTER_AUTH_URL ??
  process.env.URL ??
  "https://ultradownload.pro";

/** Google Search Console HTML-tag verification code (content value only). */
const DEFAULT_GOOGLE_VERIFICATION = "B4BFcL4k9EzCrZjihRROq6-tof1Pzkji6cNVPfz3-c0";

export const googleSiteVerification =
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ??
  process.env.GOOGLE_SITE_VERIFICATION ??
  DEFAULT_GOOGLE_VERIFICATION;

/**
 * Google Analytics 4 measurement ID (e.g. G-XXXXXXXXXX). When set, the gtag.js
 * snippet is injected into <head>, which also enables Search Console's
 * "Google Analytics" ownership-verification method.
 */
export const gaMeasurementId = process.env.NEXT_PUBLIC_GA_ID?.trim() || undefined;

/**
 * Google Tag Manager container ID (e.g. GTM-XXXXXXX). When set, the GTM snippet
 * is injected into <head>, enabling Search Console's "Google Tag Manager"
 * verification method and letting you add tags without code changes.
 */
export const gtmContainerId = process.env.NEXT_PUBLIC_GTM_ID?.trim() || undefined;