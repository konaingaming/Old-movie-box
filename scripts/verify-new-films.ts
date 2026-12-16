import { readFileSync, writeFileSync } from "node:fs";

const UA = "OldMovieBox/1.0 (https://oldmoviebox.vercel.app)";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type SearchHit = { title: string; snippet?: string };

async function fetchJson<T>(url: string, attempts = 4): Promise<T | null> {
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA } });
      if (res.status === 429 || res.status >= 500) { await sleep(1200 * (i + 1)); continue; }
      if (!res.ok) return null;
      return (await res.json()) as T;
    } catch { await sleep(700 * (i + 1)); }
  }
  return null;
}
async function search(q: string): Promise<SearchHit[]> {
  const url = "https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=" +
    encodeURIComponent(q) + "&srnamespace=0&srlimit=6&format=json&origin=*";
  const d = await fetchJson<{ query?: { search?: SearchHit[] } }>(url);
  return d?.query?.search ?? [];
}
const norm = (v: string) => v.toLowerCase().replace(/\(.*?\)/g, " ").replace(/[^a-z0-9]+/g, " ").trim();

async function verify(title: string, year: number): Promise<boolean> {
  const hits = await search(`${title} ${year} film`);
  for (const h of hits) {
    const pt = h.title;
    const nt = norm(pt);
    const yt = norm(title);
    if (!nt.includes(yt.split(" ")[0])) continue;
    if (!pt.includes(String(year))) {
      const snip = h.snippet ?? "";
      if (!snip.includes(String(year))) continue;
    }
    return true;
  }
  return false;
}

type Cand = { id: string; title: string; year: number; language: string; category: "bollywood" | "hollywood" | "regional"; genres: string[] };

const C: Cand[] = [
  // ---- 2025 additions ----
  { id: "jaat-2025", title: "Jaat", year: 2025, language: "Hindi", category: "bollywood", genres: ["action", "drama"] },
  { id: "bhool-chuk-maaf", title: "Bhool Chuk Maaf", year: 2025, language: "Hindi", category: "bollywood", genres: ["comedy", "drama"] },
  { id: "aankhon-ki-gustakhiyan", title: "Aankhon Ki Gustakhiyan", year: 2025, language: "Hindi", category: "bollywood", genres: ["romance", "drama"] },
  { id: "param-sundari", title: "Param Sundari", year: 2025, language: "Hindi", category: "bollywood", genres: ["romance", "comedy"] },
  { id: "tere-ishk-mein", title: "Tere Ishk Mein", year: 2025, language: "Hindi", category: "bollywood", genres: ["romance", "drama"] },
  { id: "dhurandhar", title: "Dhurandhar", year: 2025, language: "Hindi", category: "bollywood", genres: ["action", "thriller"] },
  { id: "mastiii-4", title: "Mastiii 4", year: 2025, language: "Hindi", category: "bollywood", genres: ["comedy"] },
  { id: "ek-deewane-ki-deewaniyat", title: "Ek Deewane Ki Deewaniyat", year: 2025, language: "Hindi", category: "bollywood", genres: ["romance", "drama"] },
  { id: "the-diplomat-2025", title: "The Diplomat", year: 2025, language: "Hindi", category: "bollywood", genres: ["thriller", "drama"] },
  { id: "aap-jaisa-koi-2025", title: "Aap Jaisa Koi", year: 2025, language: "Hindi", category: "bollywood", genres: ["comedy", "romance"] },
  { id: "sankranthiki-vasthunam", title: "Sankranthiki Vasthunam", year: 2025, language: "Telugu", category: "regional", genres: ["action", "comedy"] },
  { id: "thandel", title: "Thandel", year: 2025, language: "Telugu", category: "regional", genres: ["drama", "romance"] },
  { id: "hari-hara-veera-mallu", title: "Hari Hara Veera Mallu", year: 2025, language: "Telugu", category: "regional", genres: ["action", "drama"] },
  { id: "robinhood-2025", title: "Robinhood", year: 2025, language: "Telugu", category: "regional", genres: ["action", "comedy"] },
  { id: "odela-2", title: "Odela 2", year: 2025, language: "Telugu", category: "regional", genres: ["action", "thriller"] },
  { id: "court-2025", title: "Court", year: 2025, language: "Telugu", category: "regional", genres: ["drama"] },
  { id: "ground-zero-2025", title: "Ground Zero", year: 2025, language: "Hindi", category: "bollywood", genres: ["action", "thriller"] },
  { id: "dangerous-animals", title: "Dangerous Animals", year: 2025, language: "English", category: "hollywood", genres: ["horror", "thriller"] },
  { id: "the-monkey-2025", title: "The Monkey", year: 2025, language: "English", category: "hollywood", genres: ["horror"] },
  { id: "companion-2025", title: "Companion", year: 2025, language: "English", category: "hollywood", genres: ["horror", "scifi"] },
  { id: "heart-eyes", title: "Heart Eyes", year: 2025, language: "English", category: "hollywood", genres: ["horror", "comedy"] },
  { id: "novocaine-2025", title: "Novocaine", year: 2025, language: "English", category: "hollywood", genres: ["action", "comedy"] },
  { id: "a-working-man", title: "A Working Man", year: 2025, language: "English", category: "hollywood", genres: ["action", "thriller"] },
  { id: "death-of-a-unicorn", title: "Death of a Unicorn", year: 2025, language: "English", category: "hollywood", genres: ["horror", "comedy"] },
  { id: "the-amateur-2025", title: "The Amateur", year: 2025, language: "English", category: "hollywood", genres: ["action", "thriller"] },
  { id: "until-dawn-2025", title: "Until Dawn", year: 2025, language: "English", category: "hollywood", genres: ["horror"] },
  { id: "accountant-2", title: "The Accountant 2", year: 2025, language: "English", category: "hollywood", genres: ["action", "thriller"] },
  { id: "mickey-17", title: "Mickey 17", year: 2025, language: "English", category: "hollywood", genres: ["scifi", "comedy"] },
  { id: "wolf-man-2025", title: "Wolf Man", year: 2025, language: "English", category: "hollywood", genres: ["horror"] },
  { id: "flight-risk", title: "Flight Risk", year: 2025, language: "English", category: "hollywood", genres: ["action", "thriller"] },
  { id: "dog-man-2025", title: "Dog Man", year: 2025, language: "English", category: "hollywood", genres: ["animation", "comedy"] },
  { id: "paddington-in-peru", title: "Paddington in Peru", year: 2025, language: "English", category: "hollywood", genres: ["family", "comedy"] },
  { id: "bridget-jones-mad-about-the-boy", title: "Bridget Jones: Mad About the Boy", year: 2025, language: "English", category: "hollywood", genres: ["romance", "comedy"] },
  { id: "the-gorge", title: "The Gorge", year: 2025, language: "English", category: "hollywood", genres: ["action", "scifi"] },
  { id: "havoc-2025", title: "Havoc", year: 2025, language: "English", category: "hollywood", genres: ["action", "thriller"] },
  { id: "fountain-of-youth", title: "Fountain of Youth", year: 2025, language: "English", category: "hollywood", genres: ["action", "adventure"] },
  { id: "old-guard-2", title: "The Old Guard 2", year: 2025, language: "English", category: "hollywood", genres: ["action", "fantasy"] },
  { id: "happy-gilmore-2", title: "Happy Gilmore 2", year: 2025, language: "English", category: "hollywood", genres: ["comedy"] },
  { id: "smashing-machine", title: "The Smashing Machine", year: 2025, language: "English", category: "hollywood", genres: ["drama"] },
  { id: "him-2025", title: "Him", year: 2025, language: "English", category: "hollywood", genres: ["horror", "thriller"] },
  { id: "good-fortune-2025", title: "Good Fortune", year: 2025, language: "English", category: "hollywood", genres: ["comedy"] },
  { id: "freakier-friday", title: "Freakier Friday", year: 2025, language: "English", category: "hollywood", genres: ["comedy", "family"] },
  { id: "the-smurfs-2025", title: "The Smurfs", year: 2025, language: "English", category: "hollywood", genres: ["animation", "family"] },
  { id: "kpop-demon-hunters", title: "KPop Demon Hunters", year: 2025, language: "English", category: "hollywood", genres: ["animation", "action"] },
  { id: "elio-2025", title: "Elio", year: 2025, language: "English", category: "hollywood", genres: ["animation", "family"] },
  { id: "bad-guys-2", title: "The Bad Guys 2", year: 2025, language: "English", category: "hollywood", genres: ["animation", "comedy"] },
  { id: "together-2025", title: "Together", year: 2025, language: "English", category: "hollywood", genres: ["horror", "romance"] },
  { id: "nuremberg-2025", title: "Nuremberg", year: 2025, language: "English", category: "hollywood", genres: ["drama"] },
  { id: "hamnet", title: "Hamnet", year: 2025, language: "English", category: "hollywood", genres: ["drama"] },
  { id: "after-the-hunt", title: "After the Hunt", year: 2025, language: "English", category: "hollywood", genres: ["drama", "thriller"] },
  { id: "thursday-murder-club", title: "The Thursday Murder Club", year: 2025, language: "English", category: "hollywood", genres: ["comedy", "mystery"] },
  { id: "marty-supreme", title: "Marty Supreme", year: 2025, language: "English", category: "hollywood", genres: ["drama"] },
  { id: "the-housemaid", title: "The Housemaid", year: 2025, language: "English", category: "hollywood", genres: ["thriller"] },
  { id: "song-sung-blue", title: "Song Sung Blue", year: 2025, language: "English", category: "hollywood", genres: ["drama", "musical"] },
  { id: "anaconda-2025", title: "Anaconda", year: 2025, language: "English", category: "hollywood", genres: ["comedy", "action"] },
  { id: "spongebob-search-for-squarepants", title: "The SpongeBob Movie: Search for SquarePants", year: 2025, language: "English", category: "hollywood", genres: ["animation", "comedy"] },
  { id: "train-dreams", title: "Train Dreams", year: 2025, language: "English", category: "hollywood", genres: ["drama"] },
  { id: "jay-kelly", title: "Jay Kelly", year: 2025, language: "English", category: "hollywood", genres: ["drama", "comedy"] },
  // ---- 2026 additions ----
  { id: "supergirl-2026", title: "Supergirl", year: 2026, language: "English", category: "hollywood", genres: ["action", "scifi"] },
  { id: "resident-evil-2026", title: "Resident Evil", year: 2026, language: "English", category: "hollywood", genres: ["horror", "action"] },
  { id: "the-mummy-2026", title: "The Mummy", year: 2026, language: "English", category: "hollywood", genres: ["horror", "action"] },
  { id: "the-dog-stars", title: "The Dog Stars", year: 2026, language: "English", category: "hollywood", genres: ["scifi", "drama"] },
  { id: "wuthering-heights-2026", title: "Wuthering Heights", year: 2026, language: "English", category: "hollywood", genres: ["drama", "romance"] },
  { id: "cat-in-the-hat-2026", title: "The Cat in the Hat", year: 2026, language: "English", category: "hollywood", genres: ["animation", "family"] },
  { id: "hoppers-2026", title: "Hoppers", year: 2026, language: "English", category: "hollywood", genres: ["animation", "family"] },
  { id: "angry-birds-3", title: "The Angry Birds Movie 3", year: 2026, language: "English", category: "hollywood", genres: ["animation", "comedy"] },
  { id: "paw-patrol-dino-movie", title: "PAW Patrol: The Dino Movie", year: 2026, language: "English", category: "hollywood", genres: ["animation", "family"] },
  { id: "legend-of-aang", title: "The Legend of Aang: The Last Airbender", year: 2026, language: "English", category: "hollywood", genres: ["animation", "action"] },
  { id: "practical-magic-2", title: "Practical Magic 2", year: 2026, language: "English", category: "hollywood", genres: ["fantasy", "romance"] },
  { id: "bad-fairies", title: "Bad Fairies", year: 2026, language: "English", category: "hollywood", genres: ["animation", "comedy"] },
  // ---- 2027 additions ----
  { id: "godzilla-x-kong-3", title: "Godzilla x Kong: Supernova", year: 2027, language: "English", category: "hollywood", genres: ["action", "scifi"] },
  { id: "minecraft-movie-2", title: "A Minecraft Movie 2", year: 2027, language: "English", category: "hollywood", genres: ["adventure", "family"] },
  { id: "five-nights-3", title: "Five Nights at Freddy's 3", year: 2027, language: "English", category: "hollywood", genres: ["horror"] },
];

const existing = new Set(JSON.parse(readFileSync("/tmp/existing_titles.json", "utf8")));
const normId = (v: string) => v.toLowerCase().replace(/[^a-z0-9]+/g, "");

const verified: Cand[] = [];
const rejected: string[] = [];
for (const c of C) {
  if (existing.has(normId(c.title))) { rejected.push(`${c.title} (dup)`); continue; }
  const ok = await verify(c.title, c.year);
  if (ok) verified.push(c); else rejected.push(`${c.title} (${c.year})`);
  await sleep(350);
}
writeFileSync("/tmp/verified_films.json", JSON.stringify(verified, null, 2));
writeFileSync("/tmp/rejected_films.json", JSON.stringify(rejected, null, 2));
console.log(`verified ${verified.length} / ${C.length}`);
console.log("REJECTED:\n" + rejected.join("\n"));
console.log("VERIFIED:\n" + verified.map(v => `${v.year} | ${v.title} | ${v.category}`).join("\n"));
