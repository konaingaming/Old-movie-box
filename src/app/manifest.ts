import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ULTRA DOWNLOAD PRO — All-in-One Video Downloader",
    short_name: "ULTRA DOWNLOAD",
    description:
      "Analyze video links, download authorized media and keep track of your history. Mobile-first, bilingual and free to use.",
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
        name: "Analyze a link",
        short_name: "Analyze",
        url: "/#top",
      },
      {
        name: "Download passes",
        short_name: "Passes",
        url: "/pricing",
      },
    ],
  };
}
