import { randomBytes } from "crypto";
import { eq } from "drizzle-orm";
import { db } from "./db";
import { user } from "./schema";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function randomBlock(length: number): string {
  const bytes = randomBytes(length);
  return Array.from(bytes)
    .map((byte) => ALPHABET[byte % ALPHABET.length])
    .join("");
}

export function generateAccountCode(): string {
  return `UD-${randomBlock(3)}-${randomBlock(4)}`;
}

async function codeExists(code: string): Promise<boolean> {
  const [row] = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.accountCode, code))
    .limit(1);
  return Boolean(row);
}

/**
 * Every account has one stable short code that the buyer sends with their
 * payment (it is also pre-filled into the WhatsApp message). Returns the
 * existing code or creates and stores a new unique one.
 */
export async function ensureAccountCode(userId: string): Promise<string | null> {
  try {
    const [row] = await db
      .select({ accountCode: user.accountCode })
      .from(user)
      .where(eq(user.id, userId))
      .limit(1);
    if (!row) return null;
    if (row.accountCode) return row.accountCode;

    for (let attempt = 0; attempt < 6; attempt += 1) {
      const code = generateAccountCode();
      if (await codeExists(code)) continue;
      const [updated] = await db
        .update(user)
        .set({ accountCode: code })
        .where(eq(user.id, userId))
        .returning({ accountCode: user.accountCode });
      return updated?.accountCode ?? null;
    }
    return null;
  } catch {
    return null;
  }
}
