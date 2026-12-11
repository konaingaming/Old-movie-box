import { getActiveAds } from "@/lib/ads";
import { AdCard } from "./ad-card";
import { AdHtml } from "./ad-html";
import type { AdPosition } from "@/lib/types";

export async function AdSlot({
  position,
  locale = "en",
  limit = 1,
  className,
  variant,
}: {
  position: AdPosition;
  locale?: "en" | "ur";
  limit?: number;
  className?: string;
  variant?: "strip" | "banner" | "card" | "video";
}) {
  let ads: Awaited<ReturnType<typeof getActiveAds>> = [];
  try {
    ads = await getActiveAds(position);
  } catch {
    return null;
  }
  if (!ads.length) return null;

  const resolved =
    variant ??
    (position === "header" || position === "footer"
      ? "strip"
      : position === "sponsored_card"
        ? "card"
        : position === "video"
          ? "video"
          : "banner");

  return (
    <div className={className}>
      <div className={resolved === "card" ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3" : "space-y-3"}>
        {ads.slice(0, limit).map((ad) =>
          ad.html ? (
            <AdHtml key={ad.id} html={ad.html} />
          ) : (
            <AdCard
              key={ad.id}
              ad={{
                id: ad.id,
                title: ad.title,
                description: ad.description,
                imageUrl: ad.imageUrl,
                position: ad.position,
              }}
              locale={locale}
              variant={resolved}
            />
          ),
        )}
      </div>
    </div>
  );
}
