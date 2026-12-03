export type PlatformSlug =
  | "youtube"
  | "facebook"
  | "instagram"
  | "tiktok"
  | "x"
  | "pinterest"
  | "reddit"
  | "vimeo"
  | "dailymotion"
  | "wikimedia"
  | "archive"
  | "direct";

export type DownloadPolicy = "permitted" | "restricted" | "authorized_only";

export interface PlatformDef {
  slug: PlatformSlug;
  name: string;
  brandColor: string;
  policy: DownloadPolicy;
  policyNote: string;
  hosts: string[];
  oembed?: (url: string) => string;
  featured: boolean;
}

export const PLATFORMS: PlatformDef[] = [
  {
    slug: "youtube",
    name: "YouTube",
    brandColor: "#ff0033",
    policy: "restricted",
    policyNote:
      "YouTube's Terms of Service do not allow third-party downloads. Use YouTube Premium's official offline feature to save videos for offline viewing.",
    hosts: ["youtube.com", "youtu.be", "m.youtube.com", "music.youtube.com"],
    oembed: (url) =>
      `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}`,
    featured: true,
  },
  {
    slug: "facebook",
    name: "Facebook",
    brandColor: "#1877f2",
    policy: "restricted",
    policyNote:
      "Facebook only permits downloads through its own tools. Connecting a Meta app with an access token is required for authorized media access, and third-party downloads are not permitted.",
    hosts: ["facebook.com", "fb.watch", "m.facebook.com", "web.facebook.com"],
    featured: true,
  },
  {
    slug: "instagram",
    name: "Instagram",
    brandColor: "#e1306c",
    policy: "restricted",
    policyNote:
      "Instagram does not allow third-party downloading. Use Instagram's own save feature or the creator's official link to access their content.",
    hosts: ["instagram.com", "instagr.am"],
    featured: true,
  },
  {
    slug: "tiktok",
    name: "TikTok",
    brandColor: "#25f4ee",
    policy: "restricted",
    policyNote:
      "TikTok's Terms prohibit third-party downloads. Creators can enable the in-app download option — use TikTok's official save button for content that allows it.",
    hosts: ["tiktok.com", "vm.tiktok.com", "vt.tiktok.com"],
    oembed: (url) =>
      `https://www.tiktok.com/oembed?url=${encodeURIComponent(url)}`,
    featured: true,
  },
  {
    slug: "x",
    name: "X (Twitter)",
    brandColor: "#e7e9ea",
    policy: "restricted",
    policyNote:
      "X does not offer a public download API. Saving media is only possible through X's own tools for content you have rights to.",
    hosts: ["x.com", "twitter.com", "t.co", "mobile.twitter.com"],
    oembed: (url) =>
      `https://publish.twitter.com/oembed?omit_script=1&dnt=true&url=${encodeURIComponent(url)}`,
    featured: true,
  },
  {
    slug: "pinterest",
    name: "Pinterest",
    brandColor: "#e60023",
    policy: "restricted",
    policyNote:
      "Pinterest videos can only be saved through Pinterest's own tools. Third-party video downloading is not permitted.",
    hosts: ["pinterest.com", "pin.it", "www.pinterest.co.uk", "pinterest.co.uk"],
    oembed: (url) =>
      `https://www.pinterest.com/oembed.json?url=${encodeURIComponent(url)}`,
    featured: true,
  },
  {
    slug: "reddit",
    name: "Reddit",
    brandColor: "#ff4500",
    policy: "permitted",
    policyNote:
      "Public Reddit-hosted videos are resolved directly from Reddit's public API. Only download media you own or have permission to use.",
    hosts: ["reddit.com", "redd.it", "old.reddit.com", "www.reddit.com"],
    oembed: (url) =>
      `https://www.reddit.com/oembed?url=${encodeURIComponent(url)}`,
    featured: true,
  },
  {
    slug: "vimeo",
    name: "Vimeo",
    brandColor: "#1ab7ea",
    policy: "authorized_only",
    policyNote:
      "Vimeo downloads are served only when the video owner has enabled downloads and an authorized Vimeo API token is configured.",
    hosts: ["vimeo.com", "player.vimeo.com"],
    oembed: (url) =>
      `https://vimeo.com/api/oembed.json?url=${encodeURIComponent(url)}`,
    featured: true,
  },
  {
    slug: "dailymotion",
    name: "Dailymotion",
    brandColor: "#0a0a0a",
    policy: "restricted",
    policyNote:
      "Dailymotion's API requires partner credentials for media access. Third-party downloading is not permitted without authorization.",
    hosts: ["dailymotion.com", "dai.ly"],
    oembed: (url) =>
      `https://www.dailymotion.com/services/oembed?format=json&url=${encodeURIComponent(url)}`,
    featured: true,
  },
  {
    slug: "wikimedia",
    name: "Wikimedia Commons",
    brandColor: "#006699",
    policy: "permitted",
    policyNote:
      "Wikimedia Commons hosts freely licensed media. Original files and official transcodes are downloadable directly from Wikimedia's public servers.",
    hosts: ["commons.wikimedia.org", "upload.wikimedia.org"],
    featured: true,
  },
  {
    slug: "archive",
    name: "Internet Archive",
    brandColor: "#000000",
    policy: "authorized_only",
    policyNote:
      "Internet Archive items expose their files through a public metadata API. Only download items you have the rights to use.",
    hosts: ["archive.org", "www.archive.org"],
    featured: true,
  },
];

export const DIRECT_PLATFORM: PlatformDef = {  slug: "direct",
  name: "Direct media link",
  brandColor: "#39ff14",
  policy: "permitted",
  policyNote:
    "Direct media files are fetched from the source server. Only download files you are allowed to access.",
  hosts: [],
  featured: false,
};

const MEDIA_EXT =
  /\.(mp4|webm|mov|m4v|ogv|mkv|avi|flv|3gp|m4a|mp3|aac|wav|ogg|opus)(\?.*)?$/i;

function hostMatches(hostname: string, host: string) {
  const clean = hostname.replace(/^www\./, "").toLowerCase();
  const target = host.replace(/^www\./, "").toLowerCase();
  return clean === target || clean.endsWith(`.${target}`);
}

export function detectPlatform(rawUrl: string): PlatformDef | null {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return null;
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;

  for (const platform of PLATFORMS) {
    if (platform.hosts.some((host) => hostMatches(parsed.hostname, host))) {
      return platform;
    }
  }
  if (MEDIA_EXT.test(parsed.pathname)) return DIRECT_PLATFORM;
  return null;
}

export function isDirectMedia(url: string) {
  try {
    return MEDIA_EXT.test(new URL(url).pathname);
  } catch {
    return false;
  }
}

export const ALL_PLATFORM_SLUGS = PLATFORMS.map((p) => p.slug);

export function platformBySlug(slug: string): PlatformDef | undefined {
  return [...PLATFORMS, DIRECT_PLATFORM].find((p) => p.slug === slug);
}
