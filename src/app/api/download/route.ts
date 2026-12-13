import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { downloads } from "@/lib/schema";
import { verifyDownload } from "@/lib/signing";
import { isPublicHttpUrl } from "@/lib/resolver";
import { currentVisitorHash, clientKey, rateLimit } from "@/lib/analytics";
import { getAccessStatus, readPassToken } from "@/lib/access";
import { getCurrentUserId } from "@/lib/session";

export const runtime = "nodejs";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

function safeFilename(name: string): string {
  const cleaned = name.replace(/[^\w.\- ]+/g, "").replace(/\s+/g, " ").trim();
  return (cleaned || "video.mp4").slice(0, 120);
}

// Hosts that each supported platform is allowed to stream from. Anything else
// must pass the public-URL check, so a leaked signing key still cannot turn
// this proxy into an SSRF tool against internal addresses.
const TRUSTED_HOSTS: Record<string, string[]> = {
  archive: ["archive.org", ".archive.org"],
  wikimedia: ["upload.wikimedia.org", ".wikimedia.org", "commons.wikimedia.org"],
  reddit: ["v.redd.it", ".redd.it", ".redditmedia.com", ".reddit.com"],
  vimeo: [".vimeo.com", ".vimeocdn.com"],
};

function hostAllowed(platform: string, hostname: string): boolean {
  const host = hostname.toLowerCase();
  const patterns = TRUSTED_HOSTS[platform];
  if (!patterns) return false;
  return patterns.some((pattern) =>
    pattern.startsWith(".")
      ? host === pattern.slice(1) || host.endsWith(pattern)
      : host === pattern,
  );
}

export async function GET(request: Request) {
  const limitKey = await clientKey("download");
  if (!rateLimit(limitKey, 12, 60_000)) {
    return NextResponse.json({ error: "Too many downloads. Try again in a minute." }, { status: 429 });
  }

  const token = new URL(request.url).searchParams.get("token");
  if (!token) {
    return NextResponse.json({ error: "Missing download token" }, { status: 400 });
  }
  const payload = verifyDownload(token);
  if (!payload) {
    return NextResponse.json(
      { error: "This download link expired. Analyze the video again." },
      { status: 410 },
    );
  }

  const visitorHash = await currentVisitorHash();
  const passToken = await readPassToken();
  const userId = await getCurrentUserId();
  const access = await getAccessStatus(visitorHash, passToken, userId);
  // Downloads are a members-only feature: even a single download needs an
  // active pass. Watching stays free (with a limit), downloading does not.
  if (!access.unlocked) {
    return NextResponse.json(
      {
        error: "paywall",
        code: "paywall",
        used: access.used,
        limit: access.limit,
      },
      { status: 402 },
    );
  }

  let target: URL;
  try {
    target = new URL(payload.u);
  } catch {
    return NextResponse.json({ error: "Invalid media URL" }, { status: 400 });
  }
  if (target.protocol !== "https:" && target.protocol !== "http:") {
    return NextResponse.json({ error: "Invalid media URL" }, { status: 400 });
  }
  if (
    !hostAllowed(payload.p, target.hostname) &&
    !(await isPublicHttpUrl(payload.u))
  ) {
    return NextResponse.json({ error: "Unsafe media URL" }, { status: 400 });
  }

  const range = request.headers.get("range");

  const referers: Record<string, string> = {
    reddit: "https://www.reddit.com/",
    vimeo: "https://vimeo.com/",
    wikimedia: "https://commons.wikimedia.org/",
    archive: "https://archive.org/",
  };
  const referer = referers[payload.p] ?? `${target.protocol}//${target.host}/`;
  const mediaUrl = payload.u;

  async function fetchUpstream(withRange: string | null): Promise<Response | null> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20_000);
    try {
      const res = await fetch(mediaUrl, {
        headers: {
          "User-Agent": UA,
          Accept: "video/*,audio/*,application/octet-stream,*/*;q=0.8",
          "Accept-Language": "en-US,en;q=0.9",
          Referer: referer,
          ...(withRange ? { Range: withRange } : {}),
        },
        redirect: "follow",
        signal: controller.signal,
      });
      return res;
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  let upstream = await fetchUpstream(range);
  if (!upstream) {
    return NextResponse.json(
      { error: "The source server did not respond. Try again." },
      { status: 502 },
    );
  }

  // Some hosts reject the first attempt; retry with a plain ranged GET.
  if (!upstream.ok && upstream.status !== 206) {
    const retry = await fetchUpstream(range ?? "bytes=0-");
    if (retry && (retry.ok || retry.status === 206)) {
      upstream = retry;
    }
  }

  if (!upstream.ok && upstream.status !== 206) {
    return NextResponse.json(
      { error: "The source server refused the download." },
      { status: 502 },
    );
  }

  const contentType = upstream.headers.get("content-type") ?? "";
  if (contentType.includes("text/html")) {
    return NextResponse.json(
      { error: "The source returned a web page instead of a media file." },
      { status: 502 },
    );
  }

  try {
    await db.insert(downloads).values({
      platformSlug: payload.p,
      url: payload.u.slice(0, 2000),
      quality: payload.q,
      format: payload.f,
      visitorHash,
    });
  } catch {
    // never block a download because analytics failed
  }

  const headers = new Headers();
  headers.set("Content-Type", contentType || "application/octet-stream");
  headers.set(
    "Content-Disposition",
    `attachment; filename="${safeFilename(payload.n)}"`,
  );
  headers.set("Cache-Control", "no-store");
  const len = upstream.headers.get("content-length");
  if (len) headers.set("Content-Length", len);
  const acceptRanges = upstream.headers.get("accept-ranges");
  if (acceptRanges) headers.set("Accept-Ranges", acceptRanges);
  if (upstream.status === 206) {
    const cr = upstream.headers.get("content-range");
    if (cr) headers.set("Content-Range", cr);
  }

  return new Response(upstream.body, {
    status: upstream.status,
    headers,
  });
}
