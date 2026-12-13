"use client";

import { useState } from "react";
import { BellRing, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function TestAlertButton() {
  const [busy, setBusy] = useState(false);

  async function send() {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/alerts/test", { method: "POST" });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        hint?: string;
        result?: { telegram?: boolean; callmebot?: boolean; whatsapp?: boolean };
      };
      if (res.ok && data.ok) {
        toast.success("Test alert sent — check your WhatsApp.");
      } else if (data.error === "not_configured") {
        toast.error("No alert channel configured yet.", {
          description: data.hint ?? "Add WHATSAPP_CALLMEBOT_KEY in Netlify env vars.",
          duration: 12_000,
        });
      } else {
        toast.error("Alert could not be delivered.", {
          description: "Check the key/number, then try again.",
        });
      }
    } catch {
      toast.error("Network error. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button variant="outline" size="sm" onClick={send} disabled={busy} className="gap-2">
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <BellRing className="h-4 w-4" />}
      Send test alert
    </Button>
  );
}
