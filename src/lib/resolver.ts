import { lookup } from "dns/promises";
import {
  DIRECT_PLATFORM,
  detectPlatform,
  isDirectMedia,
  type PlatformDef,
} from "./platforms";
import type { AnalyzeResult, VideoFormat } from "./types";
import { signDownload } from "./signing";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36 UltraDownloadPro/1.0";

const TOKEN_TTL_MS = 10 * 60 * 1000;

interface OEmbed {
  title?: string;
  author_name?: string;
  thumbnail_url?: string;
  duration?: number;
  description?: string;
  html?: string;
}

async function fetchJson<T>(url: string, init?: RequestInit, timeout = 9000): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      "User-Agent": UA,
      Accept: "application/json,text/html;q=0.9,*/*;q=0.8",
      "Accept-Language": "en-US,en;q=0.9",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
    signal: AbortSignal.timeout(timeout),
  });
  if (!res.ok) throw new Error(`Upstream responded ${res.status}`);
  return (await res.json()) as T;
}

async function fetchText(url: string, timeout = 9000): Promise<string> {
  const res = await fetch(url, {
    headers: {
      "User-Agent": UA,
      Accept: "application/dash+xml,text/xml,*/*;q=0.8",
    },
    cache: "no-store",
    signal: AbortSignal.timeout(timeout),
  });
  if (!res.ok) throw new Error(`Upstream responded ${res.status}`);
  return await res.text();
}

async function fetchSize(url: string): Promise<number | null> {
  try {
    const res = await fetch(url, {
      method: "HEAD",
      headers: { "User-Agent": UA },
      signal: AbortSignal.timeout(4000),
      cache: "no-store",
    });
    const len = res.headers.get("content-length");
    if (!res.ok || !len) return null;
    const n = Number(len);
    return Number.isFinite(n) && n > 0 ? n : null;
  } catch {
    return null;
  }
}

function decodeEntities(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x2F;/g, "/");
}

function stripHtml(value: string): string {
  return decodeEntities(value.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

function extOf(url: string, fallback = "mp4"): string {
  try {
    const match = new URL(url).pathname.match(/\.([a-z0-9]{2,5})$/i);
    return match ? match[1].toLowerCase() : fallback;
  } catch {
    return fallback;
  }
}

function baseName(url: string): string {
  try {
    const name = decodeURIComponent(new URL(url).pathname.split("/").pop() ?? "");
    return name || "video";
  } catch {
    return "video";
  }
}

function qualityRank(quality: string): number {
  const match = /(\d{3,4})p/.exec(quality);
  return match ? Number(match[1]) : 0;
}

function makeFormat(
  url: string,
  quality: string,
  format: string,
  sizeBytes: number | null,
  platformSlug: string,
  filename: string,
): VideoFormat {
  const token = signDownload({
    u: url,
    q: quality,
    f: format,
    p: platformSlug,
    n: filename,
    e: Date.now() + TOKEN_TTL_MS,
  });
  return {
    id: `${quality}-${format}-${url.slice(-12)}`,
    quality,
    format,
    sizeBytes,
    downloadUrl: `/api/download?token=${encodeURIComponent(token)}`,
  };
}

function isPrivateIp(ip: string): boolean {
  if (ip.includes(":")) {
    const v = ip.toLowerCase();
    return (
      v === "::1" ||
      v.startsWith("fc") ||
      v.startsWith("fd") ||
      v.startsWith("fe80") ||
      v.startsWith("::ffff:127") ||
      v.startsWith("::ffff:10") ||
      v.startsWith("::ffff:192.168")
    );
  }
  const parts = ip.split(".").map(Number);
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
  const [a, b] = parts;
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    a >= 224
  );
}

export async function isPublicHttpUrl(raw: string): Promise<boolean> {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return false;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return false;
  if (url.username || url.password) return false;
  const host = url.hostname.toLowerCase();
  if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) {
    return false;
  }
  if (/^[\d.]+$/.test(host) || host.includes(":")) {
    return !isPrivateIp(host);
  }
  try {
    const records = await lookup(host, { all: true });
    if (!records.length) return false;
    return records.every((r) => !isPrivateIp(r.address));
  } catch {
    return false;
  }
}


const MEDIA_TYPE = /^(video|audio)\//i;

interface ProbeResult {
  contentType: string;
  sizeBytes: number | null;
}

function parseTotalSize(header: string | null): number | null {
  if (!header) return null;
  const raw = header.includes("/") ? header.split("/")[1] : header;
  const value = Number(raw);
  return Number.isFinite(value) && value > 0 ? value : null;
}

/**
 * Confirms a URL really serves a video or audio file, even when the link has
 * no file extension. Private/unsafe addresses are rejected first.
 */
async function probeMedia(rawUrl: string): Promise<ProbeResult | null> {
  if (!(await isPublicHttpUrl(rawUrl))) return null;

  for (const method of ["HEAD", "GET"] as const) {
    try {
      const res = await fetch(rawUrl, {
        method,
        headers: {
          "User-Agent": UA,
          Accept: "video/*,audio/*,*/*;q=0.8",
          ...(method === "GET" ? { Range: "bytes=0-0" } : {}),
        },
        redirect: "follow",
        cache: "no-store",
        signal: AbortSignal.timeout(7000),
      });

      if (!res.ok && res.status !== 206) continue;

      const contentType = (res.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
      if (!MEDIA_TYPE.test(contentType)) continue;

      const sizeBytes =
        parseTotalSize(res.headers.get("content-range")) ??
        parseTotalSize(res.headers.get("content-length"));

      return { contentType, sizeBytes };
    } catch {
      // try the next method
    }
  }

  return null;
}

function extensionFor(contentType: string, url: string): string {
  const fromPath = extOf(url, "");
  if (fromPath) return fromPath;
  const sub = contentType.split("/")[1] ?? "";
  const map: Record<string, string> = {
    quicktime: "mov",
    "x-matroska": "mkv",
    mpeg: "mp3",
    "x-m4a": "m4a",
    "x-wav": "wav",
    ogg: "ogg",
    webm: "webm",
    mp4: "mp4",
  };
  return map[sub] ?? sub.replace(/[^a-z0-9]/g, "") ?? "mp4";
}

/**
 * Handles any public link that points straight at a media file, including
 * links without an extension. It never extracts streams from a web page and
 * never touches DRM-protected or login-gated sources.
 */
export async function analyzeProbeUrl(rawUrl: string): Promise<AnalyzeResult | { error: string }> {
  let url: URL;
  try {
    url = new URL(rawUrl.trim());
  } catch {
    return { error: "invalid" };
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return { error: "invalid" };
  }

  const probe = await probeMedia(url.toString());
  if (!probe) return { error: "unsupported" };

  const name = baseName(url.toString());
  const ext = extensionFor(probe.contentType, url.toString());
  const filename = /\.[a-z0-9]{2,5}$/i.test(name) ? name : `${name}.${ext}`;

  return {
    platform: {
      slug: DIRECT_PLATFORM.slug,
      name: DIRECT_PLATFORM.name,
      brandColor: DIRECT_PLATFORM.brandColor,
      policy: DIRECT_PLATFORM.policy,
      policyNote: DIRECT_PLATFORM.policyNote,
    },
    title: name,
    author: null,
    thumbnail: null,
    durationSeconds: null,
    sourceUrl: url.toString(),
    formats: [makeFormat(url.toString(), "Source", ext, probe.sizeBytes, "direct", filename)],
    notice: null,
  };
}

async function resolveDirect(
  url: string,
  platform: PlatformDef,
): Promise<Partial<AnalyzeResult>> {
  if (!isDirectMedia(url)) {
    return {
      title: "Direct media link",
      formats: [],
      notice: "Only direct video files (.mp4, .webm, .mov) can be fetched here.",
    };
  }
  const safe = await isPublicHttpUrl(url);
  if (!safe) {
    return {
      title: "Direct media link",
      formats: [],
      notice: "This link points to a private or unsafe address and cannot be fetched.",
    };
  }
  const ext = extOf(url);
  const size = await fetchSize(url);
  return {
    title: baseName(url),
    author: null,
    thumbnail: null,
    formats: [
      makeFormat(url, "Source", ext, size, platform.slug, baseName(url)),
    ],
  };
}

async function resolveReddit(url: string): Promise<Partial<AnalyzeResult>> {
  const match = new URL(url).pathname.match(/\/comments\/([a-z0-9]+)/i);
  const shortMatch = new URL(url).hostname.endsWith("redd.it")
    ? new URL(url).pathname.match(/^\/([a-z0-9]+)/i)
    : null;
  const id = match?.[1] ?? shortMatch?.[1];
  if (!id) {
    return { formats: [], notice: "This Reddit link does not contain a video post ID." };
  }

  type RedditVideo = {
    fallback_url?: string;
    height?: number;
    width?: number;
    duration?: number;
  };
  type RedditPost = {
    title?: string;
    author?: string;
    thumbnail?: string;
    secure_media?: { reddit_video?: RedditVideo };
    media?: { reddit_video?: RedditVideo };
    preview?: {
      images?: { source?: { url?: string } }[];
      reddit_video_preview?: RedditVideo;
    };
  };
  type Listing = { data?: { children?: { data?: RedditPost }[] } };

  let post: RedditPost | undefined;
  for (const host of ["www.reddit.com", "old.reddit.com"]) {
    try {
      const data = await fetchJson<Listing[]>(
        `https://${host}/comments/${id}.json?raw_json=1&limit=1`,
      );
      post = data?.[0]?.data?.children?.[0]?.data;
      if (post) break;
    } catch {
      // try next host
    }
  }

  if (!post) {
    return {
      formats: [],
      notice:
        "Reddit did not return this post's public data. It may be private, removed or rate limited.",
    };
  }

  const rv =
    post.secure_media?.reddit_video ??
    post.media?.reddit_video ??
    post.preview?.reddit_video_preview;
  const mp4 = rv?.fallback_url;
  const thumbnail =
    post.preview?.images?.[0]?.source?.url ??
    (post.thumbnail && !["self", "default", "nsfw", "spoiler"].includes(post.thumbnail)
      ? post.thumbnail
      : null);

  const formats: VideoFormat[] = [];
  const safeTitle =
    (post.title ?? "reddit-video").replace(/[^\w\s-]/g, "").slice(0, 60).trim() ||
    "reddit-video";

  if (mp4) {
    // Reddit publishes a DASH manifest with several quality levels for hosted videos.
    try {
      const dashId = new URL(mp4).pathname.split("/").filter(Boolean)[0];
      if (dashId) {
        const manifest = await fetchText(
          `https://v.redd.it/${dashId}/DASHPlaylist.mpd`,
        );
        const candidates: { height: number; url: string }[] = [];
        const seen = new Set<string>();
        for (const rep of manifest.matchAll(
          /<Representation\b[^>]*\bheight="(\d+)"[^>]*>([\s\S]*?)<\/Representation>/g,
        )) {
          const height = Number(rep[1]);
          const base = /<BaseURL>([^<]+)<\/BaseURL>/.exec(rep[2])?.[1];
          if (!height || !base) continue;
          const abs = new URL(base.trim(), `https://v.redd.it/${dashId}/`).toString();
          if (seen.has(abs)) continue;
          seen.add(abs);
          candidates.push({ height, url: abs });
        }
        candidates.sort((a, b) => b.height - a.height);
        const withSizes = await Promise.all(
          candidates.slice(0, 6).map(async (candidate) => ({
            ...candidate,
            size: await fetchSize(candidate.url),
          })),
        );
        for (const candidate of withSizes) {
          formats.push(
            makeFormat(
              candidate.url,
              `${candidate.height}p`,
              "mp4",
              candidate.size,
              "reddit",
              `${safeTitle}-${candidate.height}p.mp4`,
            ),
          );
        }
      }
    } catch {
      // fall back to the single URL below
    }

    if (formats.length === 0) {
      const size = await fetchSize(mp4);
      const quality = rv?.height ? `${rv.height}p` : "Source";
      formats.push(makeFormat(mp4, quality, "mp4", size, "reddit", `${safeTitle}.mp4`));
    }
  }

  return {
    title: post.title ?? "Reddit video",
    author: post.author ? `u/${post.author}` : null,
    thumbnail: thumbnail ? decodeEntities(thumbnail) : null,
    durationSeconds: rv?.duration ? Math.round(rv.duration) : null,
    formats,
    notice: mp4
      ? null
      : "No Reddit-hosted MP4 was found for this post. It may be an external link or a gallery.",
  };
}

async function resolveVimeo(url: string): Promise<Partial<AnalyzeResult>> {
  const id = new URL(url).pathname.match(/(\d{4,})/)?.[1];
  const token = process.env.VIMEO_ACCESS_TOKEN;
  if (!id) {
    return { formats: [], notice: "This Vimeo link does not contain a video ID." };
  }
  if (!token) {
    return {
      formats: [],
      notice:
        "Vimeo downloads require an authorized Vimeo API token. Ask the site owner to configure VIMEO_ACCESS_TOKEN.",
    };
  }
  type VimeoDownload = {
    quality?: string;
    rendition?: string;
    width?: number;
    height?: number;
    link?: string;
    size?: number;
    type?: string;
  };
  type VimeoVideo = {
    name?: string;
    description?: string;
    duration?: number;
    user?: { name?: string };
    pictures?: { sizes?: { link?: string; width?: number }[] };
    download?: VimeoDownload[];
  };
  try {
    const video = await fetchJson<VimeoVideo>(`https://api.vimeo.com/videos/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const thumb = [...(video.pictures?.sizes ?? [])].sort(
      (a, b) => (b.width ?? 0) - (a.width ?? 0),
    )[0]?.link;
    const formats = (video.download ?? [])
      .filter((d) => d.link && (d.type ?? "video/mp4").includes("mp4"))
      .map((d) =>
        makeFormat(
          d.link!,
          d.height ? `${d.height}p` : (d.quality ?? "Source"),
          "mp4",
          d.size ?? null,
          "vimeo",
          `${(video.name ?? "vimeo-video").replace(/[^\w\s-]/g, "").slice(0, 60).trim() || "vimeo-video"}.mp4`,
        ),
      );
    return {
      title: video.name ?? "Vimeo video",
      author: video.user?.name ?? null,
      thumbnail: thumb ?? null,
      durationSeconds: video.duration ?? null,
      formats,
      notice:
        formats.length === 0
          ? "The owner of this Vimeo video has not enabled downloads."
          : null,
    };
  } catch {
    return {
      formats: [],
      notice: "Vimeo did not authorize access to this video. Check the API token and privacy settings.",
    };
  }
}

async function resolveWikimedia(rawUrl: string): Promise<Partial<AnalyzeResult>> {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return { formats: [], notice: "This link is not a valid Wikimedia Commons URL." };
  }

  let title = "";
  if (url.hostname.endsWith("upload.wikimedia.org")) {
    const parts = url.pathname.split("/").filter(Boolean);
    title = parts[parts.length - 1] ? `File:${decodeURIComponent(parts[parts.length - 1])}` : "";
  } else {
    const match = url.pathname.match(/\/wiki\/(File:[^/?#]+)/i);
    title = match ? decodeURIComponent(match[1]) : "";
  }

  if (!title) {
    return {
      formats: [],
      notice:
        "Open a file page on Wikimedia Commons (starting with File:) to fetch its downloadable versions.",
    };
  }

  type VideoInfo = {
    url?: string;
    size?: number;
    width?: number;
    height?: number;
    duration?: number;
    mime?: string;
    derivatives?: { src?: string; width?: number; height?: number; type?: string }[];
  };
  type CommonsResponse = {
    query?: {
      pages?: Record<
        string,
        { title?: string; missing?: string; videoinfo?: VideoInfo[]; imageinfo?: VideoInfo[] }
      >;
    };
  };

  const endpoint =
    `https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=videoinfo` +
    `&viprop=url%7Csize%7Cmime%7Cderivatives%7Cextmetadata&titles=${encodeURIComponent(title)}`;

  let info: VideoInfo | undefined;
  let pageTitle: string | undefined;
  try {
    const data = await fetchJson<CommonsResponse>(endpoint);
    const page = Object.values(data.query?.pages ?? {})[0];
    pageTitle = page?.title;
    info = page?.videoinfo?.[0] ?? page?.imageinfo?.[0];
  } catch {
    return { formats: [], notice: "Wikimedia Commons did not return this file. It may not exist." };
  }

  if (!info) {
    return { formats: [], notice: "This Wikimedia Commons file was not found or is not a media file." };
  }

  const base = (pageTitle ?? title).replace(/^File:/i, "").replace(/\.[a-z0-9]{2,5}$/i, "");
  const safeTitle = base.replace(/[^\w\s-]/g, "").slice(0, 60).trim() || "wikimedia-media";
  const formats: VideoFormat[] = [];

  const derivatives = [...(info.derivatives ?? [])]
    .filter((item) => item.src && /\.(webm|ogv|ogg|mp4|mov|m4a|mp3|opus|wav)(\?|$)/i.test(item.src))
    .sort((a, b) => (b.height ?? 0) - (a.height ?? 0))
    .slice(0, 5);

  const derivativeFormats = await Promise.all(
    derivatives.map(async (item) => {
      const src = item.src!;
      const ext = extOf(src, "webm");
      const quality = item.height ? `${item.height}p` : "Transcode";
      return makeFormat(
        src,
        quality,
        ext,
        await fetchSize(src),
        "wikimedia",
        `${safeTitle}-${quality}.${ext}`,
      );
    }),
  );
  formats.push(...derivativeFormats);

  if (info.url) {
    const ext = extOf(info.url, "bin");
    const quality = info.height ? `${info.height}p` : "Original";
    formats.push(
      makeFormat(
        info.url,
        quality,
        ext,
        info.size ?? null,
        "wikimedia",
        `${safeTitle}-original.${ext}`,
      ),
    );
  }

  return {
    title: base || "Wikimedia Commons media",
    author: null,
    thumbnail: null,
    durationSeconds: info.duration ? Math.round(info.duration) : null,
    formats,
    notice: formats.length === 0 ? "No downloadable versions were listed for this file." : null,
  };
}

const ARCHIVE_MEDIA_EXT = /\.(mp4|webm|ogv|mkv|avi|mov|m4v|mp3|m4a|ogg|oga|opus|wav|flac)$/i;

async function resolveArchive(rawUrl: string): Promise<Partial<AnalyzeResult>> {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return { formats: [], notice: "This link is not a valid Internet Archive URL." };
  }

  const segments = url.pathname.split("/").filter(Boolean);
  const detailsIndex = segments.findIndex((part) => part === "details" || part === "download");
  const identifier = detailsIndex >= 0 ? segments[detailsIndex + 1] : segments[0];
  if (!identifier) {
    return { formats: [], notice: "This Internet Archive link does not contain an item ID." };
  }

  type ArchiveFile = {
    name?: string;
    size?: string;
    format?: string;
    title?: string;
    length?: string;
    height?: string;
  };
  type ArchiveMeta = {
    metadata?: { title?: string; creator?: string | string[]; description?: string | string[] };
    files?: ArchiveFile[];
  };

  let meta: ArchiveMeta;
  try {
    meta = await fetchJson<ArchiveMeta>(
      `https://archive.org/metadata/${encodeURIComponent(identifier)}`,
      undefined,
      12000,
    );
  } catch {
    return {
      formats: [],
      notice: "Internet Archive did not return this item. It may be private or removed.",
    };
  }

  const files = meta.files ?? [];
  const mediaFiles = files
    .filter((file) => file.name && ARCHIVE_MEDIA_EXT.test(file.name) && file.name !== "__ia_thumb.jpg")
    .map((file) => ({
      name: file.name!,
      size: Number(file.size ?? "0") || null,
      height: Number(file.height ?? "0") || null,
      length: Number(file.length ?? "0") || null,
      ext: file.name!.match(/\.([a-z0-9]{2,5})$/i)?.[1]?.toLowerCase() ?? "mp4",
    }))
    .sort((a, b) => (b.size ?? 0) - (a.size ?? 0));

  const rawTitle = meta.metadata?.title;
  const titleText = Array.isArray(rawTitle) ? rawTitle[0] : rawTitle;
  const safeTitle = (titleText ?? identifier)
    .replace(/[^\w\s-]/g, "")
    .slice(0, 60)
    .trim() || identifier;
  const creator = meta.metadata?.creator;
  const authorText = Array.isArray(creator) ? creator[0] : creator;

  const seen = new Set<string>();
  const formats: VideoFormat[] = [];
  for (const file of mediaFiles) {
    if (formats.length >= 6) break;
    const ext = file.ext;
    if (seen.has(ext)) continue;
    seen.add(ext);
    const downloadUrl = `https://archive.org/download/${encodeURIComponent(identifier)}/${encodeURIComponent(file.name)}`;
    const quality = file.height ? `${file.height}p` : ext.toUpperCase();
    formats.push(
      makeFormat(downloadUrl, quality, ext, file.size, "archive", `${safeTitle}.${ext}`),
    );
  }

  return {
    title: titleText ?? `Internet Archive item ${identifier}`,
    author: authorText ?? null,
    thumbnail: `https://archive.org/services/img/${encodeURIComponent(identifier)}`,
    durationSeconds: mediaFiles.find((file) => file.length)?.length ?? null,
    formats,
    notice:
      formats.length === 0
        ? "This item does not expose any downloadable video or audio files."
        : null,
  };
}

function mapOEmbed(data: OEmbed): Partial<AnalyzeResult> {
  return {
    title:
      data.title ??
      (data.description ? stripHtml(data.description).slice(0, 120) : undefined) ??
      (data.html ? stripHtml(data.html).slice(0, 120) : undefined),
    author: data.author_name ?? null,
    thumbnail: data.thumbnail_url ?? null,
    durationSeconds: data.duration ?? null,
  };
}

function youtubeVideoId(raw: string): string | null {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^www\./, "").toLowerCase();
  let id: string | null = null;
  if (host === "youtu.be") {
    id = url.pathname.split("/").filter(Boolean)[0] ?? null;
  } else if (url.pathname === "/watch") {
    id = url.searchParams.get("v");
  } else {
    id = url.pathname.match(/^\/(?:shorts|embed|live|v)\/([A-Za-z0-9_-]+)/)?.[1] ?? null;
  }
  return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
}

/**
 * YouTube is handled with the official embedded player only. We read public
 * metadata through YouTube's oEmbed endpoint and never extract media streams.
 */
async function resolveYouTube(rawUrl: string): Promise<Partial<AnalyzeResult>> {
  const id = youtubeVideoId(rawUrl);
  if (!id) {
    return {
      formats: [],
      embedUrl: null,
      notice: "This YouTube link does not contain a valid video ID.",
    };
  }

  const embedUrl = `https://www.youtube-nocookie.com/embed/${id}`;
  let meta: Partial<AnalyzeResult> = {};
  try {
    const data = await fetchJson<OEmbed>(
      `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(
        `https://www.youtube.com/watch?v=${id}`,
      )}`,
    );
    meta = mapOEmbed(data);
  } catch {
    // Metadata is optional; the official player still renders for public videos.
  }

  return {
    ...meta,
    thumbnail: meta.thumbnail ?? `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    formats: [],
    embedUrl,
  };
}


export interface PolicyOverride {
  policy?: string;
  policyNote?: string | null;
}

export async function analyzeUrl(
  rawUrl: string,
  override?: PolicyOverride,
): Promise<AnalyzeResult | { error: string }> {
  let url: URL;
  try {
    url = new URL(rawUrl.trim());
  } catch {
    return { error: "invalid" };
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return { error: "invalid" };
  }

  const platform = detectPlatform(url.toString());
  if (!platform) return { error: "unsupported" };

  const policy = (override?.policy as PlatformDef["policy"]) ?? platform.policy;
  const policyNote = override?.policyNote ?? platform.policyNote;

  let meta: Partial<AnalyzeResult> = {};
  try {
    if (platform.slug === "direct") {
      meta = await resolveDirect(url.toString(), platform);
    } else if (platform.slug === "reddit") {
      meta = await resolveReddit(url.toString());
    } else if (platform.slug === "youtube") {
      meta = await resolveYouTube(url.toString());
    } else if (platform.slug === "wikimedia") {
      meta = await resolveWikimedia(url.toString());
    } else if (platform.slug === "archive") {
      meta = await resolveArchive(url.toString());
    } else if (platform.slug === "vimeo") {
      meta = await resolveVimeo(url.toString());
      if (platform.oembed && (!meta.title || !meta.thumbnail)) {
        try {
          const data = await fetchJson<OEmbed>(platform.oembed(url.toString()));
          meta = { ...mapOEmbed(data), ...meta };
        } catch {
          // metadata is optional
        }
      }
    } else if (platform.oembed) {
      const data = await fetchJson<OEmbed>(platform.oembed(url.toString()));
      meta = mapOEmbed(data);
    }
  } catch {
    meta = {};
  }

  let formats: VideoFormat[] = [...(meta.formats ?? [])].sort(
    (a, b) => qualityRank(b.quality) - qualityRank(a.quality),
  );

  if (policy !== "permitted" && policy !== "authorized_only") {
    formats = [];
  }
  if (platform.slug === "vimeo" && policy === "restricted") {
    formats = [];
  }

  let notice: string | null = meta.notice ?? null;
  if (policy === "restricted") {
    notice = `${policyNote} We show public metadata for reference only.`;
  } else if (!notice && formats.length === 0) {
    notice = policyNote;
  }

  return {
    platform: {
      slug: platform.slug,
      name: platform.name,
      brandColor: platform.brandColor,
      policy,
      policyNote,
    },
    title: meta.title?.trim() || `${platform.name} video`,
    author: meta.author ?? null,
    thumbnail: meta.thumbnail ?? null,
    durationSeconds: meta.durationSeconds ?? null,
    sourceUrl: url.toString(),
    formats,
    notice,
    embedUrl: meta.embedUrl ?? null,
  };
}
