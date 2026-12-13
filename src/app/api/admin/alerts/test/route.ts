import { NextResponse } from "next/server";
import { getAdminUser } from "@/lib/session";
import { notifyOwner, notificationChannels } from "@/lib/notify";
import { clientKey, rateLimit } from "@/lib/analytics";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Admin-only: send a test alert so the owner can confirm alerts reach their phone. */
export async function POST() {
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const key = await clientKey("alert-test");
  if (!rateLimit(key, 5, 60_000)) {
    return NextResponse.json({ error: "Too many test alerts. Wait a minute." }, { status: 429 });
  }

  const channels = notificationChannels();
  if (!channels.callmebot && !channels.telegram && !channels.whatsappCloud) {
    return NextResponse.json(
      {
        ok: false,
        error: "not_configured",
        channels,
        hint: "Add WHATSAPP_CALLMEBOT_KEY to Netlify environment variables.",
      },
      { status: 400 },
    );
  }

  const result = await notifyOwner(
    "✅ Test alert from Old Movie Box\n\nIf you can read this, payment notifications will reach you on this phone.",
  );

  return NextResponse.json({ ok: result.delivered, channels, result });
}
