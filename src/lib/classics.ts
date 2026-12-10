/**
 * Hand-picked world-famous films that are legally free to stream because they
 * are in the public domain or released under a Creative Commons licence.
 *
 * Every identifier below is a real Internet Archive item that carries an
 * allow-listed licence and a playable video file. The normal licence guard in
 * `films.ts` still re-checks each item at request time, so a curated entry can
 * never bypass the legal filter.
 */

export type ClassicCategory = "silent" | "noir" | "comedy" | "horror" | "family";

export interface ClassicFilm {
  id: string;
  title: string;
  year: string;
  director: string;
  country: string;
  genre: string;
  category: ClassicCategory;
  blurb: string;
}

export const CLASSIC_FILMS: ClassicFilm[] = [
  /* ------------------------------ Silent era ----------------------------- */
  {
    id: "Nosferatu1922",
    title: "Nosferatu",
    year: "1922",
    director: "F. W. Murnau",
    country: "Germany",
    genre: "Horror",
    category: "silent",
    blurb:
      "The original vampire nightmare — Murnau's shadowy masterpiece that still defines horror a century on.",
  },
  {
    id: "DasKabinettdesDoktorCaligariTheCabinetofDrCaligari",
    title: "The Cabinet of Dr. Caligari",
    year: "1920",
    director: "Robert Wiene",
    country: "Germany",
    genre: "Horror",
    category: "silent",
    blurb:
      "Twisted sets and a sleepwalking killer — the film that gave the world psychological horror.",
  },
  {
    id: "metropolis-1927_202511",
    title: "Metropolis",
    year: "1927",
    director: "Fritz Lang",
    country: "Germany",
    genre: "Sci-Fi",
    category: "silent",
    blurb:
      "Fritz Lang's towering vision of a future city split between luxury above and machine-slaves below.",
  },
  {
    id: "BattleshipPotemkin",
    title: "Battleship Potemkin",
    year: "1925",
    director: "Sergei Eisenstein",
    country: "Soviet Union",
    genre: "Drama",
    category: "silent",
    blurb:
      "Eisenstein's revolutionary epic, home of the legendary Odessa Steps sequence that changed cinema.",
  },
  {
    id: "Levoyagedanslalune",
    title: "A Trip to the Moon",
    year: "1902",
    director: "Georges Méliès",
    country: "France",
    genre: "Fantasy",
    category: "silent",
    blurb:
      "The first science-fiction film ever made — a rocket to the moon and a world of hand-painted magic.",
  },
  {
    id: "The_General_Buster_Keaton",
    title: "The General",
    year: "1926",
    director: "Buster Keaton",
    country: "USA",
    genre: "Comedy",
    category: "silent",
    blurb:
      "Keaton's death-defying train chase, widely ranked among the greatest comedies of all time.",
  },
  {
    id: "sherlockjr1924_201909",
    title: "Sherlock Jr.",
    year: "1924",
    director: "Buster Keaton",
    country: "USA",
    genre: "Comedy",
    category: "silent",
    blurb:
      "A projectionist walks into the movie screen — Keaton's most inventive and dreamlike gag-fest.",
  },
  {
    id: "SteamboatBillJr",
    title: "Steamboat Bill, Jr.",
    year: "1928",
    director: "Buster Keaton",
    country: "USA",
    genre: "Comedy",
    category: "silent",
    blurb:
      "Featuring the most famous stunt in silent comedy: a house facade collapsing around a man.",
  },
  {
    id: "ThePhantomoftheOpera",
    title: "The Phantom of the Opera",
    year: "1925",
    director: "Rupert Julian",
    country: "USA",
    genre: "Horror",
    category: "silent",
    blurb:
      "Lon Chaney's unmasking scene remains one of the most iconic images in film history.",
  },
  {
    id: "TheLostWorld1925",
    title: "The Lost World",
    year: "1925",
    director: "Harry O. Hoyt",
    country: "USA",
    genre: "Adventure",
    category: "silent",
    blurb:
      "The granddaddy of dinosaur movies, with stop-motion effects by Willis O'Brien (later of King Kong).",
  },
  {
    id: "the-passion-of-joan-of-arc-1928-tmdb780",
    title: "The Passion of Joan of Arc",
    year: "1928",
    director: "Carl Theodor Dreyer",
    country: "France",
    genre: "Drama",
    category: "silent",
    blurb:
      "Renée Falconetti's face turned into one of the most powerful performances ever committed to film.",
  },
  {
    id: "the-phantom-carriage-1921-restored-720p-hd",
    title: "The Phantom Carriage",
    year: "1921",
    director: "Victor Sjöström",
    country: "Sweden",
    genre: "Drama",
    category: "silent",
    blurb:
      "Swedish silent cinema at its most haunting — a New Year's Eve ghost story that inspired Ingmar Bergman.",
  },

  /* ------------------------------- Film noir ----------------------------- */
  {
    id: "Scarlet.Street.194517",
    title: "Scarlet Street",
    year: "1945",
    director: "Fritz Lang",
    country: "USA",
    genre: "Noir",
    category: "noir",
    blurb:
      "A meek cashier, a femme fatale and a slow spiral into murder — Fritz Lang's bleakest noir.",
  },
  {
    id: "detour_1945",
    title: "Detour",
    year: "1945",
    director: "Edgar G. Ulmer",
    country: "USA",
    genre: "Noir",
    category: "noir",
    blurb:
      "The ultimate poverty-row noir: a hitchhike gone wrong and one of cinema's cruelest twists.",
  },
  {
    id: "TheStranger_0",
    title: "The Stranger",
    year: "1946",
    director: "Orson Welles",
    country: "USA",
    genre: "Noir",
    category: "noir",
    blurb:
      "Orson Welles hunts a Nazi hiding in a quiet American town — tense, stylish and unforgettable.",
  },
  {
    id: "d.-o.-a.-1950",
    title: "D.O.A.",
    year: "1949",
    director: "Rudolph Maté",
    country: "USA",
    genre: "Noir",
    category: "noir",
    blurb:
      "A man learns he has been fatally poisoned and has days to find his own killer.",
  },
  {
    id: "kansascityconfidencial",
    title: "Kansas City Confidential",
    year: "1952",
    director: "Phil Karlson",
    country: "USA",
    genre: "Noir",
    category: "noir",
    blurb:
      "An innocent man framed for a bank heist hunts the masked robbers who set him up.",
  },
  {
    id: "Hitch_Hiker",
    title: "The Hitch-Hiker",
    year: "1953",
    director: "Ida Lupino",
    country: "USA",
    genre: "Noir",
    category: "noir",
    blurb:
      "A road trip turns into a hostage nightmare in this taut thriller from pioneering director Ida Lupino.",
  },
  {
    id: "suddenly",
    title: "Suddenly",
    year: "1954",
    director: "Lewis Allen",
    country: "USA",
    genre: "Noir",
    category: "noir",
    blurb:
      "Frank Sinatra as a cold-blooded assassin who seizes a house to shoot the President.",
  },

  /* --------------------------- Comedy and drama -------------------------- */
  {
    id: "his_girl_friday",
    title: "His Girl Friday",
    year: "1940",
    director: "Howard Hawks",
    country: "USA",
    genre: "Comedy",
    category: "comedy",
    blurb:
      "The fastest, sharpest newsroom comedy ever made — Cary Grant and Rosalind Russell trading fire.",
  },
  {
    id: "charade-1963-cary-grant-audrey-hepburn-comedy-mystery-romance-thriller-full-movie",
    title: "Charade",
    year: "1963",
    director: "Stanley Donen",
    country: "USA",
    genre: "Thriller",
    category: "comedy",
    blurb:
      "Cary Grant and Audrey Hepburn in a glamorous Paris manhunt — the best Hitchcock film Hitchcock never made.",
  },
  {
    id: "meet_john_doe",
    title: "Meet John Doe",
    year: "1941",
    director: "Frank Capra",
    country: "USA",
    genre: "Drama",
    category: "comedy",
    blurb:
      "Gary Cooper becomes an everyman hero in Capra's stirring fable about hope and the press.",
  },
  {
    id: "BeatTheDevil1953",
    title: "Beat the Devil",
    year: "1953",
    director: "John Huston",
    country: "USA",
    genre: "Comedy",
    category: "comedy",
    blurb:
      "A gloriously chaotic caper with Humphrey Bogart, written by Truman Capote.",
  },
  {
    id: "The_Little_Shop_of_Horrors.mpeg",
    title: "The Little Shop of Horrors",
    year: "1960",
    director: "Roger Corman",
    country: "USA",
    genre: "Comedy",
    category: "comedy",
    blurb:
      "The cult comedy that became the famous musical — a florist and a very hungry plant.",
  },

  /* ----------------------------- Horror & sci-fi ------------------------- */
  {
    id: "night_of_the_living_dead_dvd",
    title: "Night of the Living Dead",
    year: "1968",
    director: "George A. Romero",
    country: "USA",
    genre: "Horror",
    category: "horror",
    blurb:
      "The film that invented the modern zombie — raw, tense and still terrifying.",
  },
  {
    id: "carnival_of_souls",
    title: "Carnival of Souls",
    year: "1962",
    director: "Herk Harvey",
    country: "USA",
    genre: "Horror",
    category: "horror",
    blurb:
      "A dreamlike cult classic about a woman haunted by the dead after a car crash.",
  },
  {
    id: "The_House_On_Haunted_Hill",
    title: "House on Haunted Hill",
    year: "1959",
    director: "William Castle",
    country: "USA",
    genre: "Horror",
    category: "horror",
    blurb:
      "Vincent Price hosts a haunted-house party where guests are paid to survive the night.",
  },
  {
    id: "plan-9-from-outer-space",
    title: "Plan 9 from Outer Space",
    year: "1959",
    director: "Ed Wood",
    country: "USA",
    genre: "Sci-Fi",
    category: "horror",
    blurb:
      "The most beloved bad movie of all time — aliens, graveyards and gloriously wobbly sets.",
  },
  {
    id: "TheLastManOnEarth_72",
    title: "The Last Man on Earth",
    year: "1964",
    director: "Ubaldo Ragona",
    country: "Italy",
    genre: "Sci-Fi",
    category: "horror",
    blurb:
      "Vincent Price in the first adaptation of Richard Matheson's 'I Am Legend'.",
  },

  /* --------------------------- Family & animation ------------------------ */
  {
    id: "gullivers_travels1939",
    title: "Gulliver's Travels",
    year: "1939",
    director: "Dave Fleischer",
    country: "USA",
    genre: "Animation",
    category: "family",
    blurb:
      "The Fleischer studio's lavish feature-length answer to Disney's Snow White.",
  },
  {
    id: "TheLittlePrincess1939",
    title: "The Little Princess",
    year: "1939",
    director: "Walter Lang",
    country: "USA",
    genre: "Family",
    category: "family",
    blurb:
      "Shirley Temple's Technicolor classic about a girl searching for her missing father.",
  },
  {
    id: "superman_1941",
    title: "Superman (1941 cartoons)",
    year: "1941",
    director: "Dave Fleischer",
    country: "USA",
    genre: "Animation",
    category: "family",
    blurb:
      "The Fleischer cartoons that gave Superman his flying pose and his timeless look.",
  },
];

export const CLASSIC_CATEGORY_ORDER: ClassicCategory[] = [
  "silent",
  "noir",
  "comedy",
  "horror",
  "family",
];

export function classicsByCategory(category: ClassicCategory): ClassicFilm[] {
  return CLASSIC_FILMS.filter((film) => film.category === category);
}

export function classicPoster(id: string): string {
  return `https://archive.org/services/img/${encodeURIComponent(id)}`;
}

/* ------------------------- Famous vs Premium split ---------------------- */

/**
 * The most recognisable titles are shown in the free "Famous" row to draw
 * people in. Everything else in the curated catalogue belongs to the gated
 * "Premium" collection, which is unlocked with a valid premium pass/code.
 */
const FAMOUS_IDS = new Set<string>([
  "Nosferatu1922",
  "DasKabinettdesDoktorCaligariTheCabinetofDrCaligari",
  "metropolis-1927_202511",
  "BattleshipPotemkin",
  "Levoyagedanslalune",
  "The_General_Buster_Keaton",
  "sherlockjr1924_201909",
  "ThePhantomoftheOpera",
  "his_girl_friday",
  "charade-1963-cary-grant-audrey-hepburn-comedy-mystery-romance-thriller-full-movie",
  "night_of_the_living_dead_dvd",
  "carnival_of_souls",
]);

export const FAMOUS_FILMS: ClassicFilm[] = CLASSIC_FILMS.filter((film) => FAMOUS_IDS.has(film.id));

export const PREMIUM_FILMS: ClassicFilm[] = CLASSIC_FILMS.filter(
  (film) => !FAMOUS_IDS.has(film.id),
);

const PREMIUM_ID_SET = new Set(PREMIUM_FILMS.map((film) => film.id));

export function isPremiumFilm(id: string): boolean {
  return PREMIUM_ID_SET.has(id);
}

export function famousByCategory(category: ClassicCategory): ClassicFilm[] {
  return FAMOUS_FILMS.filter((film) => film.category === category);
}

export function premiumByCategory(category: ClassicCategory): ClassicFilm[] {
  return PREMIUM_FILMS.filter((film) => film.category === category);
}
