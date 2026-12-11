import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "./db";
import * as schema from "./schema";
import { ensureAccountCode } from "./account-code";

const isProduction = process.env.NODE_ENV === "production";

const googleId = process.env.GOOGLE_CLIENT_ID;
const googleSecret = process.env.GOOGLE_CLIENT_SECRET;

export const googleEnabled = Boolean(googleId && googleSecret);

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    autoSignIn: true,
  },
  socialProviders: googleEnabled
    ? {
        google: {
          clientId: googleId as string,
          clientSecret: googleSecret as string,
          prompt: "select_account",
        },
      }
    : {},
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "user",
        input: false,
      },
      accountCode: {
        type: "string",
        required: false,
        input: false,
      },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 365,
    updateAge: 60 * 60 * 24 * 7,
  },
  databaseHooks: {
    user: {
      create: {
        after: async (created) => {
          if (created?.id) await ensureAccountCode(created.id);
        },
      },
    },
  },
  baseURL: isProduction
    ? process.env.BETTER_AUTH_URL ?? process.env.URL
    : {
        allowedHosts: ["localhost:*", "*.app", "*.dev", "*.ai", "*.e2b.app"],
        fallback: process.env.BETTER_AUTH_URL,
      },
  trustedOrigins: isProduction
    ? [
        process.env.BETTER_AUTH_URL ?? "https://ultradownload.pro",
        ...(process.env.URL ? [process.env.URL] : []),
      ]
    : [
        "http://localhost:4000",
        "https://*.app",
        "https://*.dev",
        "https://*.ai",
        "https://*.e2b.app",
      ],
  advanced: isProduction
    ? undefined
    : {
        defaultCookieAttributes: {
          sameSite: "none",
          secure: true,
          partitioned: true,
        },
      },
});
