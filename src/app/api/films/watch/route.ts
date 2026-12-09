import { NextResponse } from "next/server";
import { clientKey, currentVisitorHash, rateLimit } from "@/lib/analytics";
import { getCurrentUserId } from "@/lib/session";
import { recordFilmWatch } from "@/lib/films";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FILM_ID = /^[A-Za-z0-9._-]{1,200}$/;

export async function POST(request: Request) {
  const key = await clientKey("film-watch");
  if (!rateLimit(key, 80, 60_000)) {
    return NextResponse.json({ ok: false, error: "rate" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }

  const data = body as { filmId?: unknown; filmTitle?: unknown };
  const filmId = typeof data.filmId === "string" ? data.filmId : "";
  if (!FILM_ID.test(filmId)) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  const filmTitle =
    typeof data.filmTitle === "string" ? data.filmTitle.slice(0, 200) : null;

  const visitorHash = await currentVisitorHash();
  const userId = await getCurrentUserId();
  const result = await recordFilmWatch(filmId, filmTitle, visitorHash, userId);

  const status = result.ok ? 200 : result.error === "limit" ? 402 : 500;
  return NextResponse.json(result, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}
