import type { MetadataRoute } from "next";
import { siteUrl as base } from "@/lib/site";
import { FAMOUS_FILMS } from "@/lib/classics";
import { TRENDING_FILMS } from "@/lib/trending";
import { trendingPoster } from "@/lib/trending-posters";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${base}/films`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/reels`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/trending`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/films/where-to-watch`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/app`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/pricing`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/advertise`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  const filmPages: MetadataRoute.Sitemap = FAMOUS_FILMS.map((film) => ({
    url: `${base}/films/${encodeURIComponent(film.id)}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const trendingPages: MetadataRoute.Sitemap = TRENDING_FILMS.filter((film) =>
    trendingPoster(film.id),
  ).map((film) => ({
    url: `${base}/trending/${film.id}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.5,
  }));

  return [...pages, ...filmPages, ...trendingPages];
}
