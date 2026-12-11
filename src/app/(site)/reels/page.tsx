import type { Metadata } from "next";
import { FAMOUS_FILMS, classicPoster } from "@/lib/classics";
import { ReelsFeed, type ReelFilm } from "@/components/reels-feed";

export const metadata: Metadata = {
  title: "Reels — Swipe & Watch Free Classic Films",
  description:
    "A full-screen, swipeable feed of world-famous public-domain films. Tap to play instantly — no sign-up, completely free and legal.",
  alternates: { canonical: "/reels" },
};

export default function ReelsPage() {
  const films: ReelFilm[] = FAMOUS_FILMS.slice(0, 14).map((film) => ({
    id: film.id,
    title: film.title,
    year: film.year,
    director: film.director,
    country: film.country,
    genre: film.genre,
    blurb: film.blurb,
    poster: classicPoster(film.id),
    embedUrl: `https://archive.org/embed/${encodeURIComponent(film.id)}`,
    href: `/films/${encodeURIComponent(film.id)}`,
  }));

  return <ReelsFeed films={films} />;
}
