import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { paymentProofs } from "@/lib/schema";
import { getAdminUser } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await getAdminUser();
  if (!admin) return new Response("Unauthorized", { status: 401 });

  const { id } = await params;
  const [proof] = await db
    .select()
    .from(paymentProofs)
    .where(eq(paymentProofs.id, id))
    .limit(1);
  if (!proof) return new Response("Not found", { status: 404 });

  const buffer = Buffer.from(proof.data, "base64");
  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": proof.mimeType,
      "Cache-Control": "private, max-age=3600",
      "Content-Disposition": "inline",
    },
  });
}
