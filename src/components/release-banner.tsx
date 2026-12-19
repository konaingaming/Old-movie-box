import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { getSiteContent } from "@/lib/ads";

function daysUntil(dateStr: string): number | null {
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!parts) return null;
  const target = Date.UTC(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3]));
  const now = new Date();
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.round((target - today) / 86_400_000);
}

export async function ReleaseBanner() {
  const content = await getSiteContent();
  if (content.announcement_active === "0") return null;
  const text = (content.announcement_text ?? "").trim();
  if (!text) return null;

  const href = (content.announcement_href ?? "").trim();
  const date = (content.announcement_date ?? "").trim();
  const days = date ? daysUntil(date) : null;

  let when: string | null = null;
  if (days !== null) {
    if (days > 1) when = `Releasing in ${days} days`;
    else if (days === 1) when = "Releasing tomorrow";
    else if (days === 0) when = "Releasing today";
    else when = "Now in cinemas";
  }

  const inner = (
    <span className="inline-flex items-center gap-2">
      <Sparkles className="h-3.5 w-3.5 shrink-0" />
      <span className="truncate">{text}</span>
      {when && (
        <span className="hidden shrink-0 rounded-full bg-primary-foreground/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider sm:inline">
          {when}
        </span>
      )}
    </span>
  );

  return (
    <div className="bg-primary text-primary-foreground">
      <div className="mx-auto flex max-w-6xl items-center justify-center gap-2 px-4 py-2 text-xs font-semibold sm:text-sm">
        {href ? (
          <Link href={href} className="inline-flex items-center gap-2 hover:underline">
            {inner}
            <ArrowRight className="h-3.5 w-3.5 shrink-0" />
          </Link>
        ) : (
          inner
        )}
      </div>
    </div>
  );
}