import { createHash } from "crypto";
import { headers } from "next/headers";

const secret = process.env.BETTER_AUTH_SECRET ?? "udp-analytics";

export function hashVisitor(ip: string, userAgent: string): string {
  return createHash("sha256")
    .update(`${ip}|${userAgent}|${secret}`)
    .digest("hex")
    .slice(0, 32);
}

export async function currentVisitorHash(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for") ?? "";
  const ip = forwarded.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  const ua = h.get("user-agent") ?? "unknown";
  return hashVisitor(ip, ua);
}

const buckets = new Map<string, { count: number; reset: number }>();

export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = buckets.get(key);
  if (!entry || entry.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  entry.count += 1;
  return entry.count <= limit;
}

export async function clientKey(scope: string): Promise<string> {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "local").split(",")[0]?.trim();
  return `${scope}:${ip}`;
}
