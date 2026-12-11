import { AFFILIATE, partnerUrl } from "./partners";

export type TrendingCategory = "bollywood" | "hollywood" | "regional";

export interface TrendingFilm {
  id: string;
  title: string;
  year: number;
  language: string;
  category: TrendingCategory;
  genres: string[];
  tagline: string;
}

export type TrendingFilter =
  | "all"
  | "bollywood"
  | "hollywood"
  | "regional"
  | "action"
  | "horror"
  | "comedy"
  | "drama";

export const TRENDING_FILTERS: { key: TrendingFilter; en: string; ur: string }[] = [
  { key: "all", en: "All", ur: "سب" },
  { key: "bollywood", en: "Bollywood", ur: "بالی ووڈ" },
  { key: "hollywood", en: "Hollywood", ur: "ہالی ووڈ" },
  { key: "regional", en: "Regional", ur: "ریجنل" },
  { key: "action", en: "Action", ur: "ایکشن" },
  { key: "horror", en: "Horror", ur: "ہارر" },
  { key: "comedy", en: "Comedy", ur: "کامیڈی" },
  { key: "drama", en: "Drama", ur: "ڈرامہ" },
];

export const TRENDING_FILMS: TrendingFilm[] = [
  // ---------------- Bollywood ----------------
  { id: "jawan", title: "Jawan", year: 2023, language: "Hindi", category: "bollywood", genres: ["action", "thriller"], tagline: "Shah Rukh Khan ka double role, mass action." },
  { id: "pathaan", title: "Pathaan", year: 2023, language: "Hindi", category: "bollywood", genres: ["action", "thriller"], tagline: "Spy thriller with Shah Rukh Khan and Deepika." },
  { id: "animal", title: "Animal", year: 2023, language: "Hindi", category: "bollywood", genres: ["action", "drama"], tagline: "Ranbir Kapoor ka intense, dark action drama." },
  { id: "fighter", title: "Fighter", year: 2024, language: "Hindi", category: "bollywood", genres: ["action"], tagline: "Hrithik Roshan aur Deepika ki aerial action." },
  { id: "stree-2", title: "Stree 2", year: 2024, language: "Hindi", category: "bollywood", genres: ["horror", "comedy"], tagline: "Sarkata ka return — horror comedy blockbuster." },
  { id: "bhool-bhulaiyaa-3", title: "Bhool Bhulaiyaa 3", year: 2024, language: "Hindi", category: "bollywood", genres: ["horror", "comedy"], tagline: "Kartik Aaryan ki Manjulika wali comedy." },
  { id: "singham-again", title: "Singham Again", year: 2024, language: "Hindi", category: "bollywood", genres: ["action"], tagline: "Rohit Shetty ka cop universe, full action." },
  { id: "12th-fail", title: "12th Fail", year: 2023, language: "Hindi", category: "bollywood", genres: ["drama"], tagline: "UPSC ki asli inspiration story — Vikrant Massey." },
  { id: "laapataa-ladies", title: "Laapataa Ladies", year: 2024, language: "Hindi", category: "bollywood", genres: ["comedy", "drama"], tagline: "Kiran Rao ki warm, funny aur touching film." },
  { id: "all-we-imagine-as-light", title: "All We Imagine as Light", year: 2024, language: "Hindi", category: "bollywood", genres: ["drama"], tagline: "Cannes winning poetic drama — Mumbai nights." },
  { id: "munjya", title: "Munjya", year: 2024, language: "Hindi", category: "bollywood", genres: ["horror", "comedy"], tagline: "Maddock ka horror comedy universe ka hit." },
  { id: "shaitaan", title: "Shaitaan", year: 2024, language: "Hindi", category: "bollywood", genres: ["horror", "thriller"], tagline: "Ajay Devgn aur R. Madhavan ka dark horror." },
  { id: "kill", title: "Kill", year: 2024, language: "Hindi", category: "bollywood", genres: ["action", "thriller"], tagline: "Train me brutal action — Hollywood ne bhi saraha." },
  { id: "chandu-champion", title: "Chandu Champion", year: 2024, language: "Hindi", category: "bollywood", genres: ["drama"], tagline: "Kartik Aaryan ki sports biopic, inspiring." },
  { id: "crew", title: "Crew", year: 2024, language: "Hindi", category: "bollywood", genres: ["comedy"], tagline: "Tabu, Kareena, Kriti — fun heist comedy." },
  { id: "sector-36", title: "Sector 36", year: 2024, language: "Hindi", category: "bollywood", genres: ["thriller", "drama"], tagline: "Dark crime thriller — Vikrant Massey." },
  { id: "vicky-vidya", title: "Vicky Vidya Ka Woh Wala Video", year: 2024, language: "Hindi", category: "bollywood", genres: ["comedy"], tagline: "Rajkummar Rao ki masaledaar comedy." },
  { id: "baby-john", title: "Baby John", year: 2024, language: "Hindi", category: "bollywood", genres: ["action", "thriller"], tagline: "Varun Dhawan ka mass action avatar." },
  { id: "sky-force", title: "Sky Force", year: 2025, language: "Hindi", category: "bollywood", genres: ["action", "drama"], tagline: "Akshay Kumar ki air-force war drama." },
  { id: "chhaava", title: "Chhaava", year: 2025, language: "Hindi", category: "bollywood", genres: ["action", "drama"], tagline: "Vicky Kaushal as Chhatrapati Sambhaji Maharaj." },
  { id: "sikandar", title: "Sikandar", year: 2025, language: "Hindi", category: "bollywood", genres: ["action"], tagline: "Salman Khan ka Eid action release." },
  { id: "war-2", title: "War 2", year: 2025, language: "Hindi", category: "bollywood", genres: ["action", "thriller"], tagline: "Hrithik vs Jr NTR — spy universe clash." },

  // ---------------- Regional ----------------
  { id: "pushpa-2", title: "Pushpa 2: The Rule", year: 2024, language: "Telugu", category: "regional", genres: ["action", "drama"], tagline: "Allu Arjun ka wildfire — pan-India blockbuster." },
  { id: "kalki-2898-ad", title: "Kalki 2898 AD", year: 2024, language: "Telugu", category: "regional", genres: ["action", "scifi"], tagline: "Prabhas, Amitabh — epic sci-fi mythology." },
  { id: "devara", title: "Devara: Part 1", year: 2024, language: "Telugu", category: "regional", genres: ["action", "drama"], tagline: "Jr NTR ka coastal action saga." },
  { id: "rrr", title: "RRR", year: 2022, language: "Telugu", category: "regional", genres: ["action", "drama"], tagline: "Rajamouli ka Oscar-winning spectacle." },
  { id: "kgf-chapter-2", title: "KGF: Chapter 2", year: 2022, language: "Kannada", category: "regional", genres: ["action", "drama"], tagline: "Yash ka Rocky bhai — mass ka baap." },
  { id: "vikram", title: "Vikram", year: 2022, language: "Tamil", category: "regional", genres: ["action", "thriller"], tagline: "Kamal Haasan + Lokesh Kanagaraj universe." },
  { id: "leo", title: "Leo", year: 2023, language: "Tamil", category: "regional", genres: ["action", "thriller"], tagline: "Vijay ka stylish action thriller." },
  { id: "jailer", title: "Jailer", year: 2023, language: "Tamil", category: "regional", genres: ["action", "comedy"], tagline: "Rajinikanth ka swag wapas." },

  // ---------------- Hollywood ----------------
  { id: "oppenheimer", title: "Oppenheimer", year: 2023, language: "English", category: "hollywood", genres: ["drama", "thriller"], tagline: "Nolan ka Oscar-winning atomic drama." },
  { id: "barbie", title: "Barbie", year: 2023, language: "English", category: "hollywood", genres: ["comedy"], tagline: "Margot Robbie + Ryan Gosling — pink phenomenon." },
  { id: "dune-part-two", title: "Dune: Part Two", year: 2024, language: "English", category: "hollywood", genres: ["scifi", "action"], tagline: "Timothée Chalamet — desert epic." },
  { id: "deadpool-wolverine", title: "Deadpool & Wolverine", year: 2024, language: "English", category: "hollywood", genres: ["action", "comedy"], tagline: "Ryan Reynolds + Hugh Jackman ka multiverse chaos." },
  { id: "inside-out-2", title: "Inside Out 2", year: 2024, language: "English", category: "hollywood", genres: ["animation", "comedy"], tagline: "Pixar ka emotional blockbuster sequel." },
  { id: "gladiator-2", title: "Gladiator II", year: 2024, language: "English", category: "hollywood", genres: ["action", "drama"], tagline: "Ridley Scott ka epic Roman sequel." },
  { id: "wicked", title: "Wicked", year: 2024, language: "English", category: "hollywood", genres: ["musical", "drama"], tagline: "Ariana Grande + Cynthia Erivo ka musical." },
  { id: "alien-romulus", title: "Alien: Romulus", year: 2024, language: "English", category: "hollywood", genres: ["horror", "scifi"], tagline: "Space horror ka naya chapter." },
  { id: "nosferatu", title: "Nosferatu", year: 2024, language: "English", category: "hollywood", genres: ["horror"], tagline: "Robert Eggers ka gothic vampire horror." },
  { id: "the-substance", title: "The Substance", year: 2024, language: "English", category: "hollywood", genres: ["horror", "drama"], tagline: "Demi Moore — body horror ka shocker." },
  { id: "longlegs", title: "Longlegs", year: 2024, language: "English", category: "hollywood", genres: ["horror", "thriller"], tagline: "Nicolas Cage ka chilling serial-killer horror." },
  { id: "smile-2", title: "Smile 2", year: 2024, language: "English", category: "hollywood", genres: ["horror"], tagline: "Pop-star curse ka scary sequel." },
  { id: "conclave", title: "Conclave", year: 2024, language: "English", category: "hollywood", genres: ["thriller", "drama"], tagline: "Vatican mystery — Ralph Fiennes." },
  { id: "anora", title: "Anora", year: 2024, language: "English", category: "hollywood", genres: ["drama", "comedy"], tagline: "Palme d'Or winner — wild ride." },
  { id: "the-wild-robot", title: "The Wild Robot", year: 2024, language: "English", category: "hollywood", genres: ["animation", "drama"], tagline: "Beautiful animated family film." },
  { id: "beetlejuice-beetlejuice", title: "Beetlejuice Beetlejuice", year: 2024, language: "English", category: "hollywood", genres: ["comedy", "horror"], tagline: "Tim Burton ka nostalgic sequel." },
  { id: "godzilla-x-kong", title: "Godzilla x Kong", year: 2024, language: "English", category: "hollywood", genres: ["action", "scifi"], tagline: "Titans ka epic showdown." },
  { id: "top-gun-maverick", title: "Top Gun: Maverick", year: 2022, language: "English", category: "hollywood", genres: ["action"], tagline: "Tom Cruise ka adrenaline-packed flight." },
  { id: "the-batman", title: "The Batman", year: 2022, language: "English", category: "hollywood", genres: ["action", "thriller"], tagline: "Robert Pattinson ka dark detective Batman." },
  { id: "john-wick-4", title: "John Wick: Chapter 4", year: 2023, language: "English", category: "hollywood", genres: ["action"], tagline: "Keanu Reeves — peak gun-fu action." },
  { id: "spider-verse-2", title: "Spider-Man: Across the Spider-Verse", year: 2023, language: "English", category: "hollywood", genres: ["animation", "action"], tagline: "Stunning animated multiverse." },
  { id: "everything-everywhere", title: "Everything Everywhere All at Once", year: 2022, language: "English", category: "hollywood", genres: ["scifi", "comedy"], tagline: "Oscar sweep — multiverse madness." },
];

export function filterTrending(filter: TrendingFilter): TrendingFilm[] {
  if (filter === "all") return TRENDING_FILMS;
  if (filter === "bollywood" || filter === "hollywood" || filter === "regional") {
    return TRENDING_FILMS.filter((f) => f.category === filter);
  }
  return TRENDING_FILMS.filter((f) => f.genres.includes(filter));
}

export function whereToWatchUrl(title: string): string {
  return partnerUrl(`https://www.justwatch.com/in/search?q=${encodeURIComponent(title)}`, {
    campaign: "trending_where_to_watch",
    channel: "justwatch",
    affiliate: AFFILIATE.justwatch,
  });
}

export function trailerUrl(title: string, year: number): string {
  return partnerUrl(
    `https://www.youtube.com/results?search_query=${encodeURIComponent(`${title} ${year} official trailer`)}`,
    { campaign: "trending_trailer", channel: "youtube", affiliate: AFFILIATE.youtube },
  );
}

export function ticketsUrl(title: string): string {
  return partnerUrl(`https://in.bookmyshow.com/search?q=${encodeURIComponent(title)}`, {
    campaign: "trending_tickets",
    channel: "bookmyshow",
    affiliate: AFFILIATE.bookmyshow,
  });
}

export function posterHue(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 360;
  return h;
}
