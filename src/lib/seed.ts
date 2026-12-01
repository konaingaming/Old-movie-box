import "dotenv/config";
import { eq } from "drizzle-orm";
import { db } from "./db";
import { advertisements, platforms, siteContent, user } from "./schema";
import { auth } from "./auth";
import { PLATFORMS } from "./platforms";
import { DEFAULT_CONTENT } from "./ads";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "admin@ultradownload.pro";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "UltraAdmin!2026";
const ADMIN_NAME = process.env.ADMIN_NAME ?? "Ultra Admin";

async function seedAdmin() {
  const [existing] = await db
    .select()
    .from(user)
    .where(eq(user.email, ADMIN_EMAIL))
    .limit(1);

  if (existing) {
    await db.update(user).set({ role: "admin" }).where(eq(user.id, existing.id));
    console.log(`Admin already exists: ${ADMIN_EMAIL}`);
    return;
  }

  try {
    await auth.api.signUpEmail({
      body: {
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
        name: ADMIN_NAME,
      },
      headers: new Headers({
        origin: process.env.BETTER_AUTH_URL ?? "http://localhost:4000",
        host: new URL(process.env.BETTER_AUTH_URL ?? "http://localhost:4000").host,
      }),
    });
    await db.update(user).set({ role: "admin" }).where(eq(user.email, ADMIN_EMAIL));
    console.log(`Admin created: ${ADMIN_EMAIL}`);
  } catch (error) {
    console.error("Could not create admin user:", error);
  }
}

async function seedPlatforms() {
  for (const [index, platform] of PLATFORMS.entries()) {
    const [existing] = await db
      .select({ id: platforms.id })
      .from(platforms)
      .where(eq(platforms.slug, platform.slug))
      .limit(1);
    if (existing) continue;
    await db.insert(platforms).values({
      slug: platform.slug,
      name: platform.name,
      brandColor: platform.brandColor,
      enabled: true,
      sortOrder: index,
      downloadPolicy: platform.policy,
      policyNote: platform.policyNote,
    });
  }
  console.log(`Platforms ready: ${PLATFORMS.length}`);
}

async function seedContent() {
  for (const [key, value] of Object.entries(DEFAULT_CONTENT)) {
    const [existing] = await db
      .select({ key: siteContent.key })
      .from(siteContent)
      .where(eq(siteContent.key, key))
      .limit(1);
    if (existing) continue;
    await db.insert(siteContent).values({
      key,
      label: key,
      value,
      kind: "text",
    });
  }
  console.log("Site content ready");
}

async function seedAds() {
  const [existing] = await db.select({ id: advertisements.id }).from(advertisements).limit(1);
  if (existing) return;

  await db.insert(advertisements).values([
    {
      title: "Advertise to video-first audiences",
      description:
        "Put your brand in front of people actively downloading and sharing media. House placement — edit or replace it from the dashboard.",
      destinationUrl: "/contact",
      position: "homepage_banner",
      enabled: true,
    },
    {
      title: "Your brand here",
      description: "Sponsored cards appear inside the homepage content. Manage yours in the admin dashboard.",
      destinationUrl: "/contact",
      position: "sponsored_card",
      enabled: true,
    },
  ]);
  console.log("House advertisements created");
}

async function main() {
  await seedAdmin();
  await seedPlatforms();
  await seedContent();
  await seedAds();
  console.log("Seed complete");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
