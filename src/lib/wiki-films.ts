/**
 * Server-side film lookup for titles we do not host. When a visitor searches
 * for a new or famous movie we cannot stream legally, we resolve the real film
 * (poster, year, synopsis) from Wikipedia and send them to the official
 * "where to watch" platforms. Nothing copyrighted is streamed from this site.
 */

export interface OnlineFilm {
  id: string;
  title: string;
  year: string;
  poster: string | null;
  description: string;
  pageUrl: string;
}

const UA = "OldMovieBox/1.0 (+https://oldmoviebox.netlify.app)"; // site UA, not a canonical URL
const TTL = 6 * 60 * 60 * 1000;
const cache = new Map<string, { at: number; films: OnlineFilm[] }>();

type SearchHit = { title: string; snippet?: string };

function cleanTitle(pageTitle: string) {
  return pageTitle
    .replace(/\s*\((?:[^)]*\bfilm\b[^)]*)\)\s*$/i, "")
    .replace(/\s*\((?:19|20)\d{2}\)\s*$/, "")
    .trim();
}

function yearOf(pageTitle: string, description: string) {
  const inTitle = pageTitle.match(/\((?:[^)]*?)((?:19|20)\d{2})[^)]*\)/);
  if (inTitle) return inTitle[1];
  const inDesc = description.match(/\b((?:19|20)\d{2})\b/);
  return inDesc ? inDesc[1] : "";
}

function looksLikeFilm(pageTitle: string) {
  if (/\b(TV series|miniseries|video game|novel|soundtrack|album)\b/i.test(pageTitle)) {
    return false;
  }
  return /\bfilm\b/i.test(pageTitle) || /\((?:19|20)\d{2}\)/.test(pageTitle);
}

async function getJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": UA, Accept: "application/json" },
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

async function summary(pageTitle: string) {
  return getJson<{
    title?: string;
    description?: string;
    extract?: string;
    content_urls?: { desktop?: { page?: string } };
    originalimage?: { source?: string };
    thumbnail?: { source?: string };
  }>(
    "https://en.wikipedia.org/api/rest_v1/page/summary/" +
      encodeURIComponent(pageTitle.replace(/ /g, "_")),
  );
}

export async function searchOnlineFilms(query: string, limit = 8): Promise<OnlineFilm[]> {
  const q = query.trim();
  if (q.length < 2) return [];

  const key = q.toLowerCase();
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return hit.films;

  const search = await getJson<{ query?: { search?: SearchHit[] } }>(
    "https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=" +
      encodeURIComponent(`${q} film`) +
      "&srnamespace=0&srlimit=12&format=json&origin=*",
  );

  const hits = (search?.query?.search ?? []).filter((h) => looksLikeFilm(h.title));
  const needles = key.split(/\s+/).filter((w) => w.length > 2);

  const ranked = hits
    .map((h) => {
      const lower = h.title.toLowerCase();
      const matches = needles.filter((n) => lower.includes(n)).length;
      return { page: h.title, score: matches * 10 + (/\bfilm\b/i.test(h.title) ? 3 : 0) };
    })
    .filter((h) => h.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  const films = (
    await Promise.all(
      ranked.map(async ({ page }) => {
        const info = await summary(page);
        if (!info) return null;
        const poster =
          (info.originalimage?.source ?? info.thumbnail?.source ?? "").split("?")[0] || null;
        const description = (info.description ?? info.extract ?? "").trim();
        const year = yearOf(page, description);
        const film: OnlineFilm = {
          id: page,
          title: cleanTitle(page),
          year,
          poster,
          description: description.length > 180 ? `${description.slice(0, 177)}…` : description,
          pageUrl:
            info.content_urls?.desktop?.page ??
            `https://en.wikipedia.org/wiki/${encodeURIComponent(page.replace(/ /g, "_"))}`,
        };
        return film;
      }),
    )
  ).filter((f): f is OnlineFilm => Boolean(f));

  const result = films.slice(0, limit);
  cache.set(key, { at: Date.now(), films: result });
  if (cache.size > 200) {
    const oldest = [...cache.entries()].sort((a, b) => a[1].at - b[1].at)[0];
    if (oldest) cache.delete(oldest[0]);
  }
  return result;
}
