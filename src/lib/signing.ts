import { createHmac, timingSafeEqual } from "crypto";

function resolveSecret(): string {
  const value = process.env.BETTER_AUTH_SECRET ?? process.env.DATABASE_URL;
  if (value) return value;
  if (process.env.NODE_ENV === "production") {
    throw new Error("BETTER_AUTH_SECRET must be set");
  }
  return "udp-dev-secret";
}

export interface DownloadPayload {
  u: string;
  q: string;
  f: string;
  p: string;
  n: string;
  e: number;
}

function b64url(input: Buffer | string) {
  return Buffer.from(input).toString("base64url");
}

export function signDownload(payload: DownloadPayload): string {
  const body = b64url(JSON.stringify(payload));
  const sig = createHmac("sha256", resolveSecret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function verifyDownload(token: string): DownloadPayload | null {
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = createHmac("sha256", resolveSecret()).update(body).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString()) as DownloadPayload;
    if (!payload.u || !payload.e || payload.e < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}
