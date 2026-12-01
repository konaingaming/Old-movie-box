import { desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { contactMessages } from "@/lib/schema";
import { MessagesManager, type AdminMessage } from "@/components/admin/messages-manager";

export const dynamic = "force-dynamic";
export const metadata = { title: "Messages" };

export default async function AdminMessagesPage() {
  const rows = await db
    .select()
    .from(contactMessages)
    .orderBy(desc(contactMessages.createdAt));

  const initial: AdminMessage[] = rows.map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    message: row.message,
    handled: row.handled,
    createdAt: row.createdAt.toISOString(),
  }));

  return <MessagesManager initial={initial} />;
}
