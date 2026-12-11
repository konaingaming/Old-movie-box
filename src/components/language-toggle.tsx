"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function LanguageToggle({
  locale,
  label,
}: {
  locale: "en" | "ur";
  label: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const next = locale === "en" ? "ur" : "en";

  async function switchLocale() {
    try {
      const res = await fetch("/api/locale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale: next }),
      });
      if (!res.ok) throw new Error("failed");
      startTransition(() => router.refresh());
    } catch {
      toast.error(locale === "en" ? "Could not change language" : "زبان تبدیل نہیں ہو سکی");
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={switchLocale}
      disabled={pending}
      className="gap-1.5 border-border/70 font-semibold"
      aria-label={`Switch language to ${label}`}
    >
      <Languages className="h-4 w-4" />
      <span className={`hidden sm:inline ${next === "ur" ? "font-[family-name:var(--font-urdu)]" : ""}`}>
        {pending ? "…" : label}
      </span>
    </Button>
  );
}
