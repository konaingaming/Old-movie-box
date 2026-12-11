import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const runtime = "nodejs";

const FILES: Record<string, { path: string; name: string; type: string }> = {
  index: { path: "public/downloads/index.html", name: "index.html", type: "text/html; charset=utf-8" },
  source: {
    path: "public/oldmoviebox-source.zip",
    name: "oldmoviebox-source.zip",
    type: "application/zip",
  },
  drop: {
    path: "public/netlify-drop.zip",
    name: "netlify-drop.zip",
    type: "application/zip",
  },
};

export async function GET(request: Request) {
  const file = new URL(request.url).searchParams.get("file") ?? "";
  const entry = FILES[file];
  if (!entry) return new Response("Not found", { status: 404 });

  try {
    const data = await readFile(join(process.cwd(), entry.path));
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": entry.type,
        "Content-Disposition": `attachment; filename="${entry.name}"`,
        "Content-Length": String(data.byteLength),
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
