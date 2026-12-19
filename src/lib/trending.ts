import { goUrl } from "./partners";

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

  { id: "housefull-5", title: "Housefull 5", year: 2025, language: "Hindi", category: "bollywood", genres: ["comedy"], tagline: "Akshay Kumar ki comedy franchise ka fifth part." },
  { id: "raid-2", title: "Raid 2", year: 2025, language: "Hindi", category: "bollywood", genres: ["thriller", "drama"], tagline: "Ajay Devgn ka intense income-tax thriller." },
  { id: "baaghi-4", title: "Baaghi 4", year: 2025, language: "Hindi", category: "bollywood", genres: ["action"], tagline: "Tiger Shroff ka high-octane action." },
  { id: "jolly-llb-3", title: "Jolly LLB 3", year: 2025, language: "Hindi", category: "bollywood", genres: ["comedy", "drama"], tagline: "Akshay aur Arshad ki courtroom comedy." },
  { id: "kesari-chapter-2", title: "Kesari Chapter 2", year: 2025, language: "Hindi", category: "bollywood", genres: ["drama"], tagline: "Akshay Kumar ki historical courtroom drama." },
  { id: "emergency", title: "Emergency", year: 2025, language: "Hindi", category: "bollywood", genres: ["drama"], tagline: "Kangana Ranaut as Indira Gandhi." },
  { id: "deva", title: "Deva", year: 2025, language: "Hindi", category: "bollywood", genres: ["action", "thriller"], tagline: "Shahid Kapoor ka cop thriller." },
  { id: "azaad", title: "Azaad", year: 2025, language: "Hindi", category: "bollywood", genres: ["action", "drama"], tagline: "Ajay Devgn aur Aaman Devgan ki period action." },
  { id: "metro-in-dino", title: "Metro... In Dino", year: 2025, language: "Hindi", category: "bollywood", genres: ["drama"], tagline: "Anurag Basu ki anthology — modern love stories." },
  { id: "saiyaara", title: "Saiyaara", year: 2025, language: "Hindi", category: "bollywood", genres: ["drama"], tagline: "Ahaan Panday aur Aneet Padda ki musical romance." },
  { id: "sitaare-zameen-par", title: "Sitaare Zameen Par", year: 2025, language: "Hindi", category: "bollywood", genres: ["drama", "comedy"], tagline: "Aamir Khan ki warm feel-good film." },
  { id: "the-bengal-files", title: "The Bengal Files", year: 2025, language: "Hindi", category: "bollywood", genres: ["thriller", "drama"], tagline: "Vivek Agnihotri ki investigative drama." },
  { id: "son-of-sardaar-2", title: "Son of Sardaar 2", year: 2025, language: "Hindi", category: "bollywood", genres: ["comedy", "action"], tagline: "Ajay Devgn ki Punjabi comedy ka sequel." },
  { id: "de-de-pyaar-de-2", title: "De De Pyaar De 2", year: 2025, language: "Hindi", category: "bollywood", genres: ["comedy"], tagline: "Ajay Devgn aur Rakul Preet ki rom-com." },
  { id: "thamma", title: "Thamma", year: 2025, language: "Hindi", category: "bollywood", genres: ["horror", "comedy"], tagline: "Maddock horror universe ka naya chapter." },
  { id: "120-bahadur", title: "120 Bahadur", year: 2025, language: "Hindi", category: "bollywood", genres: ["action", "drama"], tagline: "Farhan Akhtar ki war drama." },
  { id: "dhadak-2", title: "Dhadak 2", year: 2025, language: "Hindi", category: "bollywood", genres: ["drama"], tagline: "Siddhant Chaturvedi ki intense romance." },
  { id: "mere-husband-ki-biwi", title: "Mere Husband Ki Biwi", year: 2025, language: "Hindi", category: "bollywood", genres: ["comedy"], tagline: "Arjun Kapoor ki comedy." },
  { id: "badass-ravi-kumar", title: "Badass Ravi Kumar", year: 2025, language: "Hindi", category: "bollywood", genres: ["action", "comedy"], tagline: "Himesh Reshammiya ka retro action-comedy." },
  { id: "bhooth-bangla", title: "Bhooth Bangla", year: 2025, language: "Hindi", category: "bollywood", genres: ["horror", "comedy"], tagline: "Akshay Kumar aur Priyadarshan ki horror comedy." },
  { id: "maidaan", title: "Maidaan", year: 2024, language: "Hindi", category: "bollywood", genres: ["drama"], tagline: "Ajay Devgn — Indian football ki asli kahani." },
  { id: "article-370", title: "Article 370", year: 2024, language: "Hindi", category: "bollywood", genres: ["thriller", "drama"], tagline: "Yami Gautam ki political thriller." },
  { id: "bad-newz", title: "Bad Newz", year: 2024, language: "Hindi", category: "bollywood", genres: ["comedy"], tagline: "Vicky Kaushal ki comedy — heteropaternal." },
  { id: "vedaa", title: "Vedaa", year: 2024, language: "Hindi", category: "bollywood", genres: ["action", "drama"], tagline: "John Abraham ka intense action drama." },
  { id: "khel-khel-mein", title: "Khel Khel Mein", year: 2024, language: "Hindi", category: "bollywood", genres: ["comedy"], tagline: "Akshay Kumar ki comedy — secrets game." },
  { id: "the-buckingham-murders", title: "The Buckingham Murders", year: 2024, language: "Hindi", category: "bollywood", genres: ["thriller"], tagline: "Kareena Kapoor ki detective mystery." },
  { id: "bhaiyya-ji", title: "Bhaiyya Ji", year: 2024, language: "Hindi", category: "bollywood", genres: ["action", "drama"], tagline: "Manoj Bajpayee ka revenge drama." },
  { id: "sarfira", title: "Sarfira", year: 2024, language: "Hindi", category: "bollywood", genres: ["drama"], tagline: "Akshay Kumar ki inspiring aviation story." },
  { id: "ulajh", title: "Ulajh", year: 2024, language: "Hindi", category: "bollywood", genres: ["thriller"], tagline: "Janhvi Kapoor ki diplomatic thriller." },

  // ---------------- Regional ----------------
  { id: "pushpa-2", title: "Pushpa 2: The Rule", year: 2024, language: "Telugu", category: "regional", genres: ["action", "drama"], tagline: "Allu Arjun ka wildfire — pan-India blockbuster." },
  { id: "kalki-2898-ad", title: "Kalki 2898 AD", year: 2024, language: "Telugu", category: "regional", genres: ["action", "scifi"], tagline: "Prabhas, Amitabh — epic sci-fi mythology." },
  { id: "devara", title: "Devara: Part 1", year: 2024, language: "Telugu", category: "regional", genres: ["action", "drama"], tagline: "Jr NTR ka coastal action saga." },
  { id: "rrr", title: "RRR", year: 2022, language: "Telugu", category: "regional", genres: ["action", "drama"], tagline: "Rajamouli ka Oscar-winning spectacle." },
  { id: "kgf-chapter-2", title: "KGF: Chapter 2", year: 2022, language: "Kannada", category: "regional", genres: ["action", "drama"], tagline: "Yash ka Rocky bhai — mass ka baap." },
  { id: "vikram", title: "Vikram", year: 2022, language: "Tamil", category: "regional", genres: ["action", "thriller"], tagline: "Kamal Haasan + Lokesh Kanagaraj universe." },
  { id: "leo", title: "Leo", year: 2023, language: "Tamil", category: "regional", genres: ["action", "thriller"], tagline: "Vijay ka stylish action thriller." },
  { id: "jailer", title: "Jailer", year: 2023, language: "Tamil", category: "regional", genres: ["action", "comedy"], tagline: "Rajinikanth ka swag wapas." },

  { id: "game-changer", title: "Game Changer", year: 2025, language: "Telugu", category: "regional", genres: ["action", "drama"], tagline: "Ram Charan aur Shankar ka political action." },
  { id: "daaku-maharaaj", title: "Daaku Maharaaj", year: 2025, language: "Telugu", category: "regional", genres: ["action"], tagline: "Balakrishna ka mass action." },
  { id: "hit-the-third-case", title: "HIT: The Third Case", year: 2025, language: "Telugu", category: "regional", genres: ["thriller"], tagline: "Nani ki crime thriller franchise." },
  { id: "kingdom", title: "Kingdom", year: 2025, language: "Telugu", category: "regional", genres: ["action", "drama"], tagline: "Vijay Deverakonda ka spy action." },
  { id: "mass-jathara", title: "Mass Jathara", year: 2025, language: "Telugu", category: "regional", genres: ["action"], tagline: "Ravi Teja ka mass entertainer." },
  { id: "madharaasi", title: "Madharaasi", year: 2025, language: "Tamil", category: "regional", genres: ["action", "thriller"], tagline: "Sivakarthikeyan ka intense action." },
  { id: "good-bad-ugly", title: "Good Bad Ugly", year: 2025, language: "Tamil", category: "regional", genres: ["action", "comedy"], tagline: "Ajith Kumar ka stylish action." },
  { id: "coolie", title: "Coolie", year: 2025, language: "Tamil", category: "regional", genres: ["action"], tagline: "Rajinikanth aur Lokesh Kanagaraj." },
  { id: "retro", title: "Retro", year: 2025, language: "Tamil", category: "regional", genres: ["action", "drama"], tagline: "Suriya ka gangster drama." },
  { id: "dragon", title: "Dragon", year: 2025, language: "Tamil", category: "regional", genres: ["drama"], tagline: "Pradeep Ranganathan ki coming-of-age." },
  { id: "vidaamuyarchi", title: "Vidaamuyarchi", year: 2025, language: "Tamil", category: "regional", genres: ["action", "thriller"], tagline: "Ajith Kumar ka road thriller." },
  { id: "thug-life", title: "Thug Life", year: 2025, language: "Tamil", category: "regional", genres: ["action", "drama"], tagline: "Kamal Haasan aur Mani Ratnam." },
  { id: "tourist-family", title: "Tourist Family", year: 2025, language: "Tamil", category: "regional", genres: ["comedy", "drama"], tagline: "Feel-good family comedy." },
  { id: "kantara-chapter-1", title: "Kantara: Chapter 1", year: 2025, language: "Kannada", category: "regional", genres: ["action", "drama"], tagline: "Rishab Shetty ka prequel epic." },
  { id: "toxic", title: "Toxic", year: 2025, language: "Kannada", category: "regional", genres: ["action", "drama"], tagline: "Yash ka naya avatar." },
  { id: "max", title: "Max", year: 2024, language: "Kannada", category: "regional", genres: ["action"], tagline: "Sudeep ka one-night action." },
  { id: "bagheera", title: "Bagheera", year: 2024, language: "Kannada", category: "regional", genres: ["action", "thriller"], tagline: "Sriimurali ka masked cop thriller." },
  { id: "ui", title: "UI", year: 2024, language: "Kannada", category: "regional", genres: ["action", "scifi"], tagline: "Upendra ka experimental action." },
  { id: "l2-empuraan", title: "L2: Empuraan", year: 2025, language: "Malayalam", category: "regional", genres: ["action", "thriller"], tagline: "Mohanlal — Lucifer ka sequel." },
  { id: "marco", title: "Marco", year: 2024, language: "Malayalam", category: "regional", genres: ["action", "thriller"], tagline: "Unni Mukundan ka violent action." },
  { id: "aavesham", title: "Aavesham", year: 2024, language: "Malayalam", category: "regional", genres: ["comedy", "action"], tagline: "Fahadh Faasil ka gangster comedy." },
  { id: "manjummel-boys", title: "Manjummel Boys", year: 2024, language: "Malayalam", category: "regional", genres: ["drama", "thriller"], tagline: "Survival story — Guna caves." },
  { id: "aadujeevitham", title: "Aadujeevitham", year: 2024, language: "Malayalam", category: "regional", genres: ["drama"], tagline: "Prithviraj — The Goat Life." },
  { id: "arm", title: "ARM", year: 2024, language: "Malayalam", category: "regional", genres: ["action", "drama"], tagline: "Tovino Thomas ka fantasy action." },
  { id: "thudarum", title: "Thudarum", year: 2025, language: "Malayalam", category: "regional", genres: ["drama"], tagline: "Mohanlal ki emotional drama." },
  { id: "lokah-chapter-1", title: "Lokah Chapter 1", year: 2025, language: "Malayalam", category: "regional", genres: ["action", "fantasy"], tagline: "Kalyani Priyadarshan ka fantasy action." },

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
  { id: "superman", title: "Superman", year: 2025, language: "English", category: "hollywood", genres: ["action", "scifi"], tagline: "James Gunn ka naya DC universe — David Corenswet." },
  { id: "fantastic-four-first-steps", title: "The Fantastic Four: First Steps", year: 2025, language: "English", category: "hollywood", genres: ["action", "scifi"], tagline: "Marvel ka retro Fantastic Four." },
  { id: "mission-impossible-final-reckoning", title: "Mission: Impossible – The Final Reckoning", year: 2025, language: "English", category: "hollywood", genres: ["action", "thriller"], tagline: "Tom Cruise ka epic finale." },
  { id: "jurassic-world-rebirth", title: "Jurassic World Rebirth", year: 2025, language: "English", category: "hollywood", genres: ["action", "scifi"], tagline: "Scarlett Johansson aur naye dinosaurs." },
  { id: "lilo-and-stitch", title: "Lilo & Stitch", year: 2025, language: "English", category: "hollywood", genres: ["family", "comedy"], tagline: "Disney ka live-action remake." },
  { id: "how-to-train-your-dragon", title: "How to Train Your Dragon", year: 2025, language: "English", category: "hollywood", genres: ["family", "action"], tagline: "Live-action remake of the animated hit." },
  { id: "zootopia-2", title: "Zootopia 2", year: 2025, language: "English", category: "hollywood", genres: ["animation", "comedy"], tagline: "Judy aur Nick ki nayi mystery." },
  { id: "wicked-for-good", title: "Wicked: For Good", year: 2025, language: "English", category: "hollywood", genres: ["musical", "drama"], tagline: "Wicked ka doosra part." },
  { id: "avatar-fire-and-ash", title: "Avatar: Fire and Ash", year: 2025, language: "English", category: "hollywood", genres: ["scifi", "action"], tagline: "James Cameron ka Pandora ka naya chapter." },
  { id: "28-years-later", title: "28 Years Later", year: 2025, language: "English", category: "hollywood", genres: ["horror", "thriller"], tagline: "Zombie horror franchise ki wapsi." },
  { id: "sinners", title: "Sinners", year: 2025, language: "English", category: "hollywood", genres: ["horror", "thriller"], tagline: "Ryan Coogler aur Michael B. Jordan ka vampire horror." },
  { id: "final-destination-bloodlines", title: "Final Destination Bloodlines", year: 2025, language: "English", category: "hollywood", genres: ["horror"], tagline: "Death ka naya, brutal design." },
  { id: "the-conjuring-last-rites", title: "The Conjuring: Last Rites", year: 2025, language: "English", category: "hollywood", genres: ["horror"], tagline: "Warren couple ki aakhri case file." },
  { id: "weapons", title: "Weapons", year: 2025, language: "English", category: "hollywood", genres: ["horror", "thriller"], tagline: "Zach Cregger ka chilling mystery horror." },
  { id: "bring-her-back", title: "Bring Her Back", year: 2025, language: "English", category: "hollywood", genres: ["horror"], tagline: "Talk to Me directors ka naya horror." },
  { id: "f1-the-movie", title: "F1", year: 2025, language: "English", category: "hollywood", genres: ["action", "drama"], tagline: "Brad Pitt ki Formula 1 racing drama." },
  { id: "thunderbolts", title: "Thunderbolts*", year: 2025, language: "English", category: "hollywood", genres: ["action", "scifi"], tagline: "Marvel ke anti-heroes ki team." },
  { id: "captain-america-brave-new-world", title: "Captain America: Brave New World", year: 2025, language: "English", category: "hollywood", genres: ["action", "scifi"], tagline: "Anthony Mackie as the new Captain America." },
  { id: "a-minecraft-movie", title: "A Minecraft Movie", year: 2025, language: "English", category: "hollywood", genres: ["family", "comedy"], tagline: "Jack Black aur Jason Momoa ka blocky adventure." },
  { id: "snow-white", title: "Snow White", year: 2025, language: "English", category: "hollywood", genres: ["family", "musical"], tagline: "Disney ka live-action Snow White." },
  { id: "ballerina", title: "Ballerina", year: 2025, language: "English", category: "hollywood", genres: ["action", "thriller"], tagline: "John Wick universe — Ana de Armas." },
  { id: "karate-kid-legends", title: "Karate Kid: Legends", year: 2025, language: "English", category: "hollywood", genres: ["action", "family"], tagline: "Jackie Chan aur Ralph Macchio." },
  { id: "the-naked-gun", title: "The Naked Gun", year: 2025, language: "English", category: "hollywood", genres: ["comedy"], tagline: "Liam Neeson ki spoof comedy." },
  { id: "nobody-2", title: "Nobody 2", year: 2025, language: "English", category: "hollywood", genres: ["action", "thriller"], tagline: "Bob Odenkirk ka action sequel." },
  { id: "predator-badlands", title: "Predator: Badlands", year: 2025, language: "English", category: "hollywood", genres: ["action", "scifi"], tagline: "Predator universe ka naya chapter." },
  { id: "tron-ares", title: "Tron: Ares", year: 2025, language: "English", category: "hollywood", genres: ["scifi", "action"], tagline: "Jared Leto ka neon sci-fi." },
  { id: "the-running-man", title: "The Running Man", year: 2025, language: "English", category: "hollywood", genres: ["action", "scifi"], tagline: "Edgar Wright ka dystopian thriller." },
  { id: "now-you-see-me-now-you-dont", title: "Now You See Me: Now You Don't", year: 2025, language: "English", category: "hollywood", genres: ["thriller"], tagline: "Magicians ki wapsi." },
  { id: "one-battle-after-another", title: "One Battle After Another", year: 2025, language: "English", category: "hollywood", genres: ["thriller", "drama"], tagline: "Paul Thomas Anderson aur Leonardo DiCaprio." },
  { id: "black-phone-2", title: "Black Phone 2", year: 2025, language: "English", category: "hollywood", genres: ["horror", "thriller"], tagline: "Ethan Hawke ka horror sequel." },
  { id: "materialists", title: "Materialists", year: 2025, language: "English", category: "hollywood", genres: ["drama", "comedy"], tagline: "Celine Song ki modern romance." },
  { id: "caught-stealing", title: "Caught Stealing", year: 2025, language: "English", category: "hollywood", genres: ["thriller", "comedy"], tagline: "Austin Butler ka crime thriller." },
  { id: "roofman", title: "Roofman", year: 2025, language: "English", category: "hollywood", genres: ["drama", "comedy"], tagline: "Channing Tatum ki true-crime story." },
  { id: "eddington", title: "Eddington", year: 2025, language: "English", category: "hollywood", genres: ["drama", "comedy"], tagline: "Ari Aster ka dark satire." },
  { id: "the-life-of-chuck", title: "The Life of Chuck", year: 2025, language: "English", category: "hollywood", genres: ["drama"], tagline: "Stephen King adaptation — Mike Flanagan." },
  { id: "wake-up-dead-man", title: "Wake Up Dead Man", year: 2025, language: "English", category: "hollywood", genres: ["thriller", "drama"], tagline: "Knives Out mystery — Daniel Craig." },

  // ---------------- Bollywood 2026–2027 ----------------
  { id: "ramayana-part-1", title: "Ramayana: Part 1", year: 2026, language: "Hindi", category: "bollywood", genres: ["action", "drama"], tagline: "Nitesh Tiwari ka epic — Ranbir Kapoor as Ram." },
  { id: "king", title: "King", year: 2026, language: "Hindi", category: "bollywood", genres: ["action", "thriller"], tagline: "Shah Rukh Khan aur Suhana Khan ka action thriller." },
  { id: "love-and-war", title: "Love & War", year: 2026, language: "Hindi", category: "bollywood", genres: ["drama", "romance"], tagline: "Bhansali, Ranbir, Alia aur Vicky." },
  { id: "alpha", title: "Alpha", year: 2026, language: "Hindi", category: "bollywood", genres: ["action", "thriller"], tagline: "YRF spy universe — Alia Bhatt aur Sharvari." },
  { id: "tiger-vs-pathaan", title: "Tiger vs Pathaan", year: 2026, language: "Hindi", category: "bollywood", genres: ["action", "thriller"], tagline: "Salman vs SRK — spy universe clash." },
  { id: "border-2", title: "Border 2", year: 2026, language: "Hindi", category: "bollywood", genres: ["action", "drama"], tagline: "Sunny Deol ki war drama ka sequel." },
  { id: "welcome-to-the-jungle", title: "Welcome to the Jungle", year: 2026, language: "Hindi", category: "bollywood", genres: ["comedy"], tagline: "Anees Bazmee ki comedy." },
  { id: "brahmastra-part-two", title: "Brahmastra Part Two", year: 2026, language: "Hindi", category: "bollywood", genres: ["fantasy", "action"], tagline: "Ayan Mukerji ki Astraverse saga." },
  { id: "krrish-4", title: "Krrish 4", year: 2026, language: "Hindi", category: "bollywood", genres: ["action", "scifi"], tagline: "Hrithik Roshan as superhero Krrish." },
  { id: "dhoom-4", title: "Dhoom 4", year: 2026, language: "Hindi", category: "bollywood", genres: ["action", "thriller"], tagline: "YRF ki bike-heist franchise." },
  { id: "don-3", title: "Don 3", year: 2026, language: "Hindi", category: "bollywood", genres: ["action", "thriller"], tagline: "Ranveer Singh as the new Don." },

  // ---------------- Regional 2026–2027 ----------------
  { id: "salaar-part-2", title: "Salaar: Part 2 – Shouryanga Parvam", year: 2026, language: "Telugu", category: "regional", genres: ["action", "drama"], tagline: "Prabhas aur Prithviraj ka clash." },
  { id: "kalki-2898-ad-part-2", title: "Kalki 2898 AD: Part 2", year: 2026, language: "Telugu", category: "regional", genres: ["action", "scifi"], tagline: "Prabhas ki sci-fi epic ka next part." },
  { id: "pushpa-3", title: "Pushpa 3: The Rampage", year: 2026, language: "Telugu", category: "regional", genres: ["action", "drama"], tagline: "Allu Arjun ka wildfire finale." },
  { id: "devara-part-2", title: "Devara: Part 2", year: 2026, language: "Telugu", category: "regional", genres: ["action", "drama"], tagline: "Jr NTR ka coastal saga." },
  { id: "spirit", title: "Spirit", year: 2026, language: "Telugu", category: "regional", genres: ["action", "drama"], tagline: "Prabhas aur Sandeep Reddy Vanga." },
  { id: "varanasi", title: "Varanasi", year: 2026, language: "Telugu", category: "regional", genres: ["action", "fantasy"], tagline: "Rajamouli aur Mahesh Babu ka epic." },
  { id: "peddi", title: "Peddi", year: 2026, language: "Telugu", category: "regional", genres: ["action", "drama"], tagline: "Ram Charan ka rural action." },
  { id: "they-call-him-og", title: "They Call Him OG", year: 2026, language: "Telugu", category: "regional", genres: ["action"], tagline: "Pawan Kalyan ka gangster action." },
  { id: "jana-nayagan", title: "Jana Nayagan", year: 2026, language: "Tamil", category: "regional", genres: ["action", "drama"], tagline: "Vijay ki aakhri film." },
  { id: "parasakthi", title: "Parasakthi", year: 2026, language: "Tamil", category: "regional", genres: ["drama", "action"], tagline: "Sudha Kongara aur Sivakarthikeyan." },
  { id: "kantara-chapter-2", title: "Kantara: Chapter 2", year: 2026, language: "Kannada", category: "regional", genres: ["action", "drama"], tagline: "Rishab Shetty ka prequel saga." },
  { id: "baahubali-the-eternal-war", title: "Baahubali: The Eternal War", year: 2026, language: "Telugu", category: "regional", genres: ["animation", "action"], tagline: "Baahubali ki animated epic." },
  { id: "mahavatar-narsimha", title: "Mahavatar Narsimha", year: 2025, language: "Telugu", category: "regional", genres: ["animation", "drama"], tagline: "India ki animated mythological hit." },
  { id: "kubera", title: "Kubera", year: 2025, language: "Telugu", category: "regional", genres: ["drama", "thriller"], tagline: "Dhanush aur Sekhar Kammula." },
  { id: "akhanda-2", title: "Akhanda 2", year: 2025, language: "Telugu", category: "regional", genres: ["action", "drama"], tagline: "Balakrishna ka mass action." },

  // ---------------- Hollywood 2026–2027 ----------------
  { id: "avengers-doomsday", title: "Avengers: Doomsday", year: 2026, language: "English", category: "hollywood", genres: ["action", "scifi"], tagline: "Robert Downey Jr. as Doctor Doom — Marvel ka next big event." },
  { id: "the-mandalorian-and-grogu", title: "The Mandalorian & Grogu", year: 2026, language: "English", category: "hollywood", genres: ["action", "scifi"], tagline: "Star Wars ka pehla big-screen Mandalorian adventure." },
  { id: "toy-story-5", title: "Toy Story 5", year: 2026, language: "English", category: "hollywood", genres: ["animation", "family"], tagline: "Woody, Buzz aur gang ki nayi kahani." },
  { id: "minions-3", title: "Minions 3", year: 2026, language: "English", category: "hollywood", genres: ["animation", "comedy"], tagline: "Minions ka naya chaotic adventure." },
  { id: "super-mario-galaxy-movie", title: "The Super Mario Galaxy Movie", year: 2026, language: "English", category: "hollywood", genres: ["animation", "family"], tagline: "Mario ka galaxy-spanning sequel." },
  { id: "mortal-kombat-ii", title: "Mortal Kombat II", year: 2026, language: "English", category: "hollywood", genres: ["action", "fantasy"], tagline: "Tournament ka brutal next round." },
  { id: "scream-7", title: "Scream 7", year: 2026, language: "English", category: "hollywood", genres: ["horror", "thriller"], tagline: "Ghostface ki wapsi." },
  { id: "28-years-later-bone-temple", title: "28 Years Later: The Bone Temple", year: 2026, language: "English", category: "hollywood", genres: ["horror", "thriller"], tagline: "Zombie saga ka next chapter." },
  { id: "the-odyssey", title: "The Odyssey", year: 2026, language: "English", category: "hollywood", genres: ["drama", "action"], tagline: "Christopher Nolan ka epic Greek myth." },
  { id: "spider-man-brand-new-day", title: "Spider-Man: Brand New Day", year: 2026, language: "English", category: "hollywood", genres: ["action", "scifi"], tagline: "Tom Holland ka naya Spider-Man chapter." },
  { id: "dune-part-three", title: "Dune: Part Three", year: 2026, language: "English", category: "hollywood", genres: ["scifi", "action"], tagline: "Paul Atreides ki saga ka finale." },
  { id: "michael", title: "Michael", year: 2026, language: "English", category: "hollywood", genres: ["drama", "musical"], tagline: "Michael Jackson ki biopic." },
  { id: "hunger-games-sunrise-on-the-reaping", title: "The Hunger Games: Sunrise on the Reaping", year: 2026, language: "English", category: "hollywood", genres: ["action", "scifi"], tagline: "Haymitch ki origin story." },
  { id: "project-hail-mary", title: "Project Hail Mary", year: 2026, language: "English", category: "hollywood", genres: ["scifi", "drama"], tagline: "Ryan Gosling ki space survival." },
  { id: "moana-2026", title: "Moana", year: 2026, language: "English", category: "hollywood", genres: ["family", "musical"], tagline: "Disney ka live-action Moana." },
  { id: "street-fighter", title: "Street Fighter", year: 2026, language: "English", category: "hollywood", genres: ["action"], tagline: "Legendary game ka live-action." },
  { id: "masters-of-the-universe", title: "Masters of the Universe", year: 2026, language: "English", category: "hollywood", genres: ["action", "fantasy"], tagline: "He-Man ki big-screen wapsi." },
  { id: "devil-wears-prada-2", title: "The Devil Wears Prada 2", year: 2026, language: "English", category: "hollywood", genres: ["comedy", "drama"], tagline: "Miranda Priestly ki wapsi." },
  { id: "shrek-5", title: "Shrek 5", year: 2026, language: "English", category: "hollywood", genres: ["animation", "comedy"], tagline: "Shrek, Fiona aur Donkey ki wapsi." },
  { id: "ice-age-boiling-point", title: "Ice Age: Boiling Point", year: 2026, language: "English", category: "hollywood", genres: ["animation", "family"], tagline: "Ice Age ka naya adventure." },
  { id: "the-bride", title: "The Bride!", year: 2026, language: "English", category: "hollywood", genres: ["horror", "drama"], tagline: "Frankenstein ki Bride — Maggie Gyllenhaal." },
  { id: "five-nights-at-freddys-2", title: "Five Nights at Freddy's 2", year: 2025, language: "English", category: "hollywood", genres: ["horror"], tagline: "Animatronics ka horror sequel." },
  { id: "avengers-secret-wars", title: "Avengers: Secret Wars", year: 2027, language: "English", category: "hollywood", genres: ["action", "scifi"], tagline: "Multiverse saga ka grand finale." },
  { id: "the-batman-part-ii", title: "The Batman Part II", year: 2027, language: "English", category: "hollywood", genres: ["action", "thriller"], tagline: "Robert Pattinson ka Batman sequel." },
  { id: "spider-man-beyond-the-spider-verse", title: "Spider-Man: Beyond the Spider-Verse", year: 2027, language: "English", category: "hollywood", genres: ["animation", "action"], tagline: "Miles Morales ki trilogy ka end." },
  { id: "sonic-the-hedgehog-4", title: "Sonic the Hedgehog 4", year: 2027, language: "English", category: "hollywood", genres: ["action", "family"], tagline: "Sonic ka naya speed adventure." },
  { id: "star-wars-starfighter", title: "Star Wars: Starfighter", year: 2027, language: "English", category: "hollywood", genres: ["action", "scifi"], tagline: "Naya Star Wars era." },
  { id: "fast-x-part-2", title: "Fast X: Part 2", year: 2027, language: "English", category: "hollywood", genres: ["action"], tagline: "Fast saga ka finale." },
  { id: "frozen-3", title: "Frozen 3", year: 2027, language: "English", category: "hollywood", genres: ["animation", "family"], tagline: "Elsa aur Anna ki wapsi." },

  // ---------------- 2025–2027 latest & upcoming (verified) ----------------
  { id: "jaat-2025", title: "Jaat", year: 2025, language: "Hindi", category: "bollywood", genres: ["action", "drama"], tagline: "Jaat (2025) — trailer aur where-to-watch links." },
  { id: "bhool-chuk-maaf", title: "Bhool Chuk Maaf", year: 2025, language: "Hindi", category: "bollywood", genres: ["comedy", "drama"], tagline: "Bhool Chuk Maaf (2025) — trailer aur where-to-watch links." },
  { id: "param-sundari", title: "Param Sundari", year: 2025, language: "Hindi", category: "bollywood", genres: ["romance", "comedy"], tagline: "Param Sundari (2025) — trailer aur where-to-watch links." },
  { id: "tere-ishk-mein", title: "Tere Ishk Mein", year: 2025, language: "Hindi", category: "bollywood", genres: ["romance", "drama"], tagline: "Tere Ishk Mein (2025) — trailer aur where-to-watch links." },
  { id: "dhurandhar", title: "Dhurandhar", year: 2025, language: "Hindi", category: "bollywood", genres: ["action", "thriller"], tagline: "Dhurandhar (2025) — trailer aur where-to-watch links." },
  { id: "mastiii-4", title: "Mastiii 4", year: 2025, language: "Hindi", category: "bollywood", genres: ["comedy"], tagline: "Mastiii 4 (2025) — trailer aur where-to-watch links." },
  { id: "ek-deewane-ki-deewaniyat", title: "Ek Deewane Ki Deewaniyat", year: 2025, language: "Hindi", category: "bollywood", genres: ["romance", "drama"], tagline: "Ek Deewane Ki Deewaniyat (2025) — trailer aur where-to-watch links." },
  { id: "the-diplomat-2025", title: "The Diplomat", year: 2025, language: "Hindi", category: "bollywood", genres: ["thriller", "drama"], tagline: "The Diplomat (2025) — trailer aur where-to-watch links." },
  { id: "aap-jaisa-koi-2025", title: "Aap Jaisa Koi", year: 2025, language: "Hindi", category: "bollywood", genres: ["comedy", "romance"], tagline: "Aap Jaisa Koi (2025) — trailer aur where-to-watch links." },
  { id: "sankranthiki-vasthunam", title: "Sankranthiki Vasthunam", year: 2025, language: "Telugu", category: "regional", genres: ["action", "comedy"], tagline: "Sankranthiki Vasthunam (2025) — trailer aur where-to-watch links." },
  { id: "thandel", title: "Thandel", year: 2025, language: "Telugu", category: "regional", genres: ["drama", "romance"], tagline: "Thandel (2025) — trailer aur where-to-watch links." },
  { id: "hari-hara-veera-mallu", title: "Hari Hara Veera Mallu", year: 2025, language: "Telugu", category: "regional", genres: ["action", "drama"], tagline: "Hari Hara Veera Mallu (2025) — trailer aur where-to-watch links." },
  { id: "robinhood-2025", title: "Robinhood", year: 2025, language: "Telugu", category: "regional", genres: ["action", "comedy"], tagline: "Robinhood (2025) — trailer aur where-to-watch links." },
  { id: "odela-2", title: "Odela 2", year: 2025, language: "Telugu", category: "regional", genres: ["action", "thriller"], tagline: "Odela 2 (2025) — trailer aur where-to-watch links." },
  { id: "court-2025", title: "Court", year: 2025, language: "Telugu", category: "regional", genres: ["drama"], tagline: "Court (2025) — trailer aur where-to-watch links." },
  { id: "ground-zero-2025", title: "Ground Zero", year: 2025, language: "Hindi", category: "bollywood", genres: ["action", "thriller"], tagline: "Ground Zero (2025) — trailer aur where-to-watch links." },
  { id: "dangerous-animals", title: "Dangerous Animals", year: 2025, language: "English", category: "hollywood", genres: ["horror", "thriller"], tagline: "Dangerous Animals (2025) — trailer aur where-to-watch links." },
  { id: "the-monkey-2025", title: "The Monkey", year: 2025, language: "English", category: "hollywood", genres: ["horror"], tagline: "The Monkey (2025) — trailer aur where-to-watch links." },
  { id: "companion-2025", title: "Companion", year: 2025, language: "English", category: "hollywood", genres: ["horror", "scifi"], tagline: "Companion (2025) — trailer aur where-to-watch links." },
  { id: "heart-eyes", title: "Heart Eyes", year: 2025, language: "English", category: "hollywood", genres: ["horror", "comedy"], tagline: "Heart Eyes (2025) — trailer aur where-to-watch links." },
  { id: "novocaine-2025", title: "Novocaine", year: 2025, language: "English", category: "hollywood", genres: ["action", "comedy"], tagline: "Novocaine (2025) — trailer aur where-to-watch links." },
  { id: "a-working-man", title: "A Working Man", year: 2025, language: "English", category: "hollywood", genres: ["action", "thriller"], tagline: "A Working Man (2025) — trailer aur where-to-watch links." },
  { id: "death-of-a-unicorn", title: "Death of a Unicorn", year: 2025, language: "English", category: "hollywood", genres: ["horror", "comedy"], tagline: "Death of a Unicorn (2025) — trailer aur where-to-watch links." },
  { id: "the-amateur-2025", title: "The Amateur", year: 2025, language: "English", category: "hollywood", genres: ["action", "thriller"], tagline: "The Amateur (2025) — trailer aur where-to-watch links." },
  { id: "until-dawn-2025", title: "Until Dawn", year: 2025, language: "English", category: "hollywood", genres: ["horror"], tagline: "Until Dawn (2025) — trailer aur where-to-watch links." },
  { id: "accountant-2", title: "The Accountant 2", year: 2025, language: "English", category: "hollywood", genres: ["action", "thriller"], tagline: "The Accountant 2 (2025) — trailer aur where-to-watch links." },
  { id: "mickey-17", title: "Mickey 17", year: 2025, language: "English", category: "hollywood", genres: ["scifi", "comedy"], tagline: "Mickey 17 (2025) — trailer aur where-to-watch links." },
  { id: "wolf-man-2025", title: "Wolf Man", year: 2025, language: "English", category: "hollywood", genres: ["horror"], tagline: "Wolf Man (2025) — trailer aur where-to-watch links." },
  { id: "flight-risk", title: "Flight Risk", year: 2025, language: "English", category: "hollywood", genres: ["action", "thriller"], tagline: "Flight Risk (2025) — trailer aur where-to-watch links." },
  { id: "dog-man-2025", title: "Dog Man", year: 2025, language: "English", category: "hollywood", genres: ["animation", "comedy"], tagline: "Dog Man (2025) — trailer aur where-to-watch links." },
  { id: "bridget-jones-mad-about-the-boy", title: "Bridget Jones: Mad About the Boy", year: 2025, language: "English", category: "hollywood", genres: ["romance", "comedy"], tagline: "Bridget Jones: Mad About the Boy (2025) — trailer aur where-to-watch links." },
  { id: "the-gorge", title: "The Gorge", year: 2025, language: "English", category: "hollywood", genres: ["action", "scifi"], tagline: "The Gorge (2025) — trailer aur where-to-watch links." },
  { id: "havoc-2025", title: "Havoc", year: 2025, language: "English", category: "hollywood", genres: ["action", "thriller"], tagline: "Havoc (2025) — trailer aur where-to-watch links." },
  { id: "fountain-of-youth", title: "Fountain of Youth", year: 2025, language: "English", category: "hollywood", genres: ["action", "adventure"], tagline: "Fountain of Youth (2025) — trailer aur where-to-watch links." },
  { id: "old-guard-2", title: "The Old Guard 2", year: 2025, language: "English", category: "hollywood", genres: ["action", "fantasy"], tagline: "The Old Guard 2 (2025) — trailer aur where-to-watch links." },
  { id: "happy-gilmore-2", title: "Happy Gilmore 2", year: 2025, language: "English", category: "hollywood", genres: ["comedy"], tagline: "Happy Gilmore 2 (2025) — trailer aur where-to-watch links." },
  { id: "smashing-machine", title: "The Smashing Machine", year: 2025, language: "English", category: "hollywood", genres: ["drama"], tagline: "The Smashing Machine (2025) — trailer aur where-to-watch links." },
  { id: "him-2025", title: "Him", year: 2025, language: "English", category: "hollywood", genres: ["horror", "thriller"], tagline: "Him (2025) — trailer aur where-to-watch links." },
  { id: "good-fortune-2025", title: "Good Fortune", year: 2025, language: "English", category: "hollywood", genres: ["comedy"], tagline: "Good Fortune (2025) — trailer aur where-to-watch links." },
  { id: "freakier-friday", title: "Freakier Friday", year: 2025, language: "English", category: "hollywood", genres: ["comedy", "family"], tagline: "Freakier Friday (2025) — trailer aur where-to-watch links." },
  { id: "kpop-demon-hunters", title: "KPop Demon Hunters", year: 2025, language: "English", category: "hollywood", genres: ["animation", "action"], tagline: "KPop Demon Hunters (2025) — trailer aur where-to-watch links." },
  { id: "elio-2025", title: "Elio", year: 2025, language: "English", category: "hollywood", genres: ["animation", "family"], tagline: "Elio (2025) — trailer aur where-to-watch links." },
  { id: "bad-guys-2", title: "The Bad Guys 2", year: 2025, language: "English", category: "hollywood", genres: ["animation", "comedy"], tagline: "The Bad Guys 2 (2025) — trailer aur where-to-watch links." },
  { id: "together-2025", title: "Together", year: 2025, language: "English", category: "hollywood", genres: ["horror", "romance"], tagline: "Together (2025) — trailer aur where-to-watch links." },
  { id: "nuremberg-2025", title: "Nuremberg", year: 2025, language: "English", category: "hollywood", genres: ["drama"], tagline: "Nuremberg (2025) — trailer aur where-to-watch links." },
  { id: "hamnet", title: "Hamnet", year: 2025, language: "English", category: "hollywood", genres: ["drama"], tagline: "Hamnet (2025) — trailer aur where-to-watch links." },
  { id: "after-the-hunt", title: "After the Hunt", year: 2025, language: "English", category: "hollywood", genres: ["drama", "thriller"], tagline: "After the Hunt (2025) — trailer aur where-to-watch links." },
  { id: "thursday-murder-club", title: "The Thursday Murder Club", year: 2025, language: "English", category: "hollywood", genres: ["comedy", "mystery"], tagline: "The Thursday Murder Club (2025) — trailer aur where-to-watch links." },
  { id: "marty-supreme", title: "Marty Supreme", year: 2025, language: "English", category: "hollywood", genres: ["drama"], tagline: "Marty Supreme (2025) — trailer aur where-to-watch links." },
  { id: "the-housemaid", title: "The Housemaid", year: 2025, language: "English", category: "hollywood", genres: ["thriller"], tagline: "The Housemaid (2025) — trailer aur where-to-watch links." },
  { id: "song-sung-blue", title: "Song Sung Blue", year: 2025, language: "English", category: "hollywood", genres: ["drama", "musical"], tagline: "Song Sung Blue (2025) — trailer aur where-to-watch links." },
  { id: "anaconda-2025", title: "Anaconda", year: 2025, language: "English", category: "hollywood", genres: ["comedy", "action"], tagline: "Anaconda (2025) — trailer aur where-to-watch links." },
  { id: "spongebob-search-for-squarepants", title: "The SpongeBob Movie: Search for SquarePants", year: 2025, language: "English", category: "hollywood", genres: ["animation", "comedy"], tagline: "The SpongeBob Movie: Search for SquarePants (2025) — trailer aur where-to-watch links." },
  { id: "train-dreams", title: "Train Dreams", year: 2025, language: "English", category: "hollywood", genres: ["drama"], tagline: "Train Dreams (2025) — trailer aur where-to-watch links." },
  { id: "jay-kelly", title: "Jay Kelly", year: 2025, language: "English", category: "hollywood", genres: ["drama", "comedy"], tagline: "Jay Kelly (2025) — trailer aur where-to-watch links." },
  { id: "supergirl-2026", title: "Supergirl", year: 2026, language: "English", category: "hollywood", genres: ["action", "scifi"], tagline: "Supergirl (2026) — trailer aur where-to-watch links." },
  { id: "resident-evil-2026", title: "Resident Evil", year: 2026, language: "English", category: "hollywood", genres: ["horror", "action"], tagline: "Resident Evil (2026) — trailer aur where-to-watch links." },
  { id: "the-mummy-2026", title: "The Mummy", year: 2026, language: "English", category: "hollywood", genres: ["horror", "action"], tagline: "The Mummy (2026) — trailer aur where-to-watch links." },
  { id: "the-dog-stars", title: "The Dog Stars", year: 2026, language: "English", category: "hollywood", genres: ["scifi", "drama"], tagline: "The Dog Stars (2026) — trailer aur where-to-watch links." },
  { id: "wuthering-heights-2026", title: "Wuthering Heights", year: 2026, language: "English", category: "hollywood", genres: ["drama", "romance"], tagline: "Wuthering Heights (2026) — trailer aur where-to-watch links." },
  { id: "cat-in-the-hat-2026", title: "The Cat in the Hat", year: 2026, language: "English", category: "hollywood", genres: ["animation", "family"], tagline: "The Cat in the Hat (2026) — trailer aur where-to-watch links." },
  { id: "hoppers-2026", title: "Hoppers", year: 2026, language: "English", category: "hollywood", genres: ["animation", "family"], tagline: "Hoppers (2026) — trailer aur where-to-watch links." },
  { id: "angry-birds-3", title: "The Angry Birds Movie 3", year: 2026, language: "English", category: "hollywood", genres: ["animation", "comedy"], tagline: "The Angry Birds Movie 3 (2026) — trailer aur where-to-watch links." },
  { id: "paw-patrol-dino-movie", title: "PAW Patrol: The Dino Movie", year: 2026, language: "English", category: "hollywood", genres: ["animation", "family"], tagline: "PAW Patrol: The Dino Movie (2026) — trailer aur where-to-watch links." },
  { id: "legend-of-aang", title: "The Legend of Aang: The Last Airbender", year: 2026, language: "English", category: "hollywood", genres: ["animation", "action"], tagline: "The Legend of Aang: The Last Airbender (2026) — trailer aur where-to-watch links." },
  { id: "practical-magic-2", title: "Practical Magic 2", year: 2026, language: "English", category: "hollywood", genres: ["fantasy", "romance"], tagline: "Practical Magic 2 (2026) — trailer aur where-to-watch links." },
  { id: "godzilla-x-kong-3", title: "Godzilla x Kong: Supernova", year: 2027, language: "English", category: "hollywood", genres: ["action", "scifi"], tagline: "Godzilla x Kong: Supernova (2027) — trailer aur where-to-watch links." },
  { id: "minecraft-movie-2", title: "A Minecraft Movie 2", year: 2027, language: "English", category: "hollywood", genres: ["adventure", "family"], tagline: "A Minecraft Movie 2 (2027) — trailer aur where-to-watch links." },
  { id: "paddington-in-peru", title: "Paddington in Peru", year: 2024, language: "English", category: "hollywood", genres: ["family", "comedy"], tagline: "Paddington in Peru (2024) — trailer aur where-to-watch links." },
  { id: "smurfs-2025", title: "Smurfs", year: 2025, language: "English", category: "hollywood", genres: ["animation", "family"], tagline: "Smurfs (2025) — trailer aur where-to-watch links." },
  { id: "bad-fairies", title: "Bad Fairies", year: 2026, language: "English", category: "hollywood", genres: ["animation", "comedy"], tagline: "Bad Fairies (2026) — trailer aur where-to-watch links." },
  { id: "avengers-endgame-encore", title: "Avengers: Endgame: Encore", year: 2026, language: "English", category: "hollywood", genres: ["action", "scifi"], tagline: "Endgame ka 2026 re-release — bade screen par." },
];

export function filterTrending(filter: TrendingFilter): TrendingFilm[] {
  if (filter === "all") return TRENDING_FILMS;
  if (filter === "bollywood" || filter === "hollywood" || filter === "regional") {
    return TRENDING_FILMS.filter((f) => f.category === filter);
  }
  return TRENDING_FILMS.filter((f) => f.genres.includes(filter));
}

export function whereToWatchUrl(title: string): string {
  return goUrl("justwatch", title, "trending_where_to_watch");
}

export function trailerUrl(title: string, year: number): string {
  return goUrl("youtube", `${title} ${year} official trailer`, "trending_trailer");
}

export function ticketsUrl(title: string): string {
  return goUrl("bookmyshow", title, "trending_tickets");
}

export function posterHue(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 360;
  return h;
}
