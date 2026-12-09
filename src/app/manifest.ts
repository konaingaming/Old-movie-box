import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ULTRA DOWNLOAD PRO — Free Films & Media Guide",
    short_name: "ULTRA DOWNLOAD",
    description:
      "Stream free public-domain and Creative Commons films, plus a clear guide to media platforms and legal downloads. Bilingual and mobile-first.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#040704",
    theme_color: "#040704",
    categories: ["entertainment", "utilities", "productivity"],
    icons: [
      {
        src: "/pwa-icon/192",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/pwa-icon/512",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/pwa-icon/512",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Watch free films",
        short_name: "Films",
        url: "/films",
      },
      {
        name: "Browse platforms",
        short_name: "Platforms",
        url: "/#platforms",
      },
      {
        name: "Download passes",
        short_name: "Passes",
        url: "/pricing",
      },
    ],
  };
}
