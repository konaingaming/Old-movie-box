import { createHmac, timingSafeEqual } from "crypto";

function resolveSecret(): string {
  const value =
    process.env.PAYMENT_WEBHOOK_SECRET ?? process.env.BETTER_AUTH_SECRET;
  if (value) return value;
  if (process.env.NODE_ENV === "production") {
    throw new Error("PAYMENT_WEBHOOK_SECRET or BETTER_AUTH_SECRET must be set");
  }
  return "udp-action-dev";
}

const TTL_MS = 1000 * 60 * 60 * 24 * 7;

function sign(value: string): string {
  return createHmac("sha256", resolveSecret()).update(value).digest("base64url");
}

export function createActionToken(requestId: number): string {
  const exp = Date.now() + TTL_MS;
  const body = `${requestId}.${exp}`;
  return `${body}.${sign(body)}`;
}

export function verifyActionToken(token: string | null | undefined): number | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [rawId, rawExp, sig] = parts;
  const id = Number(rawId);
  const exp = Number(rawExp);
  if (!Number.isInteger(id) || id <= 0 || !Number.isFinite(exp)) return null;

  const body = `${rawId}.${rawExp}`;
  const expected = sign(body);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  if (exp < Date.now()) return null;
  return id;
}

export function actionUrl(requestId: number, baseUrl?: string): string {
  const base = baseUrl ?? process.env.BETTER_AUTH_URL ?? process.env.URL ?? "";
  const path = `/pay/${requestId}?t=${encodeURIComponent(createActionToken(requestId))}`;
  return base ? `${base}${path}` : path;
}
