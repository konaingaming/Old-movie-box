import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";
import { NextResponse } from "next/server";
import { clientKey, rateLimit } from "@/lib/analytics";

const handler = toNextJsHandler(auth);

const SENSITIVE = [
  "/api/auth/sign-in/email",
  "/api/auth/sign-up/email",
  "/api/auth/change-password",
  "/api/auth/reset-password",
];

export const GET = handler.GET;

/**
 * Extra brute-force guard in front of the auth endpoints. Better Auth already
 * rate-limits internally, but this adds a strict per-IP cap on the password
 * endpoints so guessing cannot be hammered from one address.
 */
export async function POST(request: Request) {
  const path = new URL(request.url).pathname;
  if (SENSITIVE.some((route) => path === route || path.startsWith(`${route}/`))) {
    const key = await clientKey("auth-strict");
    if (!rateLimit(key, 8, 60_000)) {
      return NextResponse.json(
        { error: "Too many attempts. Please wait a minute and try again." },
        { status: 429 },
      );
    }
  }
  return handler.POST(request);
}
