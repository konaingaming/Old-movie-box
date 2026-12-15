import { TRENDING_FILMS } from "../src/lib/trending";
import { readFileSync, writeFileSync } from "node:fs";

const UA = "OldMovieBox/1.0 (https://oldmoviebox.vercel.app)";

type SearchHit = { title: string };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function fetchJson<T>(url: string, attempts = 4): Promise<T | null> {
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA } });
      if (res.status === 429 || res.status >= 500) {
        await sleep(1500 * (i + 1));
        continue;
      }
      if (!res.ok) return null;
      return (await res.json()) as T;
    } catch {
      await sleep(800 * (i + 1));
    }
  }
  return null;
}

async function searchPages(query: string): Promise<SearchHit[]> {
  const url =
    "https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=" +
    encodeURIComponent(query) +
    "&srnamespace=0&srlimit=6&format=json&origin=*";
  const data = await fetchJson<{ query?: { search?: SearchHit[] } }>(url);
  return data?.query?.search ?? [];
}

async function summaryImage(pageTitle: string): Promise<string | null> {
  const url =
    "https://en.wikipedia.org/api/rest_v1/page/summary/" +
    encodeURIComponent(pageTitle.replace(/ /g, "_"));
  const data = await fetchJson<{
    originalimage?: { source?: string };
    thumbnail?: { source?: string };
  }>(url);
  const src = data?.originalimage?.source ?? data?.thumbnail?.source ?? null;
  return src ? src.split("?")[0] : null;
}

function norm(value: string) {
  return value
    .toLowerCase()
    .replace(/\(.*?\)/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function titleScore(filmTitle: string, pageTitle: string, year: number) {
  const years = pageTitle.match(/(19|20)\d{2}/g);
  if (years && years.length && !years.includes(String(year))) {
    return -100;
  }
  const a = norm(filmTitle);
  const b = norm(pageTitle);
  if (b === a) return 100;
  if (b.startsWith(a)) return 80 - Math.min(20, b.length - a.length);
  if (a.startsWith(b)) return 60;
  const aWords = a.split(" ");
  const matched = aWords.filter((w) => b.split(" ").includes(w)).length;
  return (matched / aWords.length) * 50;
}

function imageScore(url: string) {
  const lower = url.toLowerCase();
  let score = 0;
  if (lower.includes("poster")) score += 30;
  if (lower.includes("/wikipedia/en/")) score += 20;
  if (/\.(jpe?g|png)$/.test(lower)) score += 5;
  if (lower.includes("commons")) score -= 10;
  return score;
}

async function resolve(title: string, year: number): Promise<string | null> {
  const queries = [
    `"${title}" ${year} film`,
    `${title} ${year} film`,
    `${title} film`,
    `${title}`,
  ];

  const seen = new Set<string>();
  const candidates: { page: string; score: number }[] = [];

  for (const q of queries) {
    const hits = await searchPages(q);
    for (const hit of hits) {
      if (seen.has(hit.title)) continue;
      seen.add(hit.title);
      const ts = titleScore(title, hit.title, year);
      if (ts < 45) continue;
      candidates.push({ page: hit.title, score: ts });
    }
    if (candidates.length >= 6) break;
  }

  candidates.sort((a, b) => b.score - a.score);

  let best: { url: string; score: number } | null = null;
  for (const candidate of candidates.slice(0, 4)) {
    const img = await summaryImage(candidate.page);
    if (!img) continue;
    const score = candidate.score + imageScore(img);
    if (!best || score > best.score) best = { url: img, score };
    if (imageScore(img) >= 25) break;
  }
  return best?.url ?? null;
}

async function main() {
  let existing: Record<string, string> = {};
  try {
    existing = JSON.parse(readFileSync("src/lib/trending-posters.json", "utf8"));
  } catch {
    existing = {};
  }
  const out: Record<string, string> = { ...existing };
  const queue = TRENDING_FILMS.filter((film) => !existing[film.id]);

  async function worker() {
    for (;;) {
      const film = queue.shift();
      if (!film) return;
      try {
        await sleep(250);
        const img = await resolve(film.title, film.year);
        if (img) {
          out[film.id] = img;
          console.log("ok  ", film.id, img);
        } else {
          console.log("miss", film.id);
        }
      } catch (err) {
        console.log("err ", film.id, (err as Error).message);
      }
    }
  }

  await Promise.all(Array.from({ length: 2 }, worker));

  const sorted = Object.fromEntries(
    Object.entries(out).sort(([a], [b]) => a.localeCompare(b)),
  );
  writeFileSync(
    "src/lib/trending-posters.json",
    JSON.stringify(sorted, null, 2) + "\n",
  );
  console.log(
    "total posters:",
    Object.keys(sorted).length,
    "of",
    TRENDING_FILMS.length,
  );
}

main();
