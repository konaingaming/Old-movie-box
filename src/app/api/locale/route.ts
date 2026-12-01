import { NextResponse } from "next/server";
import { LOCALE_COOKIE, type Locale } from "@/lib/i18n";

export async function POST(request: Request) {
  let locale: Locale = "en";
  try {
    const body = (await request.json()) as { locale?: unknown };
    if (body.locale === "ur" || body.locale === "en") locale = body.locale;
  } catch {
    // default
  }
  const response = NextResponse.json({ locale });
  response.cookies.set(LOCALE_COOKIE, locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  return response;
}
