import type { DownloadPolicy, PlatformSlug } from "./platforms";

export interface VideoFormat {
  id: string;
  quality: string;
  format: string;
  sizeBytes: number | null;
  downloadUrl: string;
}

export interface AnalyzeResult {
  platform: {
    slug: PlatformSlug;
    name: string;
    brandColor: string;
    policy: DownloadPolicy;
    policyNote: string;
  };
  title: string;
  author: string | null;
  thumbnail: string | null;
  durationSeconds: number | null;
  sourceUrl: string;
  formats: VideoFormat[];
  notice: string | null;
  embedUrl?: string | null;
}

export interface ApiError {
  error: string;
  code?: string;
}

export interface HistoryEntry {
  id: string;
  title: string;
  platform: string;
  platformName: string;
  thumbnail: string | null;
  url: string;
  status: "analyzed" | "downloaded" | "restricted" | "error";
  at: number;
}

export const AD_POSITIONS = [
  { value: "header", label: "Header banner" },
  { value: "homepage_banner", label: "Homepage banner" },
  { value: "between_content", label: "Between content" },
  { value: "sponsored_card", label: "Sponsored card" },
  { value: "footer", label: "Footer banner" },
  { value: "video", label: "Video advertisement" },
] as const;

export type AdPosition = (typeof AD_POSITIONS)[number]["value"];
