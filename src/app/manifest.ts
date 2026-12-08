import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ULTRA DOWNLOAD PRO — Media Platform Guide",
    short_name: "ULTRA DOWNLOAD",
    description:
      "A clear guide to major media platforms and legal, free downloads. Mobile-first, bilingual and free to use.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#040704",
    theme_color: "#040704",
    categories: ["utilities", "entertainment", "productivity"],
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
