import { z } from "zod";
import { AD_POSITIONS } from "./types";

const positions = AD_POSITIONS.map((p) => p.value) as [string, ...string[]];

export const adInputSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(140),
  description: z.string().trim().max(600).optional().nullable(),
  imageUrl: z.string().trim().max(2000).optional().nullable(),
  destinationUrl: z.string().trim().min(1, "Destination URL is required").max(2000),
  position: z.enum(positions),
  html: z.string().trim().max(20000).optional().nullable(),
  status: z.enum(["pending", "approved", "rejected"]).optional(),
  enabled: z.boolean().optional(),
  startDate: z.string().trim().optional().nullable(),
  endDate: z.string().trim().optional().nullable(),
});

export const platformUpdateSchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  brandColor: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Use a hex colour")
    .optional(),
  enabled: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(999).optional(),
  downloadPolicy: z.enum(["permitted", "restricted", "authorized_only"]).optional(),
  policyNote: z.string().trim().max(600).optional().nullable(),
});

export const contentUpdateSchema = z.object({
  value: z.string().max(4000),
});

export const announcementSchema = z.object({
  active: z.boolean(),
  text: z.string().trim().max(160),
  href: z.string().trim().max(300),
  date: z.string().trim().max(10),
});

export function httpUrl(value: string): string | null {
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function safeDestination(value: string): string | null {
  const trimmed = value.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  return httpUrl(trimmed);
}
