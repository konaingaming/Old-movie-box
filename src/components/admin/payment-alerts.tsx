"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";

interface PendingPayload {
  pending: number;
  latest: { id: number; name: string; planId: string; amountPkr: number } | null;
}

const POLL_MS = 20_000;
const SEEN_KEY = "omb-admin-last-payment-id";

function chime() {
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const notes = [880, 1174.7];
    notes.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + index * 0.18);
      osc.stop(ctx.currentTime + index * 0.18 + 0.36);
    });
    setTimeout(() => void ctx.close(), 1200);
  } catch {
    /* audio blocked until user interacts */
  }
}

/**
 * Polls for new payment requests while an admin is signed in and fires a
 * toast, a chime and a browser notification so a payment is never missed.
 */
export function PaymentAlerts() {
  const router = useRouter();
  const pathname = usePathname();
  const lastId = useRef<number | null>(null);
  const ready = useRef(false);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null;
    let cancelled = false;

    async function poll() {
      try {
        const res = await fetch("/api/admin/payments/pending", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as PendingPayload;
        const id = data.latest?.id ?? null;

        if (!ready.current) {
          ready.current = true;
          const stored = Number(window.localStorage.getItem(SEEN_KEY) ?? "0");
          lastId.current = Math.max(stored, id ?? 0);
          return;
        }

        if (id && lastId.current !== null && id > lastId.current) {
          lastId.current = id;
          window.localStorage.setItem(SEEN_KEY, String(id));
          const who = data.latest?.name ?? "Customer";
          const amount = data.latest?.amountPkr
            ? `Rs ${data.latest.amountPkr.toLocaleString("en-PK")}`
            : "new payment";
          toast.success(`New payment: ${who} — ${amount}`, {
            description: "Open Payments to confirm or reject.",
            duration: 12_000,
          });
          chime();
          if (typeof Notification !== "undefined" && Notification.permission === "granted") {
            new Notification("New payment received", {
              body: `${who} — ${amount}. Confirm it in the admin dashboard.`,
              tag: `omb-payment-${id}`,
            });
          }
          router.refresh();
        } else if (id) {
          lastId.current = Math.max(lastId.current ?? 0, id);
        }
      } catch {
        /* offline — try again next tick */
      }
    }

    if (typeof Notification !== "undefined" && Notification.permission === "default") {
      void Notification.requestPermission().catch(() => null);
    }

    void poll();
    timer = setInterval(() => {
      if (!cancelled) void poll();
    }, POLL_MS);

    return () => {
      cancelled = true;
      if (timer) clearInterval(timer);
    };
  }, [router, pathname]);

  return null;
}
