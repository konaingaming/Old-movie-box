import { and, countDistinct, desc, eq, gte, or } from "drizzle-orm";
import { db } from "./db";
import { accessGrants, filmWatches } from "./schema";
import { ensureAccountCode } from "./account-code";
import { readPassToken, resolveActiveGrant } from "./access";
import { accessPlanById } from "./plans";
import { isPremiumFilm, CLASSIC_FILMS, classicPoster } from "./classics";

export const FREE_FILM_LIMIT = 10;
export const DAILY_FREE_FILMS = 3;
export const FILMS_PER_PAGE = 24;

const UA = "OldMovieBox/1.0 (+film catalogue; public-domain and Creative Commons only)";
const SEARCH_TTL_MS = 5 * 60 * 1000;
const DETAIL_TTL_MS = 10 * 60 * 1000;

/* ------------------------------- Types --------------------------------- */

export interface FilmSummary {
  id: string;
  title: string;
  year: string | null;
  creator: string | null;
  description: string | null;
  poster: string;
  downloads: number;
}

export interface FilmDetail extends FilmSummary {
  videoUrl: string;
  durationSeconds: number | null;
  licenseUrl: string | null;
  licenseName: string;
  sourceUrl: string;
}

export interface FilmStatus {
  used: number;
  limit: number;
  remaining: number;
  unlocked: boolean;
  expired: boolean;
  planName: string | null;
  expiresAt: string | null;
  accountCode: string | null;
  dailyUsed: number;
  dailyLimit: number;
  dailyRemaining: number;
  canWatch: boolean;
  nextResetAt: string;
}

export interface FilmSearchResult {
  films: FilmSummary[];
  total: number;
  page: number;
  perPage: number;
  query: string;
}

/* --------------------------- Legal guard ------------------------------- */

/**
 * Only public-domain and Creative Commons licensed films are ever surfaced.
 * Anything without an allow-listed licence is rejected, so the catalogue can
 * never expose copyrighted studio films.
 */
export function isAllowedLicense(url: string | null | undefined): boolean {
  if (!url) return false;
  if (!/creativecommons\.org/i.test(url)) return false;
  return /(publicdomain|public_domain|\/licenses\/)/i.test(url);
}

function licenseName(url: string | null | undefined): string {
  if (!url) return "Public domain / Creative Commons";
  if (/publicdomain\/zero/i.test(url)) return "CC0 1.0 (public domain)";
  if (/publicdomain\/mark/i.test(url)) return "Public Domain Mark 1.0";
  if (/publicdomain/i.test(url)) return "Public domain";
  const match = url.match(/licenses\/([a-z-]+)\/([\d.]+)/i);
  if (match) return `CC ${match[1].toUpperCase()} ${match[2]}`;
  return "Creative Commons";
}

/* ----------------------------- Helpers --------------------------------- */

function decodeEntities(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x2F;/g, "/");
}

function stripHtml(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const text = decodeEntities(value.replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
  return text || null;
}

function firstOf(value: unknown): string | null {
  if (Array.isArray(value)) return value.length ? String(value[0]) : null;
  if (value === undefined || value === null) return null;
  return String(value);
}

function safeId(value: string): boolean {
  // No path traversal: reject "", "." / ".." and any embedded ".." sequence.
  return /^(?!\.\.?$)(?!.*\.\.)[A-Za-z0-9._-]{1,200}$/.test(value);
}

function escapeLucene(value: string): string {
  return value.replace(/[()"\\:^[\]{}~!]/g, " ").replace(/\s+/g, " ").trim();
}

type CacheEntry<T> = { value: T; expires: number };
const searchCache = new Map<string, CacheEntry<FilmSearchResult>>();
const detailCache = new Map<string, CacheEntry<FilmDetail | null>>();

function cacheGet<T>(map: Map<string, CacheEntry<T>>, key: string): T | undefined {
  const hit = map.get(key);
  if (!hit) return undefined;
  if (hit.expires < Date.now()) {
    map.delete(key);
    return undefined;
  }
  return hit.value;
}

function cacheSet<T>(map: Map<string, CacheEntry<T>>, key: string, value: T, ttl: number): void {
  map.set(key, { value, expires: Date.now() + ttl });
  if (map.size > 200) {
    const oldest = map.keys().next().value;
    if (oldest !== undefined) map.delete(oldest);
  }
}

async function fetchJson<T>(url: string, timeout = 12_000): Promise<T> {
  const res = await fetch(url, {
    headers: { "User-Agent": UA, Accept: "application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(timeout),
  });
  if (!res.ok) throw new Error(`Upstream responded ${res.status}`);
  return (await res.json()) as T;
}

/* ----------------------------- Searching ------------------------------- */

interface ArchiveDoc {
  identifier?: string;
  title?: string;
  year?: string | number;
  creator?: string | string[];
  description?: string | string[];
  licenseurl?: string;
  downloads?: number;
}

interface ArchiveSearchResponse {
  response?: {
    numFound?: number;
    docs?: ArchiveDoc[];
  };
}

/**
 * Titles that must never appear in a family-facing catalogue. The archive has
 * plenty of adult and otherwise unsuitable uploads, so every result is checked
 * before it reaches the grid.
 */
const BLOCKED_PATTERNS = [
  /\b(porn|porno|pornography|xxx|x-rated|erotic|erotica|nsfw|adult)\b/i,
  /\b(sex|sexy|sexual|nude|nudes|nudity|naked|strip|striptease|lingerie)\b/i,
  /\b(hentai|doujin|ecchi|futanari|yaoi|yuri)\b/i,
  /\b(camgirl|camgirls|onlyfans|escort|brothel|orgy|fetish|bdsm)\b/i,
  /\b(hardcore|softcore|milf|gangbang|threesome|incest)\b/i,
  /\b(bikini|topless|undress|undressed|seduction|seductive|sensual|provocative)\b/i,
  /\b(stag film|stag movie|blue film|blue movie|burlesque show)\b/i,
  /\b(playboy|playmate|penthouse|hustler|brazzers|xvideos|xhamster|pornhub)\b/i,
  /\b(18\+|adults only|over 18|mature audiences only)\b/i,
  /\b(prostitut|prostitute|prostitution|stripper|strippers|strip club)\b/i,
  /\b(sextape|sex tape|sexploitation|nudist|nudism|naturist)\b/i,
  /\b(nudie|nudie-cutie|girlie|skin flick|peep show|cheesecake film)\b/i,
  /\b(love goddess|sinful|debauchery|orgies|swingers)\b/i,
];

/** Known unsuitable archive identifiers that slip past text matching. */
const BLOCKED_IDS = new Set([
  "RevengeOfTheVirgins",
  "BeautyOnTheBeach1950",
  "beauty-on-the-beach-1950",
]);

function looksBlocked(text: string): boolean {
  if (!text) return false;
  return BLOCKED_PATTERNS.some((pattern) => pattern.test(text));
}

function toSummary(doc: ArchiveDoc): FilmSummary | null {
  if (!doc.identifier || !safeId(doc.identifier)) return null;
  if (BLOCKED_IDS.has(doc.identifier)) return null;
  if (!isAllowedLicense(doc.licenseurl)) return null;
  const title = stripHtml(doc.title);
  if (!title || /^test file/i.test(title)) return null;
  const creator = firstOf(doc.creator) ?? "";
  if (
    looksBlocked(title) ||
    looksBlocked(stripHtml(doc.description) ?? "") ||
    looksBlocked(creator)
  ) {
    return null;
  }
  return {
    id: doc.identifier,
    title,
    year: doc.year ? String(doc.year) : null,
    creator: firstOf(doc.creator),
    description: stripHtml(doc.description),
    poster: `https://archive.org/services/img/${encodeURIComponent(doc.identifier)}`,
    downloads: Number(doc.downloads ?? 0) || 0,
  };
}

export async function searchFilms(rawQuery: string, rawPage = 1): Promise<FilmSearchResult> {
  const query = escapeLucene((rawQuery ?? "").slice(0, 120)).replace(/"/g, "");
  const page = Number.isFinite(rawPage) ? Math.min(Math.max(1, Math.floor(rawPage)), 40) : 1;
  const cacheKey = `${query}|${page}`;
  const cached = cacheGet(searchCache, cacheKey);
  if (cached) return cached;

  const curated = page === 1 ? matchCurated(query) : [];

  // Strict first, then progressively looser so a normal title search still
  // finds something instead of showing an empty page.
  const queries = buildQueries(query);

  for (const archiveQuery of queries) {
    const params = new URLSearchParams();
    params.set("q", archiveQuery);
    for (const field of ["identifier", "title", "year", "creator", "description", "licenseurl", "downloads"]) {
      params.append("fl[]", field);
    }
    params.set("rows", String(FILMS_PER_PAGE));
    params.set("page", String(page));
    params.set("output", "json");
    params.append("sort[]", "downloads desc");

    try {
      const data = await fetchJson<ArchiveSearchResponse>(
        `https://archive.org/advancedsearch.php?${params.toString()}`,
        15_000,
      );
      const docs = data.response?.docs ?? [];
      const films = docs
        .map(toSummary)
        .filter((film): film is FilmSummary => film !== null);

      const seen = new Set(curated.map((film) => film.id));
      const merged = [...curated, ...films.filter((film) => !seen.has(film.id))].slice(0, FILMS_PER_PAGE);

      if (!merged.length && query) continue;

      const result: FilmSearchResult = {
        films: merged,
        total: Number(data.response?.numFound ?? merged.length) + curated.length,
        page,
        perPage: FILMS_PER_PAGE,
        query,
      };
      cacheSet(searchCache, cacheKey, result, SEARCH_TTL_MS);
      return result;
    } catch {
      continue;
    }
  }

  return { films: curated, total: curated.length, page, perPage: FILMS_PER_PAGE, query };
}

/**
 * Search order: phrase match, then all-words match, then the same without the
 * licence clause (still stripped of anything non-free by toSummary).
 */
function buildQueries(query: string): string[] {
  const base = [
    "mediatype:movies",
    "collection:feature_films",
    "licenseurl:(*creativecommons* OR *publicdomain*)",
  ];
  if (!query) return [base.join(" AND ")];

  const words = query
    .split(/[^a-zA-Z0-9\u0600-\u06FF]+/)
    .filter((word) => word.length > 1);

  const queries = [
    [...base, `(title:("${query}") OR creator:("${query}") OR subject:("${query}"))`].join(" AND "),
    [...base, `(title:(${query}) OR creator:(${query}) OR subject:(${query}))`].join(" AND "),
  ];

  if (words.length > 1) {
    const all = words.map((word) => `(title:${word} OR creator:${word} OR subject:${word})`).join(" AND ");
    queries.push([...base, `(${all})`].join(" AND "));
    const any = words.map((word) => `(title:${word} OR creator:${word})`).join(" OR ");
    queries.push([...base, `(${any})`].join(" AND "));
  }

  return queries;
}

/** Hand-picked classics that match the search text locally. */
function matchCurated(query: string): FilmSummary[] {
  if (!query) return [];
  const needle = query.toLowerCase();
  return CLASSIC_FILMS.filter((film) => {
    const haystack = `${film.title} ${film.director} ${film.genre} ${film.blurb} ${film.year}`.toLowerCase();
    return haystack.includes(needle);
  })
    .slice(0, 8)
    .map((film) => ({
      id: film.id,
      title: film.title,
      year: film.year,
      creator: film.director,
      description: film.blurb,
      poster: classicPoster(film.id),
      downloads: 0,
    }));
}

/* ------------------------------ Detail -------------------------------- */

interface ArchiveFile {
  name?: string;
  format?: string;
  size?: string;
  height?: string;
  length?: string;
}

interface ArchiveMeta {
  metadata?: {
    title?: string | string[];
    creator?: string | string[];
    description?: string | string[];
    year?: string | number;
    licenseurl?: string;
    downloads?: string | number;
  };
  files?: ArchiveFile[];
}

const VIDEO_EXT = /\.(mp4|ogv|ogg|webm|m4v|mov)$/i;

function pickVideo(files: ArchiveFile[]): ArchiveFile | null {
  const videos = files.filter((file) => file.name && VIDEO_EXT.test(file.name));
  if (videos.length === 0) return null;
  const mp4 = videos.filter((file) => /\.mp4$/i.test(file.name!));
  const pool = mp4.length > 0 ? mp4 : videos;
  return pool.sort((a, b) => {
    const sa = Number(a.size ?? "0") || 0;
    const sb = Number(b.size ?? "0") || 0;
    return sb - sa;
  })[0];
}

export async function getFilm(id: string): Promise<FilmDetail | null> {
  if (!safeId(id)) return null;
  if (BLOCKED_IDS.has(id)) return null;
  const cached = cacheGet(detailCache, id);
  if (cached !== undefined) return cached;

  try {
    const meta = await fetchJson<ArchiveMeta>(
      `https://archive.org/metadata/${encodeURIComponent(id)}`,
      15_000,
    );
    const md = meta.metadata ?? {};
    if (!isAllowedLicense(md.licenseurl)) {
      cacheSet(detailCache, id, null, DETAIL_TTL_MS);
      return null;
    }
    // Block adult/unsuitable uploads at the detail level too, so a guessed or
    // shared identifier cannot bypass the search-grid filter.
    if (
      looksBlocked(String(md.title ?? "")) ||
      looksBlocked(String(md.description ?? "")) ||
      looksBlocked(String(md.creator ?? ""))
    ) {
      cacheSet(detailCache, id, null, DETAIL_TTL_MS);
      return null;
    }

    const video = pickVideo(meta.files ?? []);
    if (!video?.name) {
      cacheSet(detailCache, id, null, DETAIL_TTL_MS);
      return null;
    }

    const title = stripHtml(firstOf(md.title)) ?? id;
    if (/^test file/i.test(title)) {
      cacheSet(detailCache, id, null, DETAIL_TTL_MS);
      return null;
    }

    const duration = Number(video.length ?? "0");
    const detail: FilmDetail = {
      id,
      title,
      year: md.year ? String(md.year) : null,
      creator: firstOf(md.creator),
      description: stripHtml(firstOf(md.description)),
      poster: `https://archive.org/services/img/${encodeURIComponent(id)}`,
      downloads: Number(md.downloads ?? 0) || 0,
      videoUrl: `https://archive.org/download/${encodeURIComponent(id)}/${encodeURIComponent(video.name)}`,
      durationSeconds: Number.isFinite(duration) && duration > 0 ? Math.round(duration) : null,
      licenseUrl: md.licenseurl ?? null,
      licenseName: licenseName(md.licenseurl),
      sourceUrl: `https://archive.org/details/${encodeURIComponent(id)}`,
    };
    cacheSet(detailCache, id, detail, DETAIL_TTL_MS);
    return detail;
  } catch {
    cacheSet(detailCache, id, null, DETAIL_TTL_MS);
    return null;
  }
}

/* --------------------------- Watch status ----------------------------- */

function identityCondition(visitorHash: string, userId: string | null) {
  if (userId) {
    return or(eq(filmWatches.visitorHash, visitorHash), eq(filmWatches.userId, userId));
  }
  return eq(filmWatches.visitorHash, visitorHash);
}

export async function countFilmWatches(visitorHash: string, userId: string | null): Promise<number> {
  try {
    const [row] = await db
      .select({ total: countDistinct(filmWatches.filmId) })
      .from(filmWatches)
      .where(identityCondition(visitorHash, userId));
    return Number(row?.total ?? 0);
  } catch {
    return 0;
  }
}

function startOfTodayUtc(now = new Date()): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

export async function countFilmWatchesToday(
  visitorHash: string,
  userId: string | null,
  now = new Date(),
): Promise<number> {
  try {
    const [row] = await db
      .select({ total: countDistinct(filmWatches.filmId) })
      .from(filmWatches)
      .where(and(identityCondition(visitorHash, userId), gte(filmWatches.createdAt, startOfTodayUtc(now))));
    return Number(row?.total ?? 0);
  } catch {
    return 0;
  }
}

export async function isFilmWatched(
  filmId: string,
  visitorHash: string,
  userId: string | null,
): Promise<boolean> {
  try {
    const condition = userId
      ? or(
          and(eq(filmWatches.visitorHash, visitorHash), eq(filmWatches.filmId, filmId)),
          and(eq(filmWatches.userId, userId), eq(filmWatches.filmId, filmId)),
        )
      : and(eq(filmWatches.visitorHash, visitorHash), eq(filmWatches.filmId, filmId));
    const [row] = await db
      .select({ id: filmWatches.id })
      .from(filmWatches)
      .where(condition)
      .limit(1);
    return Boolean(row);
  } catch {
    return false;
  }
}

async function getLatestGrant(visitorHash: string, userId: string | null) {
  try {
    const condition = userId
      ? or(eq(accessGrants.userId, userId), eq(accessGrants.visitorHash, visitorHash))
      : eq(accessGrants.visitorHash, visitorHash);
    const [row] = await db
      .select()
      .from(accessGrants)
      .where(condition)
      .orderBy(desc(accessGrants.createdAt))
      .limit(1);
    return row ?? null;
  } catch {
    return null;
  }
}

export async function getFilmStatus(
  visitorHash: string,
  token?: string | null,
  userId?: string | null,
): Promise<FilmStatus> {
  const now = new Date();
  const [grant, used, dailyUsed, accountCode, latest] = await Promise.all([
    resolveActiveGrant(visitorHash, token, userId),
    countFilmWatches(visitorHash, userId ?? null),
    countFilmWatchesToday(visitorHash, userId ?? null, now),
    userId ? ensureAccountCode(userId) : Promise.resolve(null),
    getLatestGrant(visitorHash, userId ?? null),
  ]);

  const expired =
    !grant &&
    latest?.expiresAt instanceof Date &&
    latest.expiresAt.getTime() <= Date.now();
  const plan = latest ? accessPlanById(latest.planId) : undefined;

  const unlocked = Boolean(grant);
  const withinFirstFree = used < FREE_FILM_LIMIT;
  const withinDailyFree = dailyUsed < DAILY_FREE_FILMS;
  const canWatch = unlocked || withinFirstFree || withinDailyFree;
  const nextReset = new Date(startOfTodayUtc(now).getTime() + 24 * 60 * 60 * 1000);

  return {
    used,
    limit: FREE_FILM_LIMIT,
    remaining: Math.max(0, FREE_FILM_LIMIT - used),
    unlocked,
    expired,
    planName: grant
      ? accessPlanById(grant.planId)?.name.en ?? grant.planId
      : plan?.name.en ?? null,
    expiresAt: grant?.expiresAt ? grant.expiresAt.toISOString() : null,
    accountCode,
    dailyUsed,
    dailyLimit: DAILY_FREE_FILMS,
    dailyRemaining: Math.max(0, DAILY_FREE_FILMS - dailyUsed),
    canWatch,
    nextResetAt: nextReset.toISOString(),
  };
}

export async function getFilmStatusFromCookies(
  visitorHash: string,
  userId: string | null,
): Promise<FilmStatus> {
  const token = await readPassToken();
  return getFilmStatus(visitorHash, token, userId);
}

export type WatchResult =
  | { ok: true; alreadyWatched: boolean; status: FilmStatus }
  | { ok: false; error: "limit" | "failed"; status: FilmStatus };

/**
 * Records a film watch for this device/account. A film is only counted once
 * per identity, so re-opening the same film never burns another free view.
 * A valid pass bypasses the free limit entirely.
 */
export async function recordFilmWatch(
  filmId: string,
  filmTitle: string | null,
  visitorHash: string,
  userId: string | null,
): Promise<WatchResult> {
  const token = await readPassToken();
  const grant = await resolveActiveGrant(visitorHash, token, userId);
  const alreadyWatched = await isFilmWatched(filmId, visitorHash, userId);

  if (!alreadyWatched && !grant) {
    // Premium-collection films always require an active pass.
    if (isPremiumFilm(filmId)) {
      return { ok: false, error: "limit", status: await getFilmStatus(visitorHash, token, userId) };
    }
    const [used, dailyUsed] = await Promise.all([
      countFilmWatches(visitorHash, userId),
      countFilmWatchesToday(visitorHash, userId),
    ]);
    // Basic watching stays free: after the first 10 films, each day refills
    // a small free allowance. Only premium gives truly unlimited access.
    if (used >= FREE_FILM_LIMIT && dailyUsed >= DAILY_FREE_FILMS) {
      return { ok: false, error: "limit", status: await getFilmStatus(visitorHash, token, userId) };
    }
  }

  if (!alreadyWatched) {
    try {
      await db
        .insert(filmWatches)
        .values({
          visitorHash,
          userId,
          filmId,
          filmTitle: filmTitle ? filmTitle.slice(0, 200) : null,
        })
        .onConflictDoNothing();
    } catch {
      return { ok: false, error: "failed", status: await getFilmStatus(visitorHash, token, userId) };
    }
  }

  return {
    ok: true,
    alreadyWatched,
    status: await getFilmStatus(visitorHash, token, userId),
  };
}
