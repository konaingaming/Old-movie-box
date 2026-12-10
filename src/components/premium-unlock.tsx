"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Dictionary } from "@/lib/i18n";

export function PremiumUnlock({
  dict,
  unlocked,
}: {
  dict: Dictionary;
  unlocked: boolean;
}) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch("/api/access/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (res.ok && data.ok) {
        setMessage({ tone: "ok", text: dict.access.redeemSuccess });
        setCode("");
        router.refresh();
        return;
      }
      const text =
        data.error === "expired"
          ? dict.access.redeemExpired
          : data.error === "used"
            ? dict.access.redeemUsed
            : data.error === "inactive"
              ? dict.access.redeemInactive
              : data.error === "invalid"
                ? dict.access.redeemInvalid
                : dict.access.redeemError;
      setMessage({ tone: "error", text });
    } catch {
      setMessage({ tone: "error", text: dict.access.redeemError });
    } finally {
      setLoading(false);
    }
  }

  if (unlocked) {
    return (
      <div className="inline-flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-3 py-2 text-xs font-bold text-primary">
        <Check className="h-4 w-4" />
        {dict.films.unlockHint}
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="w-full max-w-md space-y-2">
      <div className="flex gap-2">
        <Input
          value={code}
          onChange={(event) => {
            setCode(event.target.value.toUpperCase());
            if (message) setMessage(null);
          }}
          placeholder={dict.access.redeemPlaceholder}
          autoComplete="off"
          spellCheck={false}
          maxLength={40}
          aria-label={dict.films.premiumUnlockCta}
          className="h-11 font-mono tracking-wider"
        />
        <Button type="submit" disabled={loading || !code.trim()} className="h-11 shrink-0 gap-1.5">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Ticket className="h-4 w-4" />}
          {loading ? dict.access.redeeming : dict.films.premiumUnlockCta}
        </Button>
      </div>
      {message && (
        <p
          role="status"
          className={`text-xs ${message.tone === "ok" ? "text-primary" : "text-destructive"}`}
        >
          {message.text}
        </p>
      )}
    </form>
  );
}
