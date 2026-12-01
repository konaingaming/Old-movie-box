import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { adImages } from "@/lib/schema";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const [image] = await db
    .select()
    .from(adImages)
    .where(eq(adImages.id, id))
    .limit(1);
  if (!image) {
    return new Response("Not found", { status: 404 });
  }
  const buffer = Buffer.from(image.data, "base64");
  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": image.mimeType,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
