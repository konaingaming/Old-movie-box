import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "./db";
import * as schema from "./schema";

const isProduction = process.env.NODE_ENV === "production";

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    autoSignIn: true,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "user",
        input: false,
      },
    },
  },
  baseURL: isProduction
    ? process.env.BETTER_AUTH_URL
    : {
        allowedHosts: ["localhost:*", "*.app", "*.dev", "*.ai", "*.e2b.app"],
        fallback: process.env.BETTER_AUTH_URL,
      },
  trustedOrigins: [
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
