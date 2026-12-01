import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { db } from "@/lib/db";
import { adImages } from "@/lib/schema";
import { getAdminUser } from "@/lib/session";

export const runtime = "nodejs";

const MAX_BYTES = 1_500_000;
const ALLOWED = ["image/png", "image/jpeg", "image/webp", "image/gif"];

export async function POST(request: Request) {
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid upload" }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Choose an image file" }, { status: 400 });
  }
  if (!ALLOWED.includes(file.type)) {
    return NextResponse.json(
      { error: "Use a PNG, JPEG, WebP or GIF image" },
      { status: 400 },
    );
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Image must be under 1.5 MB" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const id = randomUUID();
  try {
    await db.insert(adImages).values({
      id,
      mimeType: file.type,
      data: buffer.toString("base64"),
    });
  } catch {
    return NextResponse.json({ error: "Could not store the image" }, { status: 500 });
  }

  return NextResponse.json({ url: `/api/images/${id}` });
}
