import {
  pgTable,
  text,
  integer,
  boolean,
  timestamp,
  serial,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/* ----------------------------- Better Auth ----------------------------- */

export const user = pgTable(
  "user",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull().unique(),
    emailVerified: boolean("email_verified").default(false).notNull(),
    image: text("image"),
    role: text("role").default("user").notNull(),
    accountCode: text("account_code"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [uniqueIndex("user_account_code_idx").on(table.accountCode)],
);

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [index("session_user_id_idx").on(table.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [index("account_user_id_idx").on(table.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)],
);

/* ------------------------------ Platforms ------------------------------ */

export const platforms = pgTable(
  "platforms",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    brandColor: text("brand_color").notNull().default("#39ff14"),
    enabled: boolean("enabled").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    downloadPolicy: text("download_policy").notNull().default("restricted"),
    policyNote: text("policy_note"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [uniqueIndex("platforms_slug_idx").on(table.slug)],
);

/* --------------------------- Advertisements ---------------------------- */

export const advertisements = pgTable(
  "advertisements",
  {
    id: serial("id").primaryKey(),
    title: text("title").notNull(),
    description: text("description"),
    imageUrl: text("image_url"),
    destinationUrl: text("destination_url").notNull(),
    position: text("position").notNull(),
    html: text("html"),
    status: text("status").notNull().default("approved"),
    requesterName: text("requester_name"),
    requesterEmail: text("requester_email"),
    enabled: boolean("enabled").notNull().default(true),
    startDate: timestamp("start_date"),
    endDate: timestamp("end_date"),
    impressions: integer("impressions").notNull().default(0),
    clicks: integer("clicks").notNull().default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [index("advertisements_position_idx").on(table.position)],
);

export const adImages = pgTable("ad_images", {
  id: text("id").primaryKey(),
  mimeType: text("mime_type").notNull(),
  data: text("data").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/* ------------------------------ Analytics ------------------------------ */

export const visits = pgTable(
  "visits",
  {
    id: serial("id").primaryKey(),
    visitorHash: text("visitor_hash").notNull(),
    path: text("path").notNull().default("/"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("visits_created_at_idx").on(table.createdAt),
    index("visits_visitor_hash_idx").on(table.visitorHash),
  ],
);

export const linkSubmissions = pgTable(
  "link_submissions",
  {
    id: serial("id").primaryKey(),
    platformSlug: text("platform_slug").notNull(),
    url: text("url").notNull(),
    outcome: text("outcome").notNull().default("analyzed"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("link_submissions_created_at_idx").on(table.createdAt),
    index("link_submissions_platform_idx").on(table.platformSlug),
  ],
);

export const downloads = pgTable(
  "downloads",
  {
    id: serial("id").primaryKey(),
    platformSlug: text("platform_slug").notNull(),
    url: text("url").notNull(),
    quality: text("quality").notNull().default("source"),
    format: text("format").notNull().default("mp4"),
    visitorHash: text("visitor_hash"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("downloads_created_at_idx").on(table.createdAt),
    index("downloads_platform_idx").on(table.platformSlug),
    index("downloads_visitor_idx").on(table.visitorHash),
  ],
);

/* -------------------------------- Films -------------------------------- */

export const filmWatches = pgTable(
  "film_watches",
  {
    id: serial("id").primaryKey(),
    visitorHash: text("visitor_hash").notNull(),
    userId: text("user_id"),
    filmId: text("film_id").notNull(),
    filmTitle: text("film_title"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("film_watches_visitor_film_idx").on(table.visitorHash, table.filmId),
    index("film_watches_visitor_idx").on(table.visitorHash),
    index("film_watches_user_idx").on(table.userId),
    index("film_watches_created_idx").on(table.createdAt),
  ],
);

/* ------------------------------- Access -------------------------------- */

export const accessCodes = pgTable(
  "access_codes",
  {
    id: serial("id").primaryKey(),
    code: text("code").notNull(),
    planId: text("plan_id").notNull(),
    durationDays: integer("duration_days").notNull().default(0),
    maxUses: integer("max_uses").notNull().default(1),
    uses: integer("uses").notNull().default(0),
    active: boolean("active").notNull().default(true),
    note: text("note"),
    expiresAt: timestamp("expires_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("access_codes_code_idx").on(table.code),
    index("access_codes_expires_idx").on(table.expiresAt),
  ],
);

export const accessGrants = pgTable(
  "access_grants",
  {
    id: serial("id").primaryKey(),
    token: text("token").notNull(),
    userId: text("user_id"),
    visitorHash: text("visitor_hash").notNull(),
    codeId: integer("code_id").references(() => accessCodes.id, {
      onDelete: "set null",
    }),
    planId: text("plan_id").notNull(),
    displayCode: text("display_code"),
    expiresAt: timestamp("expires_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("access_grants_token_idx").on(table.token),
    uniqueIndex("access_grants_display_code_idx").on(table.displayCode),
    index("access_grants_user_idx").on(table.userId),
    index("access_grants_visitor_idx").on(table.visitorHash),
    index("access_grants_expires_idx").on(table.expiresAt),
  ],
);

export const codeRedemptions = pgTable(
  "code_redemptions",
  {
    id: serial("id").primaryKey(),
    code: text("code").notNull(),
    source: text("source").notNull().default("access"),
    result: text("result").notNull(),
    planId: text("plan_id"),
    visitorHash: text("visitor_hash").notNull(),
    userId: text("user_id"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("code_redemptions_created_idx").on(table.createdAt),
    index("code_redemptions_code_idx").on(table.code),
    index("code_redemptions_result_idx").on(table.result),
  ],
);

export const paymentRequests = pgTable(
  "payment_requests",
  {
    id: serial("id").primaryKey(),
    visitorHash: text("visitor_hash").notNull(),
    userId: text("user_id"),
    claimToken: text("claim_token").notNull(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    planId: text("plan_id").notNull(),
    amountPkr: integer("amount_pkr").notNull(),
    durationDays: integer("duration_days").notNull(),
    txnId: text("txn_id").notNull(),
    note: text("note"),
    proofImageId: text("proof_image_id"),
    status: text("status").notNull().default("pending"),
    grantId: integer("grant_id"),
    decidedBy: text("decided_by"),
    decidedAt: timestamp("decided_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("payment_requests_txn_idx").on(table.txnId),
    uniqueIndex("payment_requests_claim_idx").on(table.claimToken),
    index("payment_requests_status_idx").on(table.status),
    index("payment_requests_user_idx").on(table.userId),
    index("payment_requests_visitor_idx").on(table.visitorHash),
  ],
);

/* --------------------------- Content & contact -------------------------- */

export const paymentProofs = pgTable("payment_proofs", {
  id: text("id").primaryKey(),
  mimeType: text("mime_type").notNull(),
  data: text("data").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const siteContent = pgTable("site_content", {
  key: text("key").primaryKey(),
  label: text("label").notNull(),
  value: text("value").notNull(),
  kind: text("kind").notNull().default("text"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const contactMessages = pgTable(
  "contact_messages",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    message: text("message").notNull(),
    handled: boolean("handled").notNull().default(false),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("contact_messages_created_at_idx").on(table.createdAt)],
);

/* --------------------------- Outbound links ---------------------------- */

/**
 * Every click that sends a visitor to an official/partner platform. Recorded so
 * referral and affiliate earnings can be attributed and audited.
 */
export const outboundClicks = pgTable(
  "outbound_clicks",
  {
    id: serial("id").primaryKey(),
    provider: text("provider").notNull(),
    title: text("title").notNull().default(""),
    source: text("source").notNull().default(""),
    destination: text("destination").notNull(),
    visitorHash: text("visitor_hash"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("outbound_clicks_created_at_idx").on(table.createdAt),
    index("outbound_clicks_provider_idx").on(table.provider),
  ],
);

export type Platform = typeof platforms.$inferSelect;
export type Advertisement = typeof advertisements.$inferSelect;
export type SiteContent = typeof siteContent.$inferSelect;
export type ContactMessage = typeof contactMessages.$inferSelect;
export type AccessCode = typeof accessCodes.$inferSelect;
export type AccessGrant = typeof accessGrants.$inferSelect;
export type PaymentRequest = typeof paymentRequests.$inferSelect;
