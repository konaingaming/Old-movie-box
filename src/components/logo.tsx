import Link from "next/link";
import { Zap } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <Link
      href="/"
      className={cn("group flex items-center gap-2.5", className)}
      aria-label="ULTRA DOWNLOAD PRO home"
    >
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-[0_0_24px_-6px_var(--brand)] transition-transform group-hover:scale-105">
        <Zap className="h-5 w-5" strokeWidth={2.6} />
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-[15px] font-extrabold tracking-tight">
          ULTRA DOWNLOAD
        </span>
        <span className="mt-0.5 flex items-center gap-1.5">
          <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-muted-foreground">
            Pro
          </span>
          {!compact && (
            <span className="rounded-full border border-primary/30 bg-primary/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-primary">
              Neon
            </span>
          )}
        </span>
      </span>
    </Link>
  );
}
