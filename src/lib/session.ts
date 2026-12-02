import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { auth } from "./auth";
import { db } from "./db";
import { user } from "./schema";

export async function getSession() {
  try {
    return await auth.api.getSession({ headers: await headers() });
  } catch {
    return null;
  }
}

export type AdminUser = typeof user.$inferSelect;

export async function getCurrentUserId(): Promise<string | null> {
  try {
    const session = await getSession();
    return session?.user?.id ?? null;
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<AdminUser | null> {
  try {
    const session = await getSession();
    if (!session?.user?.id) return null;
    const [row] = await db
      .select()
      .from(user)
      .where(eq(user.id, session.user.id))
      .limit(1);
    return row ?? null;
  } catch {
    return null;
  }
}

export async function getAdminUser(): Promise<AdminUser | null> {
  try {
    const session = await getSession();
    if (!session?.user?.id) return null;
    const [row] = await db
      .select()
      .from(user)
      .where(eq(user.id, session.user.id))
      .limit(1);
    if (!row || row.role !== "admin") return null;
    return row;
  } catch {
    return null;
  }
}

export async function requireAdmin(): Promise<AdminUser> {
  const session = await getSession();
  if (!session?.user?.id) {
    redirect("/auth/sign-in?redirectTo=/admin");
  }
  const admin = await getAdminUser();
  if (!admin) {
    redirect("/auth/sign-in?error=forbidden");
  }
  return admin;
}
