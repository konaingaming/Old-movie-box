import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { downloads } from "@/lib/schema";
import { verifyDownload } from "@/lib/signing";
import { isPublicHttpUrl } from "@/lib/resolver";

export const runtime = "nodejs";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

function safeFilename(name: string): string {
  const cleaned = name.replace(/[^\w.\- ]+/g, "").replace(/\s+/g, " ").trim();
  return (cleaned || "video.mp4").slice(0, 120);
}

export async function GET(request: Request) {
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

  let target: URL;
  try {
    target = new URL(payload.u);
  } catch {
    return NextResponse.json({ error: "Invalid media URL" }, { status: 400 });
  }
  if (target.protocol !== "https:" && target.protocol !== "http:") {
    return NextResponse.json({ error: "Invalid media URL" }, { status: 400 });
  }
  if (payload.p === "direct" && !(await isPublicHttpUrl(payload.u))) {
    return NextResponse.json({ error: "Unsafe media URL" }, { status: 400 });
  }

  const range = request.headers.get("range");
  let upstream: Response;
  try {
    upstream = await fetch(payload.u, {
      headers: {
        "User-Agent": UA,
        ...(range ? { Range: range } : {}),
      },
      redirect: "follow",
    });
  } catch {
    return NextResponse.json(
      { error: "The source server did not respond. Try again." },
      { status: 502 },
    );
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
