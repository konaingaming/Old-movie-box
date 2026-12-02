import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { linkSubmissions } from "@/lib/schema";
import { analyzeProbeUrl, analyzeUrl } from "@/lib/resolver";
import { detectPlatform } from "@/lib/platforms";
import { getPlatformOverrides } from "@/lib/ads";
import { clientKey, rateLimit } from "@/lib/analytics";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const key = await clientKey("analyze");
  if (!rateLimit(key, 30, 60_000)) {
    return NextResponse.json(
      { error: "rateLimited", code: "rateLimited" },
      { status: 429 },
    );
  }

  let body: { url?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalidUrl", code: "invalid" }, { status: 400 });
  }

  const url = typeof body.url === "string" ? body.url.trim() : "";
  if (!url || url.length > 2048) {
    return NextResponse.json({ error: "invalidUrl", code: "invalid" }, { status: 400 });
  }

  const platform = detectPlatform(url);

  // Unknown link: check whether it points straight at a media file.
  if (!platform) {
    const probed = await analyzeProbeUrl(url);
    if ("error" in probed) {
      return NextResponse.json(
        { error: "notMedia", code: "notMedia" },
        { status: 400 },
      );
    }

    try {
      await db.insert(linkSubmissions).values({
        platformSlug: probed.platform.slug,
        url,
        outcome: "analyzed",
      });
    } catch {
      // analytics must never block the response
    }

    return NextResponse.json(probed);
  }

  const overrides = await getPlatformOverrides();
  const override = overrides.get(platform.slug);
  if (override && !override.enabled) {
    return NextResponse.json(
      { error: "unsupported", code: "unsupported" },
      { status: 400 },
    );
  }

  const result = await analyzeUrl(
    url,
    override ? { policy: override.policy, policyNote: override.policyNote } : undefined,
  );

  if ("error" in result) {
    return NextResponse.json({ error: result.error, code: result.error }, { status: 400 });
  }

  try {
    await db.insert(linkSubmissions).values({
      platformSlug: result.platform.slug,
      url,
      outcome:
        result.platform.policy === "restricted"
          ? "restricted"
          : result.formats.length > 0
            ? "analyzed"
            : "analyzed",
    });
  } catch {
    // analytics must never block the response
  }

  return NextResponse.json(result);
}
